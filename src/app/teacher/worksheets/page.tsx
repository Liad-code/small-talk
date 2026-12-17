import { redirect } from 'next/navigation'
import { TeacherShell } from '@/components/teacher/bits'
import { Worksheets } from '@/components/teacher/Worksheets'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { canUseClass } from '@/lib/billing/service'
import { getSessionUserId } from '@/lib/children'

export const dynamic = 'force-dynamic'

export default async function WorksheetsPage() {
  const teacherId = await getSessionUserId()
  if (!teacherId || !TEACHERS_ENABLED || !(await canUseClass(teacherId))) redirect('/teacher')
  return <TeacherShell back={{ href: '/teacher', label: 'לכל התלמידים' }}><Worksheets /></TeacherShell>
}
