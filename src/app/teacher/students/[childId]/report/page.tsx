import { redirect } from 'next/navigation'

/** The teacher's report is now a WhatsApp message sent from the student's page. */
export default function TeacherReportPage({ params }: { params: { childId: string } }) {
  redirect(`/teacher/students/${encodeURIComponent(params.childId)}`)
}
