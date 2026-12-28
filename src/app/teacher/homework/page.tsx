'use client'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { HOMEWORK_TOPICS, type HomeworkTopic } from '@/data/teacher/catalog'
import type { StudentRow } from '@/lib/teacher'
import { Loading, TeacherShell } from '@/components/teacher/bits'

const MAX_PICK = 40
const DUE_DAYS = 6 // owner, 28.12: due 6 days after sending (unfinished homework disappears after 12)
const inDays = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-black cursor-pointer border-2 transition active:scale-95 ${on ? 'bg-primary border-primary text-white' : 'bg-white border-gray-200 text-gray-600'}`

function Assign() {
  const router = useRouter()
  const preset = useSearchParams().get('student')
  const [students, setStudents] = useState<StudentRow[] | null>(null)
  const [picked, setPicked] = useState<string[]>(preset ? [preset] : [])
  const [paths, setPaths] = useState<string[]>([])
  const [step, setStep] = useState(1)
  const [q, setQ] = useState('')
  const [target, setTarget] = useState(1)
  const [due, setDue] = useState(() => inDays(DUE_DAYS))
  const [open, setOpen] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ created: number; skipped: number } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/api/teacher/class', { cache: 'no-store' }).then(r => r.json()).then(d => {
      if (!d.classroom) { router.replace('/teacher'); return }
      setStudents(d.classroom.students)
      setPicked(p => p.filter(id => d.classroom.students.some((s: StudentRow) => s.id === id)))
    }).catch(() => router.replace('/teacher'))
  }, [router])

  const sections = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = needle ? HOMEWORK_TOPICS.filter(t => `${t.en} ${t.he} ${t.section} ${t.items.map(i => i.en).join(' ')}`.toLowerCase().includes(needle)) : HOMEWORK_TOPICS.filter(t => t.step === step)
    const m = new Map<string, HomeworkTopic[]>()
    for (const t of list) {
      const k = needle ? `שלב ${t.step} · ${t.section}` : t.section
      m.set(k, [...(m.get(k) ?? []), t])
    }
    return Array.from(m)
  }, [q, step])

  if (!students) return <Loading />
  if (result) {
    return (
      <div className="text-center bg-white border-2 border-green-200 rounded-3xl p-8 mt-6" data-v="sent">
        <div className="text-6xl mb-3">🎉</div>
        <h1 className="font-display text-3xl font-bold text-gray-800">{result.created ? 'שיעורי הבית נשלחו!' : 'המשימות האלה כבר פתוחות'}</h1>
        <p className="font-bold text-gray-500 mt-2">
          {result.created > 0 && 'הם מחכים במסך הבית של התלמיד. כשהתרגול יסתיים, הוא יסומן אצלכם לבד.'}
          {result.created > 0 && result.skipped > 0 && ` דילגנו על ${result.skipped} משימות: הן כבר פתוחות, או שיש לתלמיד כבר 20 משימות פתוחות.`}
        </p>
        <div className="flex gap-2 justify-center mt-6 flex-wrap">
          <button onClick={() => router.push(preset ? `/teacher/students/${preset}` : '/teacher')} className="btn-kid bg-primary">סיום</button>
          <button onClick={() => { setResult(null); setPaths([]); setNote('') }} className="font-black text-primary px-4 cursor-pointer">עוד שיעורי בית</button>
        </div>
      </div>
    )
  }
  if (students.length === 0) return <p className="text-center font-bold text-gray-500 py-16">קודם צריך תלמיד. שלחו להורים קישור אישי מאזור המורים, ואחרי שתאשרו התלמידים יופיעו כאן.</p>

  const toggle = (id: string) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))
  const togglePath = (p: string) => setPaths(v => (v.includes(p) ? v.filter(x => x !== p) : v.length < MAX_PICK ? [...v, p] : v))
  const groups = Array.from(new Set(students.map(s => s.groupName).filter((g): g is string => !!g)))
  const ready = picked.length > 0 && paths.length > 0
  const everyone = picked.length === students.length

  async function send() {
    if (busy || !ready) return
    setBusy(true)
    setError(false)
    const r = await fetch('/api/teacher/homework', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ childIds: picked, paths, target, dueDay: due || null, note: note.trim() || null }),
    }).catch(() => null)
    setBusy(false)
    if (r?.ok) { setResult(await r.json()); window.scrollTo(0, 0) } else setError(true)
  }

  const what = paths.length === 1 ? 'תרגיל אחד' : `${paths.length} תרגילים`
  const who = picked.length === 1 ? students.find(s => s.id === picked[0])?.displayName ?? '' : `${picked.length} תלמידים`
  const label = busy ? 'שולחים…' : !picked.length ? 'בחרו תלמיד' : !paths.length ? 'בחרו נושא ותרגילים' : `שליחה: ${what} · ${who}`

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-gray-800 mb-4">שיעורי בית חדשים</h1>

      <h2 className="font-black text-gray-800 mb-2">למי?</h2>
      <div className="flex flex-wrap gap-2 mb-5" data-v="who">
        {students.length > 1 && <button className={chip(everyone)} aria-pressed={everyone} onClick={() => setPicked(everyone ? [] : students.map(s => s.id))}>כולם</button>}
        {groups.map(g => {
          const ids = students.filter(s => s.groupName === g).map(s => s.id)
          const on = ids.every(id => picked.includes(id))
          return <button key={g} className={chip(on)} aria-pressed={on} onClick={() => setPicked(p => (on ? p.filter(x => !ids.includes(x)) : Array.from(new Set([...p, ...ids]))))}>{g}</button>
        })}
        {students.map(s => <button key={s.id} className={chip(picked.includes(s.id))} aria-pressed={picked.includes(s.id)} onClick={() => toggle(s.id)}>{s.avatar} {s.displayName}</button>)}
      </div>

      <h2 className="font-black text-gray-800 mb-2">מה מתרגלים?</h2>
      <input value={q} onChange={e => setQ(e.target.value)} type="search" placeholder="חיפוש: colors, עבר פשוט, אותיות…" aria-label="חיפוש תרגול" className="w-full border-2 border-gray-200 bg-white rounded-2xl px-4 py-2.5 font-bold text-gray-700 focus:outline-none focus:border-primary mb-3" />
      {!q.trim() && (
        <div className="grid grid-cols-7 gap-1.5 mb-3" data-v="steps">
          {[1, 2, 3, 4, 5, 6, 7].map(n => (
            <button key={n} data-v={`step-${n}`} onClick={() => setStep(n)} aria-pressed={step === n} className={`rounded-xl py-2 font-black cursor-pointer border-2 leading-tight ${step === n ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-200 text-gray-600'}`}>
              <span className="block text-[11px]">שלב</span>{n}
            </button>
          ))}
        </div>
      )}
      {sections.length === 0 && <p className="font-bold text-gray-500 py-6 text-center">לא מצאנו תרגול כזה.</p>}
      {sections.map(([name, topics]) => (
        <section key={name} className="mb-4">
          <h3 className="text-sm font-black text-gray-500 mb-1.5">{name}</h3>
          <div className="flex flex-col gap-1.5">
            {topics.map(t => {
              const chosen = t.items.filter(i => paths.includes(i.path)).length
              const isOpen = open === t.key || !!q.trim()
              const all = chosen === t.items.length
              return (
                <div key={t.key} data-v={`topic-${t.key}`} className={`rounded-2xl border-2 ${chosen ? 'bg-indigo-50 border-primary' : 'bg-white border-gray-200'}`}>
                  <button onClick={() => setOpen(isOpen && open === t.key ? null : t.key)} aria-expanded={isOpen} className="w-full flex items-center gap-2.5 text-right px-3 py-2.5 cursor-pointer">
                    <span className="text-2xl leading-none" aria-hidden="true">{t.emoji}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-black text-gray-800 text-[15px] leading-tight"><bdi dir="ltr">{t.en}</bdi></span>
                      <span className="block text-xs font-bold text-gray-500">{t.he}{t.items.length > 1 && ` · ${t.items.length} תרגילים`}</span>
                    </span>
                    {chosen > 0 && <span className="bg-primary text-white text-xs font-black rounded-full px-2.5 py-1">{chosen} נבחרו</span>}
                    <span aria-hidden="true" className="text-gray-400 font-black">{isOpen ? '▲' : '▼'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-3 pb-3">
                      {t.items.length > 1 && (
                        <button onClick={() => setPaths(v => all ? v.filter(p => !t.items.some(i => i.path === p)) : Array.from(new Set([...v, ...t.items.map(i => i.path)])).slice(0, MAX_PICK))} className="text-xs font-black text-primary cursor-pointer mb-1.5">{all ? 'ניקוי הבחירה' : 'בחירת כל התרגילים'}</button>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {t.items.map(i => {
                          const on = paths.includes(i.path)
                          return (
                            <button key={i.path} onClick={() => togglePath(i.path)} aria-pressed={on} data-v={`ex-${i.path}`} disabled={!on && paths.length >= MAX_PICK}
                              className={`flex items-center gap-2 text-right rounded-xl border-2 px-2.5 py-2 cursor-pointer transition active:scale-[.98] disabled:opacity-50 ${on ? 'bg-white border-primary' : 'bg-white border-gray-200 hover:border-purple-300'}`}>
                              <span aria-hidden="true" className={`w-5 h-5 rounded-md border-2 flex items-center justify-center text-xs font-black flex-shrink-0 ${on ? 'bg-primary border-primary text-white' : 'border-gray-300 text-transparent'}`}>✓</span>
                              <span className="min-w-0">
                                <span className="block font-black text-gray-800 text-sm leading-tight"><bdi dir="ltr">{i.en}</bdi></span>
                                {i.he && <span className="block text-[11px] font-bold text-gray-500">{i.he}</span>}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}

      <div className="grid sm:grid-cols-2 gap-4 bg-white border-2 border-purple-100 rounded-3xl p-4 mb-4" data-v="options">
        <label className="font-black text-gray-800 text-sm">עד מתי?
          <input type="date" value={due} min={inDays(0)} onChange={e => setDue(e.target.value)} className="block w-full mt-1 border-2 border-gray-200 rounded-xl px-3 py-2 font-bold text-gray-700 bg-white" />
        </label>
        <div className="font-black text-gray-800 text-sm">כמה פעמים לתרגל? <span className="font-bold text-gray-500">(לכל הנושא)</span>
          <div className="flex gap-1.5 mt-1">
            {[1, 2, 3, 5].map(n => <button key={n} onClick={() => setTarget(n)} aria-pressed={target === n} className={`flex-1 rounded-xl py-2 border-2 cursor-pointer ${target === n ? 'bg-primary border-primary text-white' : 'border-gray-200 text-gray-600'}`}>{n}</button>)}
          </div>
        </div>
        <label className="font-black text-gray-800 text-sm sm:col-span-2">מילה לתלמיד (לא חובה)
          <input value={note} onChange={e => setNote(e.target.value)} maxLength={200} placeholder="למשל: לקרוא כל מילה בקול" className="block w-full mt-1 border-2 border-gray-200 rounded-xl px-3 py-2 font-bold text-gray-700" />
        </label>
      </div>
      {error && <p role="alert" className="font-bold text-red-700 mb-2">השליחה לא הצליחה. נסו שוב.</p>}

      <div className="sticky bottom-3 z-10">
        <button data-v="send" onClick={send} disabled={busy || !ready} className="w-full rounded-2xl bg-green-700 text-white font-black text-lg py-4 shadow-xl cursor-pointer disabled:bg-gray-300 disabled:text-gray-700 disabled:shadow-none active:scale-[.98] transition-transform">{label}</button>
      </div>
    </>
  )
}

export default function AssignHomeworkPage() {
  return <TeacherShell back={{ href: '/teacher', label: 'לכל התלמידים' }}><Suspense><Assign /></Suspense></TeacherShell>
}
