import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/children'
import { accountKind } from '@/lib/accountKind'

export const dynamic = 'force-dynamic'

/** The kind of account (teacher / student family / family), for the menu. */
export async function GET() {
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  return NextResponse.json({ kind: await accountKind(userId) })
}
