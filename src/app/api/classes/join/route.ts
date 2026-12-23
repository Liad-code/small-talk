import { NextResponse } from 'next/server'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { z } from 'zod'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'
import { getSessionUserId } from '@/lib/children'
import { lookupInvite, requestToJoin } from '@/lib/invites'

export const dynamic = 'force-dynamic'

const STATUS: Record<string, number> = { not_found: 404, used: 410, expired: 410, old_code: 410, class_full: 409, already_member: 409, own_class: 409 }

/** Whose invite is it? Shown before joining, so the parent can see it's the right teacher. */
export async function GET(req: Request) {
  if (!rateLimit(req, 'class-join', 12, 10 * 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  if (!(await getSessionUserId())) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const found = await lookupInvite(new URL(req.url).searchParams.get('code'))
  return found.ok
    ? NextResponse.json({ classroom: { name: found.className } })
    : NextResponse.json({ error: found.reason }, { status: STATUS[found.reason] ?? 404 })
}

const schema = z.object({ childId: z.string().min(1).max(40), code: z.string().min(4).max(20) })

/**
 * A parent uses a personal invite for one of their children. The invite is spent, and the
 * teacher gets a request to approve — only then does the child join the class.
 */
export async function POST(req: Request) {
  // Strict limit: codes are short, so guessing must be slow.
  if (!rateLimit(req, 'class-join', 12, 10 * 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = schema.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const r = await requestToJoin(userId, body.data.childId, body.data.code)
  if ('error' in r) return NextResponse.json({ error: r.error }, { status: STATUS[r.error!] ?? 400 })
  return NextResponse.json({ pending: true, classroom: { name: r.className } })
}
