import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { teacherGuard } from '@/lib/teacherGuard'
import { ensureClassroom } from '@/lib/billing/service'
import { createInvite, MAX_OPEN_INVITES } from '@/lib/invites'

export const dynamic = 'force-dynamic'

/** A personal, single-use invite for one student. */
export async function POST(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const body = z.object({ label: z.string().trim().max(30).optional() }).safeParse(await req.json().catch(() => ({})))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const classroom = await ensureClassroom(g.teacherId)
  const invite = await createInvite(classroom.id, body.data.label || null)
  if (!invite) return NextResponse.json({ error: 'too_many', max: MAX_OPEN_INVITES }, { status: 409 })
  return NextResponse.json({ invite: { id: invite.id, code: invite.code, label: invite.label, expiresAt: invite.expiresAt } }, { status: 201 })
}

/** Cancel an invite that wasn't used yet. */
export async function DELETE(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const id = new URL(req.url).searchParams.get('id') ?? ''
  const r = await db.classInvite.deleteMany({ where: { id, usedAt: null, classroom: { teacherId: g.teacherId } } })
  return r.count ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'not_found' }, { status: 404 })
}
