import { NextResponse, type NextRequest } from 'next/server'
import { ACCESS_COOKIE, HOMEWORK_COOKIE, SESSION_COOKIES, verifyAccessToken, verifyHomeworkToken } from '@/lib/accessToken'
import { isFreePath, PATH_HEADER } from '@/lib/freeTier'

/**
 * The app lock. While PAYWALL_ENABLED=true, every app page needs a valid access token
 * (see lib/accessToken.ts). Without one the visitor goes through /api/access/check,
 * which asks the database (admin? active subscription?) and either sets a fresh token
 * or sends them to the pricing page. "/" decides by itself (landing page or app home).
 */
const OPEN: RegExp[] = [
  /^\/$/, /^\/welcome/, /^\/pricing/, /^\/legal/, /^\/account/, /^\/profiles/, /^\/admin/, /^\/teacher/, /^\/join/, /^\/homework/,
  /^\/landing-preview/,
  // public SEO content
  /^\/english-words/, /^\/english-letters/, /^\/guides/,
]

/** Pass the request on, telling server layouts which path is rendered (always overwrites a client-sent value). */
function pass(req: NextRequest) {
  const headers = new Headers(req.headers)
  headers.set(PATH_HEADER, req.nextUrl.pathname)
  return NextResponse.next({ request: { headers } })
}

export async function middleware(req: NextRequest) {
  if (process.env.PAYWALL_ENABLED !== 'true') return pass(req)
  const { pathname, search } = req.nextUrl
  if (OPEN.some(r => r.test(pathname))) return pass(req)

  const session = SESSION_COOKIES.map(n => req.cookies.get(n)?.value).find(Boolean)
  // The free taste is open to anyone signed in (the session itself is checked by the pages and their API calls).
  if (session && isFreePath(pathname)) return pass(req)
  const token = req.cookies.get(ACCESS_COOKIE)?.value
  if (session && token && (await verifyAccessToken(token, session, process.env.AUTH_SECRET))) return pass(req)

  // Homework from a teacher opens that one exercise, even without a family subscription.
  const hw = req.cookies.get(HOMEWORK_COOKIE)?.value
  if (session && hw && (await verifyHomeworkToken(hw, session, process.env.AUTH_SECRET, pathname))) return pass(req)

  const url = req.nextUrl.clone()
  url.pathname = '/api/access/check'
  url.search = `?next=${encodeURIComponent(pathname + search)}`
  return NextResponse.redirect(url)
}

export const config = {
  // pages only: not the API, Next internals or files (audio, images, icons…)
  matcher: ['/((?!api/|_next/|favicon|.*\\..*).*)'],
}
