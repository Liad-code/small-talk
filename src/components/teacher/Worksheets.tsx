'use client'
import { useEffect, useMemo, useState } from 'react'
import { KINDS, kindById, kindsFor, STEPS, TOPICS, type Kind, type Topic } from '@/data/teacher/worksheetTopics'
import { buildSheet, type Sheet } from '@/lib/worksheetSheet'
import { WorksheetSolver } from '@/components/worksheet/Solver'

interface StudentPick { id: string; displayName: string; avatar: string }
const json = { 'content-type': 'application/json' }
const newSeed = () => Math.floor(Math.random() * 1_000_000_000)

export function Worksheets() {
  const [step, setStep] = useState(1)
  const stepTopics = useMemo(() => TOPICS.filter(t => t.step === step), [step])
  const [topicId, setTopicId] = useState(TOPICS.find(t => t.id === 'farm-animals')?.id ?? TOPICS[0].id)
  const topic = TOPICS.find(t => t.id === topicId && t.step === step) ?? stepTopics[0]
  const kinds = kindsFor(topic)
  const [kindPick, setKindPick] = useState<Kind>('match')
  const kind = kinds.some(k => k.id === kindPick) ? kindPick : kinds[0].id
  const k = kindById(kind)!
  const [seed, setSeed] = useState(1)
  useEffect(() => setSeed(newSeed()), [])
  const [mode, setMode] = useState<'print' | 'solve'>('print')
  const sheet = useMemo(() => buildSheet(topic, kind, seed), [topic, kind, seed])

  const chip = (on: boolean) => `rounded-2xl border-2 py-2.5 px-1 cursor-pointer active:scale-95 transition ${on ? 'bg-indigo-50 border-primary' : 'bg-white border-gray-200'}`

  return (
    <>
      <div className="no-print">
        <h1 className="font-display text-3xl font-bold text-gray-800 mb-1">דפי עבודה</h1>
        <p className="font-bold text-gray-500 mb-4">בוחרים שלב ונושא. מדפיסים, או שולחים לתלמיד שפותר על המסך, ואתם רואים את התוצאה.</p>

        <div className="font-black text-gray-800 mb-1.5">שלב</div>
        <div className="grid grid-cols-7 gap-1.5 mb-4" data-v="steps">
          {STEPS.map(n => (
            <button key={n} data-v={`step-${n}`} onClick={() => setStep(n)} aria-pressed={step === n} className={`${chip(step === n)} font-display font-black text-xl text-gray-700`}>{n}</button>
          ))}
        </div>

        <label className="block font-black text-gray-800 mb-4">נושא
          <select data-v="topic" value={topic.id} onChange={e => setTopicId(e.target.value)} className="block w-full mt-1.5 border-2 border-purple-200 bg-white rounded-2xl px-4 py-3 font-bold text-gray-800">
            {stepTopics.map(t => <option key={t.id} value={t.id}>{`${t.emoji} ${t.he} · ${t.en}`}</option>)}
          </select>
        </label>

        <div className="font-black text-gray-800 mb-1.5">סוג הדף</div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4" data-v="kinds">
          {KINDS.filter(x => kinds.some(y => y.id === x.id)).map(x => (
            <button key={x.id} data-v={`k-${x.id}`} onClick={() => setKindPick(x.id)} aria-pressed={kind === x.id} className={chip(kind === x.id)}>
              <span className="block text-2xl leading-none mb-1" aria-hidden="true">{x.icon}</span>
              <span className="font-black text-sm text-gray-700">{x.he}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 mb-2">
          <button data-v="print" onClick={() => { setMode('print'); setTimeout(() => window.print(), 50) }} className="bg-primary text-white font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform">🖨️ הדפסה או PDF</button>
          <button data-v="new" onClick={() => setSeed(newSeed())} className="bg-white border-2 border-purple-200 text-primary font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform">🎲 גרסה חדשה</button>
        </div>
        <SendToStudents topic={topic} kind={kind} seed={seed} />
        <div className="flex gap-1.5 bg-white border-2 border-purple-100 rounded-2xl p-1 my-4 w-fit" role="tablist" aria-label="תצוגה">
          {([['print', '📄 דף להדפסה'], ['solve', '👆 פתרון על המסך']] as const).map(([m, label]) => (
            <button key={m} data-v={`mode-${m}`} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-xl px-4 py-2 font-black text-sm cursor-pointer ${mode === m ? 'bg-primary text-white' : 'text-gray-600'}`}>{label}</button>
          ))}
        </div>
      </div>

      {mode === 'solve' ? (
        <div className="no-print">
          <WorksheetSolver key={`${topic.id}-${kind}-${seed}`} topic={topic} kind={kind} seed={seed} />
        </div>
      ) : (
        <article data-v="sheet" className="print-page bg-white rounded-2xl shadow-lg p-5 sm:p-9 text-gray-900 print:p-0" dir="ltr">
          <div className="flex justify-between gap-4 text-sm font-bold border-b-2 border-gray-900 pb-3 mb-4">
            <span>Name: ____________________</span><span>Date: __________</span>
          </div>
          <h2 className="font-display font-bold text-2xl leading-tight">{topic.en} {topic.emoji}</h2>
          <p className="font-bold text-gray-700">{k.task}</p>
          <p className="font-bold text-gray-500 text-sm mb-5" dir="rtl" style={{ textAlign: 'left' }}>{k.taskHe}</p>
          <PrintSheet sheet={sheet} />
          <p className="text-xs font-bold text-gray-500 mt-8 text-center">small-talk.online</p>
        </article>
      )}
    </>
  )
}

/** Send this exact sheet to one or more students: it appears with their homework, solved on screen. */
function SendToStudents({ topic, kind, seed }: { topic: Topic; kind: Kind; seed: number }) {
  const [open, setOpen] = useState(false)
  const [students, setStudents] = useState<StudentPick[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<{ count: number; link: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || students) return
    fetch('/api/teacher/class', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null))
      .then(d => setStudents((d?.classroom?.students ?? []).map((s: StudentPick) => ({ id: s.id, displayName: s.displayName, avatar: s.avatar }))))
      .catch(() => setStudents([]))
  }, [open, students])
  useEffect(() => { setSent(null); setError(null) }, [topic.id, kind, seed])

  async function send() {
    if (busy || picked.length === 0) return
    setBusy(true)
    setError(null)
    const r = await fetch('/api/teacher/worksheets', { method: 'POST', headers: json, body: JSON.stringify({ childIds: picked, topicId: topic.id, kind, seed }) }).catch(() => null)
    setBusy(false)
    if (!r?.ok) { setError('השליחה לא הצליחה. נסו שוב.'); return }
    const d = await r.json()
    const link = `${window.location.origin}${d.ids.length === 1 ? `/homework/worksheet/${d.ids[0]}` : '/homework'}`
    setSent({ count: d.ids.length, link })
    setPicked([])
  }
  const whatsapp = () => {
    const k = kindById(kind)!
    const text = `היי! שלחתי דף עבודה באנגלית: ${topic.en} (${k.he}). פותרים אותו על המסך ב-Small Talk, ואני רואה את התוצאה:\n${sent!.link}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }

  if (!open) return <button data-v="send-open" onClick={() => setOpen(true)} className="w-full bg-indigo-600 text-white font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform">📲 שליחה לתלמיד לפתרון במערכת</button>
  return (
    <section data-v="send" className="bg-white border-2 border-indigo-200 rounded-2xl p-4">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <h2 className="font-black text-gray-800">למי לשלוח את הדף הזה?</h2>
        <button onClick={() => setOpen(false)} className="text-sm font-bold text-gray-500 cursor-pointer p-1">סגירה</button>
      </div>
      {students === null ? <p className="font-bold text-gray-500">טוען...</p>
        : students.length === 0 ? <p className="font-bold text-gray-500">עוד אין תלמידים מחוברים.</p>
        : (
          <div className="flex flex-wrap gap-2">
            {students.map(s => {
              const on = picked.includes(s.id)
              return (
                <button key={s.id} data-v={`pick-${s.displayName}`} onClick={() => setPicked(p => on ? p.filter(x => x !== s.id) : [...p, s.id])} aria-pressed={on} className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 font-bold cursor-pointer ${on ? 'border-primary bg-indigo-50 text-gray-800' : 'border-gray-200 text-gray-600'}`}>
                  <span aria-hidden="true">{s.avatar}</span>{s.displayName}
                </button>
              )
            })}
          </div>
        )}
      <button data-v="send" onClick={send} disabled={busy || picked.length === 0} className="w-full mt-3 bg-indigo-600 text-white font-black rounded-2xl py-3 cursor-pointer disabled:opacity-50">{busy ? 'שולחים…' : picked.length > 1 ? `שליחה ל-${picked.length} תלמידים` : 'שליחה'}</button>
      {sent && (
        <div data-v="sent" className="bg-green-50 border-2 border-green-200 rounded-2xl p-3 mt-3">
          <p className="font-bold text-green-900">✓ {sent.count === 1 ? 'הדף נשלח. הוא מופיע אצל התלמיד בשיעורי הבית.' : `הדף נשלח ל-${sent.count} תלמידים. הוא מופיע אצלם בשיעורי הבית.`}</p>
          <button onClick={whatsapp} className="mt-2 bg-[#25D366] text-[#073b1c] font-black rounded-2xl px-4 py-2.5 cursor-pointer">להודיע להורים בוואטסאפ</button>
        </div>
      )}
      {error && <p role="alert" className="font-bold text-red-700 mt-2">{error}</p>}
    </section>
  )
}

const word = 'font-display font-bold text-2xl sm:text-3xl'

export function PrintSheet({ sheet: v }: { sheet: Sheet }) {
  const kind = v.kind
  if (kind === 'match' || kind === 'translate') {
    const left = kind === 'match' ? v.list.map(w => ({ key: w.word, text: w.word })) : v.pairs.map(p => ({ key: p.en, text: p.en }))
    const right = kind === 'match' ? v.right.map(w => ({ key: w.word, text: w.emoji })) : v.pairsRight.map(p => ({ key: p.en, text: p.he }))
    return (
      <div className="flex justify-between gap-4 px-2 sm:px-10">
        <ul className="flex flex-col gap-4">{left.map(w => <li key={w.key} className={`${kind === 'match' ? word : 'font-bold text-lg sm:text-xl'} min-h-14 flex items-center gap-4`}>{w.text}<span className="w-3 h-3 rounded-full bg-gray-900 flex-shrink-0" /></li>)}</ul>
        <ul className="flex flex-col gap-4">{right.map(w => <li key={w.key} className={`min-h-14 flex items-center gap-4 ${kind === 'match' ? 'text-4xl' : 'font-bold text-lg sm:text-xl'}`} dir={kind === 'translate' ? 'rtl' : undefined}><span className="w-3 h-3 rounded-full bg-gray-900 flex-shrink-0" />{w.text}</li>)}</ul>
      </div>
    )
  }
  if (kind === 'missing' || kind === 'scramble') {
    return (
      <ul className="grid sm:grid-cols-2 print:grid-cols-2 gap-x-8 gap-y-6">
        {v.list.map((w, i) => (
          <li key={w.word} className="flex items-center gap-4 break-inside-avoid">
            <span className="text-5xl leading-none">{w.emoji}</span>
            {kind === 'missing'
              ? <span className={`${word} tracking-[0.18em]`}>{v.missing[i]}</span>
              : <span><span className={`${word} tracking-[0.18em] text-gray-600`}>{v.mixed[i]}</span><span className="block border-b-2 border-gray-900 w-36 h-9" /></span>}
          </li>
        ))}
      </ul>
    )
  }
  if (kind === 'search') {
    const placed = v.list.filter(w => v.search.placed.includes(w.word))
    return (
      <>
        <div className="grid border-2 border-gray-900 w-fit mx-auto" style={{ gridTemplateColumns: `repeat(${v.search.size}, 1fr)` }}>
          {v.search.grid.flat().map((c, i) => <span key={i} className="w-[clamp(26px,7.4vw,38px)] aspect-square flex items-center justify-center font-bold text-lg uppercase">{c}</span>)}
        </div>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-6">{placed.map(w => <li key={w.word} className="font-bold text-lg">{w.emoji} {w.word}</li>)}</ul>
      </>
    )
  }
  if (kind === 'gap') {
    return (
      <ol className="flex flex-col gap-5 list-decimal pl-6">
        {v.gaps.map((g, i) => (
          <li key={i} className="font-bold text-lg sm:text-xl break-inside-avoid">
            {g.before} <span className="inline-block border-b-2 border-gray-900 w-24 align-baseline" />{/^[.,!?]/.test(g.after) ? '' : ' '}{g.after}
            {g.hint && <span className="text-gray-500 text-base"> ({g.hint})</span>}
            <span className="block text-base text-gray-600 mt-1">{g.options.map(o => <span key={o} className="inline-block border-2 border-gray-400 rounded-full px-3 py-0.5 mr-2">{o}</span>)}</span>
          </li>
        ))}
      </ol>
    )
  }
  if (kind === 'order') {
    return (
      <ol className="flex flex-col gap-6 list-decimal pl-6">
        {v.order.map((o, i) => (
          <li key={i} className="break-inside-avoid">
            <span className="flex flex-wrap gap-2">{o.mixed.map((w, j) => <span key={j} className="border-2 border-gray-400 rounded-lg px-2.5 py-0.5 font-bold text-lg">{w}</span>)}</span>
            <span className="block border-b-2 border-gray-900 h-10" />
          </li>
        ))}
      </ol>
    )
  }
  return (
    <ul className="flex flex-col gap-4">
      {v.list.map(w => (
        <li key={w.word} className="flex items-end gap-3 sm:gap-5 break-inside-avoid">
          <span className="text-4xl leading-none">{w.emoji}</span>
          <span className={`${word} min-w-[5.5rem]`}>{w.word}</span>
          <span className={`${word} text-gray-300 min-w-[5.5rem]`}>{w.word}</span>
          <span className="flex-1 border-b-2 border-gray-900 h-9" />
        </li>
      ))}
    </ul>
  )
}
