import { NextResponse } from 'next/server'
import { z } from 'zod'
import { teacherGuard } from '@/lib/teacherGuard'
import { decideRequest } from '@/lib/invites'

export const dynamic = 'force-dynamic'

/** Approve (the child joins the class) or turn down a join request. */
export async function POST(req: Request) {
  const g = await teacherGuard(req)
  if ('res' in g) return g.res
  const body = z.object({ id: z.string().min(1).max(40), approve: z.boolean() }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  const r = await decideRequest(g.teacherId, body.data.id, body.data.approve)
  if ('error' in r) return NextResponse.json({ error: r.error }, { status: r.error === 'class_full' ? 409 : 404 })
  return NextResponse.json({ ok: true })
}
