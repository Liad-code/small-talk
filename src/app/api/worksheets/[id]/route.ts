import { NextResponse } from 'next/server'
import { z } from 'zod'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'
import { db } from '@/lib/db'
import { getSessionUserId } from '@/lib/children'
import { canUseClass } from '@/lib/billing/service'
import { getAccess } from '@/lib/access'

export const dynamic = 'force-dynamic'

/** A worksheet the teacher sent to one of this family's children. */
async function taskFor(userId: string, id: string) {
  const t = await db.worksheetTask.findFirst({
    where: { id, member: { child: { userId } } },
    include: { member: { select: { child: { select: { id: true, displayName: true } }, classroom: { select: { name: true, teacherId: true } } } } },
  })
  if (!t || !(await canUseClass(t.member.classroom.teacherId))) return null
  return t
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const t = await taskFor(userId, params.id)
  if (!t) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const { app } = await getAccess()
  return NextResponse.json({
    worksheet: {
      id: t.id, topicId: t.topicId, kind: t.kind, seed: t.seed, doneAt: t.doneAt, score: t.score, total: t.total,
      child: t.member.child.displayName, className: t.member.classroom.name, locked: !t.doneAt && !app,
    },
  })
}

/** The child finished: record the score (the first finish counts). */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!rateLimit(req, 'worksheet-done', 30, 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const body = z.object({ score: z.number().int().min(0).max(100), total: z.number().int().min(1).max(100) }).safeParse(await req.json().catch(() => null))
  if (!body.success || body.data.score > body.data.total) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const t = await taskFor(userId, params.id)
  if (!t) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (!(await getAccess()).app) return NextResponse.json({ error: 'locked' }, { status: 402 })
  await db.worksheetTask.updateMany({ where: { id: t.id, doneAt: null }, data: { doneAt: new Date(), score: body.data.score, total: body.data.total } })
  return NextResponse.json({ ok: true })
}
