import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { MonthReportArticle, shiftMonth as shift } from '@/components/perks/MonthReportArticle'
import { PerkLocked } from '@/components/perks/PerkBits'
import { ReportPdfButton } from '@/components/perks/ReportPdfButton'
import { db } from '@/lib/db'
import { getAccess, hasPerk } from '@/lib/access'
import { monthReport } from '@/lib/family'
import { israelDay } from '@/lib/stars'

export const dynamic = 'force-dynamic'

/** ₪69 perk: printable monthly report for one child. */
export default async function ReportPage({ params, searchParams }: { params: { childId: string }; searchParams: { m?: string } }) {
  const access = await getAccess()
  if (!access.userId) redirect('/account')
  if (!hasPerk(access, 'monthly_report')) return <div className="min-h-screen"><Header /><PerkLocked icon="📄" title="דוח חודשי להורים" minTier={2} /></div>

  const child = await db.childProfile.findFirst({ where: { id: params.childId, userId: access.userId }, select: { id: true, displayName: true, avatar: true } })
  if (!child) notFound()

  const thisMonth = israelDay().slice(0, 7)
  const month = /^\d{4}-\d{2}$/.test(searchParams.m ?? '') && searchParams.m! <= thisMonth ? searchParams.m! : thisMonth
  const r = await monthReport(child.id, month)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-[830px] mx-auto px-4 py-6" dir="rtl">
        <div className="no-print flex items-center justify-between gap-2 mb-4 flex-wrap">
          <Link href="/account" className="text-sm font-bold text-primary no-underline">→ החשבון שלי</Link>
          <div className="flex items-center gap-2 text-sm font-bold">
            <Link href={`?m=${shift(month, -1)}`} className="px-3 py-1 rounded-full bg-white border-2 border-gray-200 no-underline text-gray-600">→ חודש קודם</Link>
            {month < thisMonth && <Link href={`?m=${shift(month, 1)}`} className="px-3 py-1 rounded-full bg-white border-2 border-gray-200 no-underline text-gray-600">חודש הבא ←</Link>}
          </div>
          <ReportPdfButton fileName={`Small Talk - ${child.displayName} - ${month}.pdf`} />
        </div>

        <MonthReportArticle child={child} month={month} r={r} />
      </div>
    </div>
  )
}
