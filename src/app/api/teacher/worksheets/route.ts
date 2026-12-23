import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { teacherGuard } from '@/lib/teacherGuard'
import { kindsFor, topicById } from '@/data/teacher/worksheetTopics'

export const dynamic = 'force-dynamic'

const MAX_OPEN_WORKSHEETS = 20

/** Send one worksheet (topic + kind + seed = the exact sheet) to some of my students. */
export async function POST(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const body = z.object({
    childIds: z.array(z.string().max(40)).min(1).max(100),
    topicId: z.string().max(60),
    kind: z.string().max(20),
    seed: z.number().int().min(0).max(2_000_000_000),
  }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const topic = topicById(body.data.topicId)
  if (!topic || !kindsFor(topic).some(k => k.id === body.data.kind)) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const members = await db.classMember.findMany({
    where: { childProfileId: { in: body.data.childIds }, classroom: { teacherId: g.teacherId } },
    select: { id: true, _count: { select: { worksheets: { where: { doneAt: null } } } } },
  })
  const ids: string[] = []
  for (const m of members.filter(m => m._count.worksheets < MAX_OPEN_WORKSHEETS)) {
    const t = await db.worksheetTask.create({ data: { memberId: m.id, topicId: topic.id, kind: body.data.kind, seed: body.data.seed }, select: { id: true } })
    ids.push(t.id)
  }
  if (!ids.length) return NextResponse.json({ error: 'not_sent' }, { status: 409 })
  return NextResponse.json({ ids }, { status: 201 })
}

export async function DELETE(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const r = await db.worksheetTask.deleteMany({ where: { id, member: { classroom: { teacherId: g.teacherId } } } })
  return r.count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 })
}
