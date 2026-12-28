import { db } from '@/lib/db'
import { canUseClass } from '@/lib/billing/service'
import { classPlan } from '@/lib/sponsor'
import { summarizeProgress } from '@/lib/progressSummary'
import { addDays, dateToDay, dayToDate, israelDay, starsBetween, weekStart } from '@/lib/stars'
import { EXERCISES, basePath, exerciseByPath, reportTopic } from '@/data/teacher/catalog'

/**
 * Everything the teacher plan does with data: class overview, one student's page, homework.
 * Teachers only ever see the child's profile name, avatar and learning activity — never the
 * family's name, email or subscription.
 */
export const MAX_STUDENTS = 100
export const MAX_OPEN_HOMEWORK = 40
/** Homework not finished this many days after it was sent disappears from the student's list (owner, 28.12). */
export const HOMEWORK_EXPIRE_DAYS = 12
export const INACTIVE_DAYS = 7
const DAY_MS = 86_400_000

const dayOf = (d: Date | null) => (d ? dateToDay(d) : null)

// ── Activity ─────────────────────────────────────────────────────────────────

/** Stars just earned, by exercise page → activity log + homework ticks. Unknown pages are ignored. */
export async function recordExercises(childId: string, activity: Record<string, number>): Promise<void> {
  const day = israelDay()
  for (const [full, stars] of Object.entries(activity).slice(0, 20)) {
    if (!exerciseByPath(full)) continue
    const path = basePath(full) // the activity log is per page; homework can be per tab ("…/pronouns#ex5")
    await db.$executeRaw`
      INSERT INTO "ExerciseDay" ("id", "childProfileId", "path", "day", "stars")
      VALUES (${`${childId}_${path}_${day}`}, ${childId}, ${path}, ${dayToDate(day)}, ${stars})
      ON CONFLICT ("childProfileId", "path", "day") DO UPDATE SET "stars" = "ExerciseDay"."stars" + EXCLUDED."stars"
    `
    await db.$executeRaw`
      UPDATE "Homework" h
      SET "progress" = LEAST(h."target", h."progress" + ${stars}),
          "doneAt" = CASE WHEN h."progress" + ${stars} >= h."target" THEN (NOW() AT TIME ZONE 'UTC') ELSE NULL END
      FROM "ClassMember" m
      WHERE m."id" = h."memberId" AND m."childProfileId" = ${childId} AND h."path" IN (${full}, ${path}) AND h."doneAt" IS NULL
    `
  }
}

/** Deletes unfinished homework sent more than HOMEWORK_EXPIRE_DAYS ago (for one child, or for a whole class). */
export async function purgeExpiredHomework(where: { childId?: string; teacherId?: string }) {
  const before = new Date(Date.now() - HOMEWORK_EXPIRE_DAYS * DAY_MS)
  await db.homework.deleteMany({
    where: {
      doneAt: null, createdAt: { lt: before },
      member: where.childId ? { childProfileId: where.childId } : { classroom: { teacherId: where.teacherId } },
    },
  }).catch(e => console.error('purgeExpiredHomework', e))
}

// ── Teacher: class overview ──────────────────────────────────────────────────

export async function classOverview(teacherId: string) {
  await purgeExpiredHomework({ teacherId })
  const classroom = await db.classroom.findUnique({
    where: { teacherId },
    include: {
      members: {
        orderBy: { joinedAt: 'asc' },
        select: {
          joinedAt: true, groupName: true,
          child: { select: { id: true, displayName: true, avatar: true } },
          homework: { select: { doneAt: true, dueDay: true } },
        },
      },
    },
  })
  if (!classroom) return null
  const plan = await classPlan(teacherId)
  const ids = classroom.members.map(m => m.child.id)
  const today = israelDay()
  const from = weekStart(today)
  const [progress, week, prevWeek] = await Promise.all([
    summarizeProgress(ids),
    starsBetween(ids, from, today),
    starsBetween(ids, addDays(from, -7), addDays(from, -1)),
  ])
  return {
    id: classroom.id,
    name: classroom.name,
    code: classroom.code,
    // plan 2: how many students the teacher pays for (the first ones to join get the places)
    places: plan?.places ?? null,
    students: classroom.members.map((m, i) => {
      const p = progress.get(m.child.id)!
      const open = m.homework.filter(h => !h.doneAt)
      const since = p.lastActive ?? m.joinedAt
      return {
        ...m.child,
        groupName: m.groupName,
        joinedAt: m.joinedAt,
        totalStars: p.stars.total,
        lastActive: p.lastActive,
        weekStars: week.get(m.child.id) ?? 0,
        prevWeekStars: prevWeek.get(m.child.id) ?? 0,
        homeworkOpen: open.length,
        homeworkLate: open.filter(h => h.dueDay && dateToDay(h.dueDay) < today).length,
        homeworkDone: m.homework.length - open.length,
        inactive: Date.now() - since.getTime() > INACTIVE_DAYS * DAY_MS,
        sponsored: plan?.places != null && i < plan.places,
      }
    }),
  }
}
export type ClassOverview = NonNullable<Awaited<ReturnType<typeof classOverview>>>
export type StudentRow = ClassOverview['students'][number]

/** The student's membership in THIS teacher's class, or null — every teacher request goes through here. */
export function memberOf(teacherId: string, childId: string) {
  return db.classMember.findFirst({
    where: { childProfileId: childId, classroom: { teacherId } },
    include: { child: { select: { id: true, displayName: true, avatar: true } } },
  })
}

const hwView = (h: { id: string; path: string; target: number; progress: number; dueDay: Date | null; note: string | null; createdAt: Date; doneAt: Date | null }) => ({
  id: h.id, path: h.path, target: h.target, progress: h.progress, note: h.note,
  dueDay: dayOf(h.dueDay), createdAt: h.createdAt, doneAt: h.doneAt,
  late: !h.doneAt && !!h.dueDay && dateToDay(h.dueDay) < israelDay(),
})
export type HomeworkView = ReturnType<typeof hwView>

export async function studentDetail(teacherId: string, childId: string) {
  const m = await memberOf(teacherId, childId)
  if (!m) return null
  await purgeExpiredHomework({ childId })
  const today = israelDay()
  const from = addDays(today, -13)
  const [progress, starDays, exercises, homework, notes, groups, worksheets] = await Promise.all([
    summarizeProgress([childId]),
    db.starDay.findMany({ where: { childProfileId: childId, day: { gte: dayToDate(from) } } }),
    db.exerciseDay.findMany({ where: { childProfileId: childId }, orderBy: { day: 'desc' }, take: 60 }),
    db.homework.findMany({ where: { memberId: m.id }, orderBy: { createdAt: 'desc' }, take: 60 }),
    db.lessonNote.findMany({ where: { memberId: m.id }, orderBy: [{ day: 'desc' }, { createdAt: 'desc' }], take: 100 }),
    db.classMember.findMany({ where: { classroomId: m.classroomId, groupName: { not: null } }, distinct: ['groupName'], select: { groupName: true } }),
    db.worksheetTask.findMany({ where: { memberId: m.id }, orderBy: { createdAt: 'desc' }, take: 40 }),
  ])
  const byDay = new Map(starDays.map(d => [dateToDay(d.day), d.stars]))
  const p = progress.get(childId)!
  return {
    ...m.child,
    groupName: m.groupName,
    studentPhone: m.studentPhone,
    parentPhone: m.parentPhone,
    month: await monthSummary(childId),
    groups: groups.map(g => g.groupName!),
    joinedAt: m.joinedAt,
    lastActive: p.lastActive,
    totalStars: p.stars.total,
    steps: [1, 2, 3, 4, 5, 6, 7].map(n => ({ step: n, stars: n === 1 ? p.stars.step1 : p.stars.perStep[`step${n}`] ?? 0 })),
    days: Array.from({ length: 14 }, (_, i) => addDays(from, i)).map(day => ({ day, stars: byDay.get(day) ?? 0 })),
    recent: exercises.map(e => ({ path: e.path, day: dateToDay(e.day), stars: e.stars })),
    homework: homework.map(hwView),
    notes: notes.map(n => ({ id: n.id, day: dateToDay(n.day), text: n.text })),
    worksheets: worksheets.map(w => ({ id: w.id, topicId: w.topicId, kind: w.kind, createdAt: w.createdAt, doneAt: w.doneAt, score: w.score, total: w.total })),
  }
}
/** This month so far (Israel dates): stars and the topics practised — the monthly WhatsApp summary. */
export async function monthSummary(childId: string) {
  const today = israelDay()
  const from = dayToDate(`${today.slice(0, 7)}-01`)
  const [stars, rows] = await Promise.all([
    db.starDay.aggregate({ where: { childProfileId: childId, day: { gte: from } }, _sum: { stars: true } }),
    db.exerciseDay.groupBy({ by: ['path'], where: { childProfileId: childId, day: { gte: from } }, _sum: { stars: true } }),
  ])
  // "grammar – to be", "phonics – ow / ou", "step 4 – sight words" (owner, 28.12), most practised first, once each
  const topics = Array.from(new Set(rows
    .sort((a, b) => (b._sum.stars ?? 0) - (a._sum.stars ?? 0))
    .map(r => reportTopic(r.path))
    .filter((t): t is string => !!t)))
  return { month: today.slice(0, 7), stars: stars._sum.stars ?? 0, topics }
}

export type StudentDetail = NonNullable<Awaited<ReturnType<typeof studentDetail>>>

export async function assignHomework(teacherId: string, input: { childIds: string[]; paths: string[]; target: number; dueDay: string | null; note: string | null }) {
  const paths = Array.from(new Set(input.paths)).filter(p => exerciseByPath(p))
  const members = await db.classMember.findMany({
    where: { childProfileId: { in: input.childIds }, classroom: { teacherId } },
    select: { id: true, homework: { where: { doneAt: null }, select: { path: true } } },
  })
  const data = members.flatMap(m => {
    const open = new Set(m.homework.map(h => h.path))
    return paths.filter(p => !open.has(p)).slice(0, Math.max(0, MAX_OPEN_HOMEWORK - open.size)).map(path => ({
      memberId: m.id, path, target: input.target, note: input.note, dueDay: input.dueDay ? dayToDate(input.dueDay) : null,
    }))
  })
  if (data.length) await db.homework.createMany({ data })
  return { created: data.length, skipped: members.length * paths.length - data.length }
}

// ── Student side ─────────────────────────────────────────────────────────────

/** A child's homework (open + finished in the last week) with the teacher's class name. */
export async function homeworkForChild(childId: string) {
  await purgeExpiredHomework({ childId })
  const recent = { OR: [{ doneAt: null }, { doneAt: { gte: new Date(Date.now() - 7 * DAY_MS) } }] }
  const m = await db.classMember.findUnique({
    where: { childProfileId: childId },
    include: {
      classroom: { select: { name: true, teacherId: true } },
      homework: { where: recent, orderBy: { createdAt: 'asc' } },
      worksheets: { where: recent, orderBy: { createdAt: 'asc' } },
    },
  })
  if (!m || !(await canUseClass(m.classroom.teacherId))) return null
  return {
    className: m.classroom.name,
    items: m.homework.map(hwView),
    worksheets: m.worksheets.map(w => ({ id: w.id, topicId: w.topicId, kind: w.kind, doneAt: w.doneAt, score: w.score, total: w.total })),
  }
}

/** The teacher a child asked to join and who hasn't approved yet, if any. */
export async function pendingClassFor(childId: string): Promise<string | null> {
  const r = await db.joinRequest.findFirst({ where: { childProfileId: childId, status: 'pending' }, select: { classroom: { select: { name: true } } } })
  return r?.classroom.name ?? null
}

export const EXERCISE_COUNT = EXERCISES.length
