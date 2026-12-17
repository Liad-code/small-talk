import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getAccess } from '@/lib/access'
import { ACCESS_COOKIE, ACCESS_TTL_SECONDS, HOMEWORK_COOKIE, SESSION_COOKIES, makeAccessToken, makeHomeworkToken } from '@/lib/accessToken'
import { homeworkUnlocks } from '@/lib/teacher'

export const dynamic = 'force-dynamic'

/**
 * The middleware sends visitors here when their access token is missing or expired.
 * Allowed → fresh token + back to the page they wanted. Not allowed → landing / pricing.
 */
export async function GET(req: Request) {
  const url = new URL(req.url)
  const raw = url.searchParams.get('next') ?? '/'
  const next = raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/api/') ? raw : '/'

  const access = await getAccess()
  if (!access.signedIn) return NextResponse.redirect(new URL('/?reason=signin', url.origin))
  const session = SESSION_COOKIES.map(n => cookies().get(n)?.value).find(Boolean)
  const secret = process.env.AUTH_SECRET
  const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: url.protocol === 'https:', path: '/', maxAge: ACCESS_TTL_SECONDS }
  if (!access.app) {
    const path = new URL(next, url.origin).pathname.replace(/\/+$/, '')
    if (session && secret && (await homeworkUnlocks(access.userId!, path))) {
      const res = NextResponse.redirect(new URL(next, url.origin))
      res.cookies.set(HOMEWORK_COOKIE, await makeHomeworkToken(session, secret, path), cookieOpts)
      return res
    }
    return NextResponse.redirect(new URL('/pricing?reason=locked', url.origin))
  }

  const res = NextResponse.redirect(new URL(next, url.origin))
  if (session && secret) {
    res.cookies.set(ACCESS_COOKIE, await makeAccessToken(session, secret), cookieOpts)
  }
  return res
}
