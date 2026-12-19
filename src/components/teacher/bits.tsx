'use client'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { signIn } from 'next-auth/react'
import { Header } from '@/components/layout/Header'
import { TEACHER_FEATURES } from '@/lib/billing/teacherPlan'
import { CLASS_DISCOUNT_PERCENT, TEACHER_MONTHLY, TEACHER_SEAT_TIERS } from '@/lib/billing/plans'
import { exerciseByPath } from '@/data/teacher/catalog'

export function timeAgo(iso: string | Date | null): string {
  if (!iso) return 'עוד לא התחיל'
  // calendar days, not 24-hour blocks: last night is "yesterday"
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((start(new Date()) - start(new Date(iso))) / 86_400_000)
  if (days <= 0) return 'היום'
  if (days === 1) return 'אתמול'
  if (days < 7) return `לפני ${days} ימים`
  if (days < 14) return 'לפני שבוע'
  if (days < 30) return `לפני ${Math.floor(days / 7)} שבועות`
  return days < 60 ? 'לפני חודש' : `לפני ${Math.floor(days / 30)} חודשים`
}
export const dayLabel = (day: string) => `${Number(day.slice(8))}.${Number(day.slice(5, 7))}`

export function TeacherShell({ children, back }: { children: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="min-h-screen bg-[#F7F6FD] print:bg-white">
      <Header />
      <main className="max-w-3xl mx-auto px-4 pt-5 pb-28" dir="rtl">
        {back && <Link href={back.href} className="no-print inline-block text-sm font-bold text-primary no-underline mb-3 py-1">→ {back.label}</Link>}
        {children}
      </main>
    </div>
  )
}

export const Loading = () => <div className="text-center text-gray-500 font-bold py-16">טוען...</div>

/** Shown to anyone who opens the teachers' area without the plan (or signed out). */
export function TeacherIntro({ signedIn, waiting = 0 }: { signedIn: boolean; waiting?: number }) {
  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-6">
        <div className="text-6xl mb-3">👩‍🏫</div>
        <h1 className="font-display text-3xl font-bold text-gray-800">Small Talk למורים פרטיים</h1>
        <p className="font-bold text-gray-500 mt-2">השיעור נגמר, והתרגול ממשיך בבית. אתם רואים הכול במקום אחד.</p>
      </div>
      {waiting > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-3 mb-4 font-bold text-amber-900 text-sm text-center">
          {waiting === 1 ? 'תלמיד אחד מחובר' : `${waiting} תלמידים מחוברים`} לקוד שלכם. הנתונים שמורים ויופיעו שוב כשהמנוי יהיה פעיל.
        </div>
      )}
      <FeatureList />
      <div className="text-center mt-6">
        {signedIn
          ? <Link href="/pricing?plan=teacher" className="btn-kid bg-primary no-underline inline-block">למנוי מורה</Link>
          : <button onClick={() => signIn('google')} className="btn-kid bg-primary">👤 התחברות עם Google</button>}
        <p className="text-xs font-bold text-gray-500 mt-3">₪{TEACHER_MONTHLY / 100} לחודש, והמשפחות מקבלות {CLASS_DISCOUNT_PERCENT}% הנחה · או מ-₪{TEACHER_SEAT_TIERS[0].price / 100} לחודש, ואתם משלמים על התלמידים</p>
      </div>
    </div>
  )
}

export function FeatureList() {
  return (
    <ul className="grid sm:grid-cols-2 gap-3 text-right">
      {TEACHER_FEATURES.map(f => (
        <li key={f.titleHe} className="flex gap-3 items-start bg-white border-2 border-purple-100 rounded-2xl p-3.5">
          <span className="text-2xl leading-none mt-0.5" aria-hidden="true">{f.icon}</span>
          <span>
            <span className="block font-black text-gray-800 leading-snug">{f.titleHe}</span>
            <span className="block text-xs font-bold text-gray-500 mt-0.5">{f.descHe}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** The student code with its two ways out: WhatsApp and copy. */
export function CodeCard({ code, name, onRename }: { code: string; name: string; onRename: (n: string) => void }) {
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(name)
  const link = () => `${window.location.origin}/join/${code}`
  const share = () => {
    const text = `היי! כדי שנתרגל אנגלית גם בין השיעורים, הצטרפו אליי ב-Small Talk:\n${link()}\n\nקוד המורה: ${code}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
  const copy = () => navigator.clipboard?.writeText(link()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) }).catch(() => {})
  return (
    <section data-v="code" className="bg-gradient-to-l from-indigo-600 to-purple-600 text-white rounded-3xl p-5 shadow-lg">
      <div className="flex items-center gap-2 text-sm font-bold">
        {editing ? (
          <form className="flex gap-2 flex-1" onSubmit={e => { e.preventDefault(); if (draft.trim()) onRename(draft.trim()); setEditing(false) }}>
            <input autoFocus value={draft} onChange={e => setDraft(e.target.value)} maxLength={40} aria-label="השם שהמשפחות רואות" className="flex-1 min-w-0 rounded-lg px-2 py-1 text-gray-800" />
            <button className="rounded-lg bg-white text-indigo-700 px-3 font-black cursor-pointer">שמירה</button>
          </form>
        ) : (
          <><span>{name}</span><button onClick={() => setEditing(true)} className="underline cursor-pointer p-1">שינוי שם</button></>
        )}
      </div>
      <div className="flex items-end justify-between gap-3 flex-wrap mt-1">
        <div>
          <div className="text-xs font-bold">הקוד שלכם לתלמידים</div>
          <div className="font-display font-black text-4xl sm:text-5xl tracking-[0.18em] leading-tight" dir="ltr">{code}</div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button data-v="share" onClick={share} className="flex-1 sm:flex-none bg-[#25D366] text-[#073b1c] font-black rounded-2xl px-4 py-3 cursor-pointer active:scale-95 transition-transform">שליחה בוואטסאפ</button>
          <button onClick={copy} className="flex-1 sm:flex-none bg-white text-indigo-700 font-black rounded-2xl px-4 py-3 cursor-pointer active:scale-95 transition-transform">{copied ? '✓ הועתק' : 'העתקת קישור'}</button>
        </div>
      </div>
    </section>
  )
}

/** Name of an exercise the way teachers read it: English title + Hebrew + step. */
export function ExerciseName({ path }: { path: string }) {
  const e = exerciseByPath(path)
  if (!e) return <span className="font-bold text-gray-500">תרגול</span>
  return (
    <span className="flex items-center gap-2.5 min-w-0">
      <span className="text-2xl leading-none flex-shrink-0" aria-hidden="true">{e.emoji}</span>
      <span className="min-w-0">
        <span className="block font-black text-gray-800 text-[15px] leading-tight"><bdi dir="ltr">{e.en}</bdi></span>
        <span className="block text-xs font-bold text-gray-500">שלב {e.step} · {e.he}</span>
      </span>
    </span>
  )
}
