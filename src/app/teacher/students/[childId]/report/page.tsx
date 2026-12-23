import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { TeacherShell } from '@/components/teacher/bits'
import { ReportTools } from '@/components/teacher/ReportTools'
import { MonthReportArticle, shiftMonth } from '@/components/perks/MonthReportArticle'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { canUseClass } from '@/lib/billing/service'
import { getSessionUserId } from '@/lib/children'
import { monthReport } from '@/lib/family'
import { israelDay } from '@/lib/stars'
import { memberOf } from '@/lib/teacher'

export const dynamic = 'force-dynamic'

/** The teacher's monthly report for one student: printable, plus a ready WhatsApp summary for the parents. */
export default async function TeacherReportPage({ params, searchParams }: { params: { childId: string }; searchParams: { m?: string } }) {
  const teacherId = await getSessionUserId()
  if (!teacherId || !TEACHERS_ENABLED || !(await canUseClass(teacherId))) redirect('/teacher')
  const member = await memberOf(teacherId, params.childId)
  if (!member) notFound()

  const thisMonth = israelDay().slice(0, 7)
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(searchParams.m ?? '') && searchParams.m! <= thisMonth ? searchParams.m! : thisMonth
  const r = await monthReport(member.child.id, month)
  const name = member.child.displayName
  const nav = 'px-3 py-1.5 rounded-full bg-white border-2 border-gray-200 no-underline text-gray-600 text-sm font-bold'
  const days = r.activeDays.length === 1 ? 'יום תרגול אחד' : `${r.activeDays.length} ימי תרגול`
  const summary = `סיכום החודש של ${name} ב-Small Talk:\n⭐ ${r.monthStars} כוכבים\n📅 ${days}${r.streak > 1 ? ` (שיא של ${r.streak} ימים ברצף)` : ''}\n📚 כרגע ב${r.current.he}${r.topics.length ? `\n✏️ ${r.topics.length} נושאים תורגלו החודש` : ''}`

  return (
    <TeacherShell back={{ href: `/teacher/students/${member.child.id}`, label: `לדף של ${name}` }}>
      <div className="no-print flex gap-2 mb-4">
        <Link href={`?m=${shiftMonth(month, -1)}`} className={nav}>→ חודש קודם</Link>
        {month < thisMonth && <Link href={`?m=${shiftMonth(month, 1)}`} className={nav}>חודש הבא ←</Link>}
      </div>
      <ReportTools summary={summary} fileName={`Small Talk - ${name} - ${month}.pdf`}>
        <MonthReportArticle child={member.child} month={month} r={r}>
          <div id="teacher-word" />
        </MonthReportArticle>
      </ReportTools>
    </TeacherShell>
  )
}
