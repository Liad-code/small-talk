import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { teacherGuard } from '@/lib/teacherGuard'
import { assignHomework } from '@/lib/teacher'

export const dynamic = 'force-dynamic'

const schema = z.object({
  childIds: z.array(z.string().max(40)).min(1).max(100),
  paths: z.array(z.string().max(120)).min(1).max(10),
  target: z.number().int().min(1).max(5),
  dueDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !Number.isNaN(Date.parse(d))).nullable(),
  note: z.string().trim().max(200).nullable(),
})

/** Give exercises as homework to one or more of my students. */
export async function POST(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const body = schema.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  return NextResponse.json(await assignHomework(g.teacherId, { ...body.data, note: body.data.note || null }), { status: 201 })
}

/** Take back one homework item (?id=). */
export async function DELETE(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const r = await db.homework.deleteMany({ where: { id, member: { classroom: { teacherId: g.teacherId } } } })
  return r.count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 })
}
