import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { teacherGuard } from '@/lib/teacherGuard'
import { memberOf } from '@/lib/teacher'
import { dayToDate, israelDay } from '@/lib/stars'

export const dynamic = 'force-dynamic'

/** Add a private lesson note about one of my students. */
export async function POST(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const body = z.object({ childId: z.string().max(40), text: z.string().trim().min(1).max(1000) }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const m = await memberOf(g.teacherId, body.data.childId)
  if (!m) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const n = await db.lessonNote.create({ data: { memberId: m.id, text: body.data.text, day: dayToDate(israelDay()) } })
  return NextResponse.json({ id: n.id }, { status: 201 })
}

export async function DELETE(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const r = await db.lessonNote.deleteMany({ where: { id, member: { classroom: { teacherId: g.teacherId } } } })
  return r.count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 })
}
