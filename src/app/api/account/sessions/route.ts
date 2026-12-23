import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'
import { db } from '@/lib/db'
import { getSessionUserId } from '@/lib/children'
import { MAX_DEVICES } from '@/auth'

export const dynamic = 'force-dynamic'

const currentToken = () => cookies().get('__Secure-authjs.session-token')?.value ?? cookies().get('authjs.session-token')?.value ?? ''

/** How many devices are signed in to this account, and the limit. */
export async function GET() {
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const count = await db.session.count({ where: { userId, expires: { gt: new Date() } } })
  return NextResponse.json({ count, max: MAX_DEVICES })
}

/** Sign out every other device (this one stays signed in). */
export async function DELETE(req: Request) {
  if (!rateLimit(req, 'sessions', 10, 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const token = currentToken()
  if (!token) return NextResponse.json({ error: 'no_session' }, { status: 400 })
  const r = await db.session.deleteMany({ where: { userId, sessionToken: { not: token } } })
  return NextResponse.json({ signedOut: r.count })
}
