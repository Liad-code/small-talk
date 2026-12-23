'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import type { ClassOverview, StudentRow } from '@/lib/teacher'
import { Loading, TeacherIntro, TeacherShell, timeAgo } from '@/components/teacher/bits'
import { InvitePanel, type Invite, type JoinReq } from '@/components/teacher/Invites'

interface ClassData { allowed: boolean; classroom: ClassOverview | null; waitingStudents?: number; invites?: Invite[]; requests?: JoinReq[] }
type Sort = 'attention' | 'stars' | 'name'

const needsAttention = (s: StudentRow) => s.inactive || s.homeworkLate > 0

export default function TeacherPage() {
  const { status } = useSession()
  const [data, setData] = useState<ClassData | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [sort, setSort] = useState<Sort>('attention')
  const [group, setGroup] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      let res = await fetch('/api/teacher/class', { cache: 'no-store' })
      let d: ClassData = await res.json()
      if (res.ok && d.allowed && !d.classroom) {
        // first visit with an active plan → the class opens by itself
        await fetch('/api/teacher/class', { method: 'POST' })
        res = await fetch('/api/teacher/class', { cache: 'no-store' })
        d = await res.json()
      }
      if (!res.ok) throw new Error()
      setData(d)
      setFailed(false)
    } catch { setFailed(true) }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (status === 'authenticated' && TEACHERS_ENABLED) load()
    if (status === 'unauthenticated' || !TEACHERS_ENABLED) setLoading(false)
  }, [status, load])

  async function rename(name: string) {
    await fetch('/api/teacher/class', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) })
    load()
  }

  if (!TEACHERS_ENABLED) return <TeacherShell><p className="text-center font-bold text-gray-500 py-16">אזור המורים סגור כרגע.</p></TeacherShell>
  if (loading) return <TeacherShell><Loading /></TeacherShell>
  if (status === 'unauthenticated') return <TeacherShell><TeacherIntro signedIn={false} /></TeacherShell>
  if (failed) {
    return (
      <TeacherShell>
        <div className="text-center py-16 font-bold text-gray-500">לא הצלחנו לטעון את הנתונים. <button onClick={load} className="text-primary underline cursor-pointer">ניסיון נוסף</button></div>
      </TeacherShell>
    )
  }
  if (!data?.allowed || !data.classroom) return <TeacherShell><TeacherIntro signedIn waiting={data?.waitingStudents} /></TeacherShell>

  const c = data.classroom
  const groups = Array.from(new Set(c.students.map(s => s.groupName).filter((g): g is string => !!g))).sort((a, b) => a.localeCompare(b, 'he'))
  const shown = c.students
    .filter(s => !group || s.groupName === group)
    .sort((a, b) =>
      sort === 'name' ? a.displayName.localeCompare(b.displayName, 'he')
        : sort === 'stars' ? b.weekStars - a.weekStars
          : Number(needsAttention(b)) - Number(needsAttention(a)) || b.weekStars - a.weekStars)
  const stats = [
    { n: c.places ? `${Math.min(c.students.length, c.places)}/${c.places}` : c.students.length, label: c.places ? 'מקומות בשימוש' : 'תלמידים', tone: 'text-indigo-700' },
    { n: c.students.filter(s => s.weekStars > 0).length, label: 'תרגלו השבוע', tone: 'text-green-700' },
    { n: c.students.reduce((n, s) => n + s.homeworkOpen, 0), label: 'משימות פתוחות', tone: 'text-amber-700' },
  ]

  return (
    <TeacherShell>
      <h1 className="font-display text-3xl font-bold text-gray-800 mb-4">התלמידים שלי</h1>
      <InvitePanel className={c.name} invites={data.invites ?? []} requests={data.requests ?? []} onRename={rename} onChange={load} />
      {c.places != null && c.students.length > c.places && (
        <p className="bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-3 mt-3 font-bold text-amber-900 text-sm">
          יש לכם יותר תלמידים ממה שהחבילה מכילה. התלמידים שהצטרפו אחרונים צריכים מנוי משפחתי. <Link href="/pricing" className="text-primary">להגדלת החבילה</Link>
        </p>
      )}

      <nav className="grid grid-cols-3 gap-2 sm:gap-3 my-4" aria-label="כלים למורה">
        {[
          { href: '/teacher/homework', icon: '📝', label: 'שיעורי בית' },
          { href: '/teacher/worksheets', icon: '🖨️', label: 'דפי עבודה' },
          { href: '/', icon: '📚', label: 'תרגול בשיעור' },
        ].map(t => (
          <Link key={t.href} href={t.href} data-v={`tool-${t.href}`} className="bg-white border-2 border-purple-100 hover:border-primary rounded-2xl py-3 text-center no-underline active:scale-95 transition">
            <span className="block text-3xl leading-none mb-1" aria-hidden="true">{t.icon}</span>
            <span className="font-black text-sm text-gray-700">{t.label}</span>
          </Link>
        ))}
      </nav>

      {c.students.length === 0 ? (
        <section className="bg-white border-2 border-purple-100 rounded-3xl p-6">
          <h2 className="font-display font-bold text-xl text-gray-800 mb-3">כך מתחילים</h2>
          <ol className="flex flex-col gap-3 font-bold text-gray-600">
            <li>1. יוצרים קישור אישי לתלמיד ושולחים להורים בוואטסאפ.</li>
            <li>2. ההורה מתחבר ובוחר את פרופיל הילד.</li>
            <li>3. אתם מאשרים, והתלמיד מופיע כאן. אפשר לתת לו שיעורי בית.</li>
          </ol>
        </section>
      ) : (
        <>
          <dl data-v="stats" className="grid grid-cols-3 bg-white border-2 border-purple-100 rounded-2xl mb-5 divide-x divide-x-reverse divide-purple-100">
            {stats.map(s => (
              <div key={s.label} className="py-3 text-center flex flex-col-reverse">
                <dt className="text-xs font-bold text-gray-500">{s.label}</dt>
                <dd className={`font-display font-black text-3xl leading-none mb-1 ${s.tone}`}>{s.n}</dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
            <div className="flex gap-1.5 flex-wrap" data-v="groups">
              {groups.length > 0 && [null, ...groups].map(g => (
                <button key={g ?? '*'} onClick={() => setGroup(g)} aria-pressed={group === g} className={`rounded-full px-3 py-1.5 text-sm font-bold cursor-pointer ${group === g ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>{g ?? 'כולם'}</button>
              ))}
            </div>
            <label className="text-sm font-bold text-gray-500">סידור:{' '}
              <select value={sort} onChange={e => setSort(e.target.value as Sort)} className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 font-bold text-gray-700">
                <option value="attention">דורשים תשומת לב</option>
                <option value="stars">הכי פעילים השבוע</option>
                <option value="name">לפי שם</option>
              </select>
            </label>
          </div>

          <ul className="flex flex-col gap-2.5" data-v="students">
            {shown.map(s => {
              const onTime = s.homeworkOpen - s.homeworkLate
              return (
                <li key={s.id}>
                  <Link href={`/teacher/students/${s.id}`} data-v={`s-${s.displayName}`} className={`block bg-white rounded-2xl border-2 px-4 py-3 no-underline hover:border-primary active:scale-[.99] transition ${needsAttention(s) ? 'border-amber-300' : 'border-purple-100'}`}>
                    <span className="flex items-center gap-3">
                      <span className="text-4xl leading-none" aria-hidden="true">{s.avatar}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-display font-bold text-lg text-gray-800 leading-tight truncate">{s.displayName}</span>
                        <span className="block text-xs font-bold text-gray-500">{s.groupName && `${s.groupName} · `}{s.lastActive ? `תרגול אחרון: ${timeAgo(s.lastActive)}` : 'עוד אין תרגול'}</span>
                      </span>
                      <span className="text-center flex-shrink-0">
                        <span className="block font-black text-xl leading-none text-amber-700">⭐ {s.weekStars}</span>
                        <span className="block text-[11px] font-bold text-gray-500 mt-0.5">השבוע</span>
                      </span>
                    </span>
                    {(s.inactive || s.homeworkOpen + s.homeworkDone > 0 || (c.places != null && !s.sponsored)) && (
                      <span className="flex flex-wrap gap-1.5 mt-2.5 text-xs font-bold">
                        {c.places != null && !s.sponsored && <span className="bg-gray-100 text-gray-700 rounded-full px-2.5 py-1">מחוץ לחבילה</span>}
                        {s.inactive && <span className="bg-amber-100 text-amber-900 rounded-full px-2.5 py-1">יותר משבוע בלי תרגול</span>}
                        {s.homeworkLate > 0 && <span className="bg-red-100 text-red-800 rounded-full px-2.5 py-1">{s.homeworkLate === 1 ? 'משימה אחת באיחור' : `${s.homeworkLate} משימות באיחור`}</span>}
                        {onTime > 0 && <span className="bg-indigo-50 text-indigo-800 rounded-full px-2.5 py-1">{onTime === 1 ? 'משימה אחת פתוחה' : `${onTime} משימות פתוחות`}</span>}
                        {s.homeworkDone > 0 && <span className="bg-green-100 text-green-900 rounded-full px-2.5 py-1">✓ {s.homeworkDone === 1 ? 'משימה אחת הושלמה' : `${s.homeworkDone} משימות הושלמו`}</span>}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </TeacherShell>
  )
}
