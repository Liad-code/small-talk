'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession, signIn } from 'next-auth/react'
import { Header } from '@/components/layout/Header'
import { useActiveProfile } from '@/components/providers/ProfileProvider'

interface Child { id: string; displayName: string; avatar: string }
const json = { 'content-type': 'application/json' }
const clean = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
const ERRORS: Record<string, string> = {
  not_found: 'הקוד לא נמצא. בדקו אותו מול המורה.',
  used: 'הקישור הזה כבר נוצל. כל קישור אישי עובד פעם אחת בלבד, אז בקשו מהמורה קישור חדש.',
  expired: 'תוקף הקישור עבר. בקשו מהמורה קישור חדש.',
  old_code: 'זה קוד הכיתה הישן, והוא כבר לא משמש להצטרפות. בקשו מהמורה קישור אישי.',
  class_full: 'אצל המורה אין כרגע מקום לתלמידים נוספים. כדאי לפנות למורה.',
  already_member: 'הפרופיל הזה כבר מחובר למורה הזה.',
  own_class: 'זה הקישור שיצרתם לתלמידים שלכם. שלחו אותו לתלמיד.',
}

/** /join or /join/CODE — a family connects a child to their private teacher. */
export default function JoinPage({ params }: { params: { code?: string[] } }) {
  const { status } = useSession()
  const { refresh } = useActiveProfile()
  const [code, setCode] = useState(clean(params.code?.[0] ?? ''))
  const [teacher, setTeacher] = useState<string | null>(null)
  const [kids, setKids] = useState<Child[] | null>(null)
  const [pick, setPick] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState<string | null>(null)

  const lookup = useCallback(async (c: string) => {
    setBusy(true)
    setError(null)
    const r = await fetch(`/api/classes/join?code=${encodeURIComponent(c)}`, { cache: 'no-store' }).catch(() => null)
    setBusy(false)
    if (r?.ok) { setTeacher((await r.json()).classroom.name); return }
    const reason = r ? (await r.json().catch(() => ({}))).error : null
    setError(r?.status === 429 ? 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.' : ERRORS[reason] ?? 'משהו השתבש. נסו שוב.')
  }, [])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/children', { cache: 'no-store' }).then(r => r.json()).then(d => {
      const list: Child[] = d.children ?? []
      setKids(list)
      setPick(list.length === 1 ? list[0].id : list.length === 0 ? 'new' : null)
    }).catch(() => setKids([]))
    const fromLink = clean(params.code?.[0] ?? '')
    if (fromLink.length >= 4) lookup(fromLink)
  }, [status, params.code, lookup])

  async function join() {
    if (busy || !pick) return
    setBusy(true)
    setError(null)
    try {
      let child = kids?.find(k => k.id === pick)
      if (!child) {
        const r = await fetch('/api/children', { method: 'POST', headers: json, body: JSON.stringify({ displayName: newName.trim(), avatar: '🦉' }) })
        if (!r.ok) throw new Error()
        child = (await r.json()).child as Child
        // if the next call fails, a second tap must not create the profile again
        setKids(k => [...(k ?? []), child!])
        setPick(child.id)
      }
      const r = await fetch('/api/classes/join', { method: 'POST', headers: json, body: JSON.stringify({ childId: child.id, code }) })
      if (!r.ok) { setError(ERRORS[(await r.json().catch(() => ({}))).error] ?? 'החיבור לא הצליח. נסו שוב.'); setBusy(false); return }
      await fetch('/api/children/active', { method: 'POST', headers: json, body: JSON.stringify({ id: child.id }) })
      await refresh()
      setJoined(child.displayName)
    } catch { setError('החיבור לא הצליח. נסו שוב.') }
    setBusy(false)
  }

  const box = 'bg-white border-2 border-purple-100 rounded-3xl p-5 sm:p-6'
  const row = (on: boolean) => `w-full flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-right cursor-pointer ${on ? 'border-primary bg-purple-50' : 'border-gray-200'}`

  return (
    <div className="min-h-screen bg-[#F7F6FD]">
      <Header />
      <main className="max-w-md mx-auto px-4 py-8" dir="rtl">
        <div className="text-center mb-5">
          <div className="text-6xl mb-2">{joined ? '📨' : '🔑'}</div>
          <h1 className="font-display text-3xl font-bold text-gray-800">{joined ? 'הבקשה נשלחה למורה' : 'מתחברים למורה'}</h1>
          {!joined && <p className="font-bold text-gray-500 mt-1">מקבלים שיעורי בית, והמורה רואה את ההתקדמות.</p>}
        </div>

        {joined ? (
          <div className={`${box} text-center`}>
            <p className="font-bold text-gray-600 mb-5">החיבור של {joined} למורה יופעל אחרי שהמורה יאשר. אז שיעורי הבית מהמורה יופיעו בעמוד שיעורי הבית.</p>
            <Link href="/homework" className="btn-kid bg-primary no-underline inline-block">לעמוד שיעורי הבית</Link>
            <p className="text-sm font-bold text-gray-500 mt-4">אין לכם מנוי? בזכות המורה, <Link href="/pricing" className="text-primary">המנוי המשפחתי בהנחה</Link>. אם המורה משלם על התלמידים, הגישה תיפתח מיד אחרי האישור.</p>
            <p className="mt-4"><Link href="/step1" className="font-bold text-primary no-underline">להתחיל לתרגל</Link></p>
          </div>
        ) : status === 'loading' ? <p className="text-center font-bold text-gray-500 py-8">טוען...</p>
        : status === 'unauthenticated' ? (
          <div className={`${box} text-center`}>
            {code && <p className="font-bold text-gray-600 mb-4">הקוד שקיבלתם: <b dir="ltr" className="tracking-widest text-gray-800">{code}</b></p>}
            <button onClick={() => signIn('google', { callbackUrl: code ? `/join/${code}` : '/join' })} className="btn-kid bg-primary w-full">👤 התחברות עם Google</button>
            <p className="text-sm font-bold text-gray-500 mt-3">מתחברים עם חשבון של הורה. ההתחברות בחינם, בלי כרטיס אשראי.</p>
          </div>
        ) : !teacher ? (
          <form className={box} onSubmit={e => { e.preventDefault(); lookup(code) }}>
            <label htmlFor="code" className="block font-black text-gray-800 mb-2">הקוד האישי שקיבלתם מהמורה</label>
            <input id="code" value={code} onChange={e => setCode(clean(e.target.value))} dir="ltr" autoComplete="off" autoCapitalize="characters" className="w-full border-2 border-purple-200 rounded-2xl px-3 py-3 font-display font-black text-3xl tracking-[0.2em] text-center text-gray-800 focus:outline-none focus:border-primary" />
            <button disabled={busy || code.length < 4} className="btn-kid bg-primary w-full mt-4 disabled:opacity-50">{busy ? 'בודקים…' : 'המשך'}</button>
          </form>
        ) : (
          <div className={box}>
            <p className="font-display font-bold text-xl text-center text-indigo-800 bg-indigo-50 rounded-2xl py-3 mb-4">👩‍🏫 {teacher}</p>
            <h2 className="font-black text-gray-800 mb-2">מי לומד עם המורה?</h2>
            <div className="flex flex-col gap-2">
              {kids === null && <p className="font-bold text-gray-500">טוען...</p>}
              {kids?.map(k => <button key={k.id} onClick={() => setPick(k.id)} aria-pressed={pick === k.id} className={row(pick === k.id)}><span className="text-3xl leading-none">{k.avatar}</span><span className="font-black text-gray-800">{k.displayName}</span></button>)}
              {kids && (pick === 'new'
                ? <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} maxLength={30} placeholder="שם הילד/ה" aria-label="שם הילד/ה" className="border-2 border-primary rounded-2xl px-4 py-3 font-bold text-gray-800" />
                : <button onClick={() => setPick('new')} className={row(false)}><span className="text-2xl leading-none">➕</span><span className="font-bold text-gray-600">פרופיל חדש</span></button>)}
            </div>
            <p className="text-sm font-bold text-gray-500 mt-4">המורה יראה את שם הפרופיל, את התרגולים ואת הכוכבים. פרטי החשבון שלכם לא מוצגים, ואפשר לנתק בכל עת בעמוד ״החשבון שלי״.</p>
            <button onClick={join} disabled={busy || !pick || (pick === 'new' && !newName.trim())} className="btn-kid bg-green-700 w-full mt-4 disabled:opacity-50">{busy ? 'שולחים…' : 'שליחת בקשה למורה'}</button>
            <p className="text-xs font-bold text-gray-500 mt-2 text-center">הקישור אישי ועובד פעם אחת. המורה יאשר את החיבור.</p>
          </div>
        )}
        {error && <p role="alert" className="bg-red-50 border-2 border-red-200 rounded-2xl px-4 py-3 mt-4 font-bold text-red-700 text-center">{error}</p>}
      </main>
    </div>
  )
}
