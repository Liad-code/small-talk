import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/children'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { canUseClass } from '@/lib/billing/service'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'

/** Teacher API guard: signed in + active teacher plan. Returns the teacher's id or the response to send. */
export async function teacherGuard(req: Request): Promise<{ teacherId: string } | { res: NextResponse }> {
  if (!rateLimit(req, 'teacher', 120, 60_000)) return { res: NextResponse.json(TOO_MANY, { status: 429 }) }
  if (!TEACHERS_ENABLED) return { res: NextResponse.json({ error: 'teachers_off' }, { status: 404 }) }
  const userId = await getSessionUserId()
  if (!userId) return { res: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) }
  if (!(await canUseClass(userId))) return { res: NextResponse.json({ error: 'teacher_plan' }, { status: 403 }) }
  return { teacherId: userId }
}
