import { NextResponse } from 'next/server'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { z } from 'zod'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'
import { db } from '@/lib/db'
import { getSessionUserId } from '@/lib/children'
import { canUseClass, ensureClassroom } from '@/lib/billing/service'
import { classOverview } from '@/lib/teacher'
import { pendingForClass } from '@/lib/invites'

export const dynamic = 'force-dynamic'

/**
 * The teacher's students: code + every child profile that joined with it. Only the profile's
 * name/avatar and learning activity are shared — never the parent's name or email.
 */
export async function GET() {
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const allowed = await canUseClass(userId)
  if (allowed) {
    const classroom = await classOverview(userId)
    return NextResponse.json({ allowed, classroom, ...(classroom ? await pendingForClass(classroom.id) : { invites: [], requests: [] }) })
  }
  // No active plan: the class is kept, its data is not shown.
  const c = await db.classroom.findUnique({ where: { teacherId: userId }, select: { _count: { select: { members: true } } } })
  return NextResponse.json({ allowed, classroom: null, waitingStudents: c?._count.members ?? 0 })
}

/** Create my class (also done automatically after the teacher plan is paid). */
export async function POST(req: Request) {
  if (!rateLimit(req, 'class-create', 5, 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  if (!(await canUseClass(userId))) return NextResponse.json({ error: 'teacher_plan' }, { status: 403 })
  const classroom = await ensureClassroom(userId)
  return NextResponse.json({ classroom: { name: classroom.name, code: classroom.code } }, { status: 201 })
}

/** Rename the class (families see this name). */
export async function PATCH(req: Request) {
  if (!rateLimit(req, 'class-mutate', 60, 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const body = z.object({ name: z.string().trim().min(1).max(40) }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const r = await db.classroom.updateMany({ where: { teacherId: userId }, data: { name: body.data.name } })
  return r.count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 })
}
