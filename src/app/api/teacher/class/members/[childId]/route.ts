import { NextResponse } from 'next/server'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'
import { db } from '@/lib/db'
import { getSessionUserId } from '@/lib/children'
import { syncAmount } from '@/lib/billing/service'
import { z } from 'zod'
import { teacherGuard } from '@/lib/teacherGuard'
import { memberOf, studentDetail } from '@/lib/teacher'

export const dynamic = 'force-dynamic'

/** One student's page: activity, homework, lesson notes. */
export async function GET(req: Request, { params }: { params: { childId: string } }) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const student = await studentDetail(g.teacherId, params.childId)
  return student ? NextResponse.json({ student }) : NextResponse.json({ error: 'not_found' }, { status: 404 })
}

/** The teacher's own group label for the student (e.g. the lesson's day and hour). */
export async function PATCH(req: Request, { params }: { params: { childId: string } }) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const body = z.object({ groupName: z.string().trim().max(30).nullable() }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const m = await memberOf(g.teacherId, params.childId)
  if (!m) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  await db.classMember.update({ where: { id: m.id }, data: { groupName: body.data.groupName || null } })
  return NextResponse.json({ ok: true })
}

/** The teacher removes a student from their class (homework and notes go with the membership). */
export async function DELETE(req: Request, { params }: { params: { childId: string } }) {
  if (!rateLimit(req, 'class-mutate', 20, 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const member = await db.classMember.findFirst({
    where: { childProfileId: params.childId, classroom: { teacherId: userId } },
    select: { id: true, child: { select: { userId: true } } },
  })
  if (!member) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  await db.classMember.delete({ where: { id: member.id } })
  await syncAmount(member.child.userId) // the parent loses the class discount
  return NextResponse.json({ ok: true })
}
