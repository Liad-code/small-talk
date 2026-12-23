import { notFound } from 'next/navigation'
import Link from 'next/link'
import { bundleById, isSceneOpen } from '@/data/step7'
import { auth } from '@/auth'
import { ScenePage } from '@/components/step7/ScenePage'
import { Header } from '@/components/layout/Header'
import { PerkLocked } from '@/components/perks/PerkBits'
import { earlyItem } from '@/lib/earlyAccess'
import { israelDay } from '@/lib/stars'
import { getAccess, hasPerk } from '@/lib/access'

export const dynamic = 'force-dynamic'

export default async function Step7ScenePage({ params }: { params: { scene: string } }) {
  const bundle = bundleById(params.scene)
  if (!bundle) notFound()
  // Only the first scenes are open for now; admins can still open the rest to review them.
  if (!isSceneOpen(params.scene) && (await auth())?.user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-md mx-auto px-4 py-16 text-center" dir="rtl">
          <div className="text-7xl mb-3">{bundle.scene.emoji}</div>
          <h1 className="font-display text-3xl font-bold text-sky-700">{bundle.scene.titleHe}</h1>
          <p className="font-bold text-gray-500 mt-2 mb-6">השיחה הזאת תיפתח בקרוב.</p>
          <Link href="/step7" className="btn-kid bg-sky-600 no-underline inline-block">לשיחות הפתוחות</Link>
        </div>
      </div>
    )
  }
  const early = earlyItem(`/step7/${params.scene}`, israelDay())
  if (early && !hasPerk(await getAccess(), 'early_access')) {
    return (
      <div className="min-h-screen">
        <Header />
        <PerkLocked icon="✨" title={`גישה מוקדמת: ${early.labelHe}`} minTier={2} />
        <p className="text-center font-bold text-gray-400 text-sm -mt-8" dir="rtl">ייפתח לכל המנויים ב-{early.until.split('-').reverse().join('.')}</p>
      </div>
    )
  }
  return <ScenePage id={params.scene} />
}
