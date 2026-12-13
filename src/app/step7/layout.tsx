import { requirePaidAccess } from '@/lib/paywallGate'

export const dynamic = 'force-dynamic' // the gate depends on the request's cookie

export default async function StepLayout({ children }: { children: React.ReactNode }) {
  await requirePaidAccess()
  // The temporary review password (src/lib/step7Gate.ts) is checked per scene in [scene]/page.tsx:
  // Tony's Pizza is open (free taste, 2026-12-13); the other scenes still need it.
  return <>{children}</>
}
