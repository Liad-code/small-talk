import type { Metadata } from 'next'
import { lookupInvite } from '@/lib/invites'

const IMAGE = { url: '/og-teacher.png', width: 1200, height: 630, alt: 'הזמנה אישית מהמורה לתרגל אנגלית ב-Small Talk' }
const DESCRIPTION = 'מתרגלים אנגלית גם בין השיעורים: שיעורי בית ודפי עבודה מהמורה, והמורה רואה את ההתקדמות. הקישור אישי ועובד פעם אחת.'

/** The preview WhatsApp shows for a teacher's invite link: about the teacher and the student, not the landing page. */
export async function generateMetadata({ params }: { params: { code?: string[] } }): Promise<Metadata> {
  const found = params.code?.[0] ? await lookupInvite(params.code[0]).catch(() => null) : null
  const title = found?.ok ? `${found.className} · הזמנה אישית לתרגל אנגלית` : 'הזמנה אישית מהמורה לתרגל אנגלית'
  return {
    title: `${title} · Small Talk`,
    description: DESCRIPTION,
    robots: { index: false, follow: false },
    openGraph: { type: 'website', siteName: 'Small Talk', title, description: DESCRIPTION, images: [IMAGE] },
    twitter: { card: 'summary_large_image', title, description: DESCRIPTION, images: [IMAGE.url] },
  }
}

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children
}
