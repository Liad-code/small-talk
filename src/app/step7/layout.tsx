import { requirePaidAccess } from '@/lib/paywallGate'

export const dynamic = 'force-dynamic' // the gate depends on the request's cookie

export default async function StepLayout({ children }: { children: React.ReactNode }) {
  await requirePaidAccess()
  return <>{children}</>
}
