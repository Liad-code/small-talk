import { db } from '@/lib/db'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'

export type AccountKind = 'teacher' | 'student' | 'parent'

/**
 * Who the account is, for the menu and the profiles page: a teacher (has a class or a teacher
 * plan), a student family (a child is in a class or waiting for a teacher), or a plain family.
 */
export async function accountKind(userId: string): Promise<AccountKind> {
  if (!TEACHERS_ENABLED) return 'parent'
  const [classroom, sub, inClass] = await Promise.all([
    db.classroom.findUnique({ where: { teacherId: userId }, select: { id: true } }),
    db.subscription.findUnique({ where: { userId }, select: { plan: true } }),
    db.childProfile.count({ where: { userId, OR: [{ classMember: { isNot: null } }, { joinRequests: { some: { status: 'pending' } } }] } }),
  ])
  if (classroom || sub?.plan === 'teacher' || sub?.plan === 'teacher_seats') return 'teacher'
  return inClass > 0 ? 'student' : 'parent'
}

export const TEACHER_PROFILE = { displayName: 'המורה', avatar: '👩‍🏫' }
