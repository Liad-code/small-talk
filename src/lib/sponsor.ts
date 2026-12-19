import { db } from '@/lib/db'
import { hasAccess } from '@/lib/billing/policy'
import { TEACHER_SEAT_TIERS } from '@/lib/billing/plans'

/**
 * Teacher plan 2: the teacher pays for the students. A family gets the whole app while one of its
 * children holds a paid place in such a class — the first `places` children to join get them.
 */
export async function classPlan(teacherId: string): Promise<{ plan: string; places: number | null } | null> {
  const sub = await db.subscription.findUnique({ where: { userId: teacherId } })
  if (!sub || !hasAccess(sub) || (sub.plan !== 'teacher' && sub.plan !== 'teacher_seats')) return null
  return { plan: sub.plan, places: sub.plan === 'teacher_seats' ? TEACHER_SEAT_TIERS[Math.min(TEACHER_SEAT_TIERS.length - 1, sub.tierChosen)].upTo : null }
}

/** Does a teacher pay for one of this account's children? */
export async function sponsoredBy(userId: string): Promise<boolean> {
  const members = await db.classMember.findMany({ where: { child: { userId } }, select: { childProfileId: true, classroomId: true, classroom: { select: { teacherId: true } } } })
  for (const m of members) {
    const plan = await classPlan(m.classroom.teacherId)
    if (!plan?.places) continue
    const first = await db.classMember.findMany({ where: { classroomId: m.classroomId }, orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }], take: plan.places, select: { childProfileId: true } })
    if (first.some(f => f.childProfileId === m.childProfileId)) return true
  }
  return false
}
