import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { isFreePath, PATH_HEADER } from '@/lib/freeTier'
import { getAccess } from '@/lib/access'
import { homeworkUnlocks } from '@/lib/teacher'
import { paywallEnabled } from '@/lib/entitlements'

/**
 * Server-side gate for app pages (defence in depth — the middleware is the main lock).
 * No-op while PAYWALL_ENABLED !== 'true'. Admins and subscribers pass.
 */
export async function requirePaidAccess() {
  if (!paywallEnabled()) return
  const access = await getAccess()
  if (!access.signedIn) redirect('/?reason=signin')
  if (access.app) return
  const path = (headers().get(PATH_HEADER) ?? '').replace(/\/+$/, '')
  if (isFreePath(path) || (await homeworkUnlocks(access.userId!, path))) return
  redirect('/pricing?reason=locked')
}
