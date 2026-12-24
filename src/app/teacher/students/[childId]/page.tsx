'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { StudentDetail } from '@/lib/teacher'
import { dayLabel, ExerciseName, Loading, TeacherShell, timeAgo } from '@/components/teacher/bits'
import { kindById, topicById } from '@/data/teacher/worksheetTopics'

const json = { 'content-type': 'application/json' }
const card = 'bg-white border-2 border-purple-100 rounded-3xl p-4 sm:p-5 mb-4'
const h2 = 'font-display font-bold text-xl text-gray-800'
const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']
const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']

/** An Israeli or international number → the digits wa.me wants (972…). */
function waNumber(phone: string | null): string | null {
  const d = (phone ?? '').replace(/\D/g, '')
  if (d.length < 9) return null
  return d.startsWith('0') ? `972${d.slice(1)}` : d
}

/** The monthly WhatsApp summary: stars and topics practised this month — nothing else. */
function monthMessage(s: StudentDetail): string {
  const m = MONTHS[Number(s.month.month.slice(5)) - 1]
  const topics = s.month.topics.length
    ? s.month.topics.map(t => `• ${t.he} (${t.en})`).join('\n')
    : 'עוד לא תורגלו נושאים החודש'
  return `סיכום חודש ${m} של ${s.displayName} ב-Small Talk 🦉\n\n⭐ מספר כוכבים: ${s.month.stars}\n\n📚 נושאים שתורגלו החודש:\n${topics}`
}

export default function StudentPage({ params }: { params: { childId: string } }) {
  const router = useRouter()
  const [s, setS] = useState<StudentDetail | null>(null)
  const [missing, setMissing] = useState(false)
  const [note, setNote] = useState('')
  const [groupDraft, setGroupDraft] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const [allRecent, setAllRecent] = useState(false)
  const [error, setError] = useState(false)
  const [phones, setPhones] = useState<{ studentPhone: string; parentPhone: string } | null>(null)
  const [sendTo, setSendTo] = useState(false)
  const url = `/api/teacher/class/members/${encodeURIComponent(params.childId)}`

  const load = useCallback(async () => {
    const r = await fetch(url, { cache: 'no-store' }).catch(() => null)
    if (r?.ok) setS((await r.json()).student)
    else setMissing(true)
  }, [url])
  useEffect(() => { load() }, [load])

  async function call(path: string, init: RequestInit) {
    if (busy) return false
    setBusy(true)
    const r = await fetch(path, init).catch(() => null)
    setBusy(false)
    setError(!r?.ok)
    return !!r?.ok
  }
  async function addNote() {
    if (await call('/api/teacher/notes', { method: 'POST', headers: json, body: JSON.stringify({ childId: params.childId, text: note }) })) { setNote(''); load() }
  }
  async function savePhones() {
    if (phones && await call(url, { method: 'PATCH', headers: json, body: JSON.stringify(phones) })) { setPhones(null); load() }
  }
  async function saveGroup() {
    if (await call(url, { method: 'PATCH', headers: json, body: JSON.stringify({ groupName: groupDraft }) })) { setGroupDraft(null); load() }
  }

  const back = { href: '/teacher', label: 'לכל התלמידים' }
  if (missing) return <TeacherShell back={back}><p className="text-center font-bold text-gray-500 py-16">לא הצלחנו לפתוח את דף התלמיד. ייתכן שהתלמיד יצא מהכיתה.</p></TeacherShell>
  if (!s) return <TeacherShell back={back}><Loading /></TeacherShell>

  const maxDay = Math.max(1, ...s.days.map(d => d.stars))
  const maxStep = Math.max(1, ...s.steps.map(d => d.stars))
  const weekStars = s.days.slice(-7).reduce((n, d) => n + d.stars, 0)
  const activeDays = s.days.filter(d => d.stars > 0).length
  const open = s.homework.filter(h => !h.doneAt)
  const done = s.homework.filter(h => h.doneAt)
  const recent = allRecent ? s.recent : s.recent.slice(0, 5)

  return (
    <TeacherShell back={back}>
      <header className="flex items-center gap-4 mb-4">
        <span className="text-6xl leading-none" aria-hidden="true">{s.avatar}</span>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-3xl font-bold text-gray-800 leading-tight">{s.displayName}</h1>
          <p className="text-sm font-bold text-gray-500">{s.lastActive ? `תרגול אחרון: ${timeAgo(s.lastActive)}` : 'עוד אין תרגול'} · {s.totalStars} כוכבים בסך הכול</p>
          {groupDraft === null ? (
            <button onClick={() => setGroupDraft(s.groupName ?? '')} className="text-sm font-bold text-primary cursor-pointer py-1">{s.groupName ? `קבוצה: ${s.groupName}` : '+ שיוך לקבוצה או למועד שיעור'}</button>
          ) : (
            <form className="flex gap-2 mt-1" onSubmit={e => { e.preventDefault(); saveGroup() }}>
              <input autoFocus list="groups" value={groupDraft} onChange={e => setGroupDraft(e.target.value)} maxLength={30} placeholder="למשל: יום ג׳ 16:00" aria-label="שם הקבוצה" className="flex-1 min-w-0 border-2 border-purple-200 rounded-xl px-3 py-1.5 font-bold" />
              <datalist id="groups">{s.groups.map(g => <option key={g} value={g} />)}</datalist>
              <button disabled={busy} className="bg-primary text-white font-black rounded-xl px-4 cursor-pointer">שמירה</button>
            </form>
          )}
        </div>
      </header>
      {error && <p role="alert" className="bg-red-50 border-2 border-red-200 rounded-xl px-3 py-2 mb-3 text-sm font-bold text-red-700">הפעולה לא הצליחה. נסו שוב.</p>}

      <div className="grid grid-cols-2 gap-2 mb-4">
        <Link data-v="assign" href={`/teacher/homework?student=${s.id}`} className="bg-primary text-white font-black text-center rounded-2xl py-3.5 no-underline active:scale-95 transition-transform">📝 שיעורי בית</Link>
        <button data-v="report" onClick={() => setSendTo(v => !v)} aria-expanded={sendTo} className="bg-[#25D366] text-[#073b1c] font-black text-center rounded-2xl py-3.5 cursor-pointer active:scale-95 transition-transform">📲 דוח חודשי בוואטסאפ</button>
      </div>

      {sendTo && (
        <section className={card} data-v="send-report">
          <h2 className={`${h2} mb-1`}>למי לשלוח את הדוח החודשי?</h2>
          <p className="text-sm font-bold text-gray-500 mb-3">⭐ {s.month.stars} כוכבים · 📚 {s.month.topics.length} נושאים החודש</p>
          <div className="grid grid-cols-2 gap-2">
            {([['studentPhone', '🧑‍🎓 לתלמיד'], ['parentPhone', '👪 להורה']] as const).map(([k, label]) => {
              const n = waNumber(s[k])
              return n
                ? <a key={k} data-v={`send-${k}`} href={`https://wa.me/${n}?text=${encodeURIComponent(monthMessage(s))}`} target="_blank" rel="noopener noreferrer" onClick={() => setSendTo(false)} className="bg-[#25D366] text-[#073b1c] font-black text-center rounded-2xl py-3 no-underline active:scale-95 transition-transform">{label}</a>
                : <button key={k} data-v={`send-${k}`} onClick={() => { setSendTo(false); setPhones({ studentPhone: s.studentPhone ?? '', parentPhone: s.parentPhone ?? '' }) }} className="bg-gray-100 text-gray-500 font-black rounded-2xl py-3 cursor-pointer">{label}<span className="block text-xs">אין מספר — להוספה</span></button>
            })}
          </div>
        </section>
      )}

      <section className={card} data-v="phones">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className={h2}>טלפונים</h2>
          {!phones && <button onClick={() => setPhones({ studentPhone: s.studentPhone ?? '', parentPhone: s.parentPhone ?? '' })} className="text-sm font-black text-primary cursor-pointer">{s.studentPhone || s.parentPhone ? 'עריכה' : '+ הוספה'}</button>}
        </div>
        {phones ? (
          <form className="flex flex-col gap-2 mt-2" onSubmit={e => { e.preventDefault(); savePhones() }}>
            {([['studentPhone', 'טלפון של התלמיד'], ['parentPhone', 'טלפון של ההורה']] as const).map(([k, label]) => (
              <label key={k} className="font-bold text-gray-700 text-sm">{label}
                <input data-v={`in-${k}`} type="tel" inputMode="tel" dir="ltr" value={phones[k]} onChange={e => setPhones({ ...phones, [k]: e.target.value })} maxLength={20} placeholder="050-1234567" className="block w-full mt-1 border-2 border-purple-200 rounded-xl px-3 py-2 font-bold text-right" />
              </label>
            ))}
            <div className="flex gap-2">
              <button data-v="save-phones" disabled={busy} className="flex-1 bg-primary text-white font-black rounded-xl py-2.5 cursor-pointer">שמירה</button>
              <button type="button" onClick={() => setPhones(null)} className="px-4 font-bold text-gray-500 cursor-pointer">ביטול</button>
            </div>
            <p className="text-xs font-bold text-gray-400">המספרים נשמרים רק אצלכם, לשליחת הדוח החודשי בוואטסאפ.</p>
          </form>
        ) : (
          <dl className="grid grid-cols-2 gap-2 mt-2 text-sm">
            <div><dt className="font-bold text-gray-500">תלמיד</dt><dd className="font-black text-gray-800" dir="ltr" style={{ textAlign: 'right' }}>{s.studentPhone || '—'}</dd></div>
            <div><dt className="font-bold text-gray-500">הורה</dt><dd className="font-black text-gray-800" dir="ltr" style={{ textAlign: 'right' }}>{s.parentPhone || '—'}</dd></div>
          </dl>
        )}
      </section>

      <section className={card} data-v="activity">
        <h2 className={h2}>שבועיים אחרונים</h2>
        <p className="text-sm font-bold text-gray-500 mb-4">{weekStars} כוכבים ב-7 ימים · {activeDays === 1 ? 'יום תרגול אחד' : `${activeDays} ימי תרגול`} מתוך 14</p>
        <ol className="flex items-end gap-1.5 h-28" aria-label="כוכבים בכל יום">
          {s.days.map(d => (
            <li key={d.day} className="flex-1 h-full flex flex-col justify-end items-center min-w-0" aria-label={`${dayLabel(d.day)}: ${d.stars} כוכבים`}>
              {d.stars > 0 && <span className="text-xs font-black text-gray-600">{d.stars}</span>}
              <span className={`w-full max-w-[26px] rounded-t-md ${d.stars ? 'bg-indigo-500' : 'bg-gray-200'}`} style={{ height: d.stars ? `${12 + (d.stars / maxDay) * 50}%` : 3 }} />
              <span className="text-[11px] font-bold text-gray-500 mt-1">{DAYS[new Date(`${d.day}T00:00:00Z`).getUTCDay()]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={card} data-v="homework">
        <h2 className={`${h2} mb-3`}>שיעורי בית</h2>
        {s.homework.length === 0 && <p className="font-bold text-gray-500">עוד אין שיעורי בית.</p>}
        <ul className="flex flex-col divide-y divide-gray-100">
          {[...open, ...done.slice(0, 6)].map(h => (
            <li key={h.id} className="flex items-center gap-2 py-2.5">
              <div className="flex-1 min-w-0"><ExerciseName path={h.path} />{h.note && <p className="text-xs font-bold text-gray-500 mt-1">״{h.note}״</p>}</div>
              {h.doneAt ? <span className="bg-green-100 text-green-900 text-xs font-black rounded-full px-2.5 py-1 whitespace-nowrap">✓ הושלם</span> : (
                <>
                  <span className={`text-xs font-black rounded-full px-2.5 py-1 whitespace-nowrap ${h.late ? 'bg-red-100 text-red-800' : 'bg-indigo-50 text-indigo-800'}`}>
                    {h.target > 1 && `${h.progress} מתוך ${h.target} · `}{h.late ? 'באיחור' : h.dueDay ? `עד ${dayLabel(h.dueDay)}` : 'פתוח'}
                  </span>
                  <button disabled={busy} onClick={async () => { if (await call(`/api/teacher/homework?id=${h.id}`, { method: 'DELETE' })) load() }} aria-label="ביטול המשימה" className="text-gray-500 hover:text-red-600 w-9 h-9 cursor-pointer">✕</button>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className={card} data-v="worksheets">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h2 className={h2}>דפי עבודה</h2>
          <Link href="/teacher/worksheets" className="text-sm font-bold text-primary no-underline">לשליחת דף</Link>
        </div>
        {s.worksheets.length === 0 && <p className="font-bold text-gray-500">עוד לא נשלחו דפי עבודה.</p>}
        <ul className="flex flex-col divide-y divide-gray-100">
          {s.worksheets.map(w => {
            const t = topicById(w.topicId), k = kindById(w.kind)
            return (
              <li key={w.id} className="flex items-center gap-2 py-2.5">
                <span className="text-2xl leading-none" aria-hidden="true">{t?.emoji ?? '📄'}</span>
                <div className="flex-1 min-w-0">
                  <span className="block font-black text-gray-800 text-[15px] leading-tight"><bdi dir="ltr">{t?.en ?? 'דף עבודה'}</bdi></span>
                  <span className="block text-xs font-bold text-gray-500">{t ? `שלב ${t.step} · ` : ''}{k?.he}{w.doneAt ? ` · נפתר ${timeAgo(w.doneAt)}` : ` · נשלח ${timeAgo(w.createdAt)}`}</span>
                </div>
                {w.doneAt ? (
                  <span className={`text-xs font-black rounded-full px-2.5 py-1 whitespace-nowrap ${w.score === w.total ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`} title="תשובות נכונות כבר בפעם הראשונה">{w.score}/{w.total} נכונים</span>
                ) : (
                  <>
                    <span className="bg-indigo-50 text-indigo-800 text-xs font-black rounded-full px-2.5 py-1 whitespace-nowrap">ממתין</span>
                    <button disabled={busy} onClick={async () => { if (await call(`/api/teacher/worksheets?id=${w.id}`, { method: 'DELETE' })) load() }} aria-label="ביטול הדף" className="text-gray-500 hover:text-red-600 w-9 h-9 cursor-pointer">✕</button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className={card} data-v="notes">
        <h2 className={h2}>יומן שיעורים</h2>
        <p className="text-xs font-bold text-gray-500 mb-3">פרטי. ההורים והתלמיד לא רואים את זה.</p>
        <textarea value={note} onChange={e => setNote(e.target.value)} maxLength={1000} rows={2} aria-label="הערה חדשה" placeholder="מה למדנו היום? עם מה ממשיכים בשיעור הבא?" className="w-full border-2 border-gray-200 rounded-2xl px-3 py-2 font-bold text-gray-700 focus:outline-none focus:border-primary" />
        {note.trim() && <button onClick={addNote} disabled={busy} className="bg-primary text-white font-black rounded-xl px-5 py-2 mt-1 cursor-pointer">שמירה ביומן</button>}
        <ul className="flex flex-col gap-2 mt-3">
          {s.notes.map(n => (
            <li key={n.id} className="flex gap-3 items-start bg-amber-50 rounded-2xl px-3 py-2.5">
              <span className="text-xs font-black text-amber-900 mt-0.5 w-9 flex-shrink-0">{dayLabel(n.day)}</span>
              <p className="flex-1 text-sm font-bold text-gray-700 whitespace-pre-wrap break-words min-w-0">{n.text}</p>
              <button disabled={busy} onClick={async () => { if (confirm('למחוק את ההערה?') && await call(`/api/teacher/notes?id=${n.id}`, { method: 'DELETE' })) load() }} aria-label="מחיקת ההערה" className="text-gray-500 hover:text-red-600 px-2 cursor-pointer">✕</button>
            </li>
          ))}
        </ul>
      </section>

      <section className={card} data-v="recent">
        <h2 className={`${h2} mb-2`}>התרגולים האחרונים</h2>
        {s.recent.length === 0 && <p className="font-bold text-gray-500">כאן יופיע כל תרגול שהסתיים.</p>}
        <ul className="flex flex-col divide-y divide-gray-100">
          {recent.map(r => (
            <li key={r.path + r.day} className="flex items-center gap-2 py-2.5">
              <div className="flex-1 min-w-0"><ExerciseName path={r.path} /></div>
              <span className="font-black text-amber-700 whitespace-nowrap">⭐ {r.stars}</span>
              <span className="text-xs font-bold text-gray-500 w-10 text-left">{dayLabel(r.day)}</span>
            </li>
          ))}
        </ul>
        {!allRecent && s.recent.length > 5 && <button onClick={() => setAllRecent(true)} className="text-sm font-bold text-primary cursor-pointer py-2">להצגת כל התרגולים ({s.recent.length})</button>}
      </section>

      <section className={card}>
        <h2 className={`${h2} mb-3`}>כוכבים לפי שלב</h2>
        <div className="flex flex-col gap-2">
          {s.steps.map(st => (
            <div key={st.step} className="flex items-center gap-3 text-sm font-bold">
              <span className="w-12 text-gray-600">שלב {st.step}</span>
              <span className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden"><span className="block h-full bg-indigo-500 rounded-full" style={{ width: `${(st.stars / maxStep) * 100}%` }} /></span>
              <span className="w-8 text-left text-gray-700">{st.stars}</span>
            </div>
          ))}
        </div>
      </section>

      {confirmRemove ? (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 font-bold text-red-800 text-sm">
          <p className="mb-3">להסיר את {s.displayName}? שיעורי הבית והיומן שלכם על התלמיד יימחקו. ההתקדמות עצמה נשארת אצל המשפחה.</p>
          <button disabled={busy} onClick={async () => { if (await call(url, { method: 'DELETE' })) router.push('/teacher') }} className="bg-red-600 text-white rounded-xl px-4 py-2 cursor-pointer ml-2">הסרה</button>
          <button onClick={() => setConfirmRemove(false)} className="px-4 py-2 cursor-pointer text-gray-600">ביטול</button>
        </div>
      ) : <button onClick={() => setConfirmRemove(true)} className="text-sm font-bold text-gray-500 hover:text-red-600 cursor-pointer py-2">הסרת התלמיד מהכיתה</button>}
    </TeacherShell>
  )
}
