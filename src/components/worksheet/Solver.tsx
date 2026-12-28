'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { kindById, type Kind, type Topic } from '@/data/teacher/worksheetTopics'
import { buildSheet, sheetTotal, type Sheet } from '@/lib/worksheetSheet'
import { rng, shuffled } from '@/lib/worksheets'
import { ConfettiOverlay } from '@/components/step1/ConfettiOverlay'
import { freeAnswerOk } from '@/data/teacher/worksheetBanks'
import type { Gap } from '@/data/teacher/worksheetTopics'

/**
 * A worksheet solved on screen, by tapping (young children) — the same questions as the printed
 * sheet. An answer counts when it was right the first time; wrong taps just don't stick.
 * `onDone(score, total)` is called once, when everything is solved.
 */
export function WorksheetSolver({ topic, kind, seed, onDone }: { topic: Topic; kind: Kind; seed: number; onDone?: (score: number, total: number) => void }) {
  const sheet = useMemo(() => buildSheet(topic, kind, seed), [topic, kind, seed])
  const total = sheetTotal(sheet)
  const [solved, setSolved] = useState<Set<number>>(new Set())
  const [missed, setMissed] = useState<Set<number>>(new Set())
  const [wrongTries, setWrongTries] = useState(0)
  const [finished, setFinished] = useState<number | null>(null)
  const k = kindById(kind)!

  const miss = (i: number) => { setMissed(m => new Set(m).add(i)); setWrongTries(n => n + 1) }
  const solve = (i: number) => setSolved(prev => (prev.has(i) ? prev : new Set(prev).add(i)))
  const reported = useRef(false)
  useEffect(() => {
    if (reported.current || total === 0 || solved.size < total) return
    reported.current = true
    // search: one score for the grid (wrong pairs cost); the rest: answers right the first time
    const score = kind === 'search' ? Math.max(0, total - wrongTries) : total - Array.from(solved).filter(x => missed.has(x)).length
    setFinished(score)
    onDone?.(score, total)
  }, [solved, total, kind, wrongTries, missed, onDone])
  const props = { sheet, seed, solved, solve, miss }

  return (
    <div dir="ltr" className="bg-white rounded-2xl shadow-lg p-4 sm:p-7 text-gray-900">
      <ConfettiOverlay active={finished !== null} />
      <h2 className="font-display font-bold text-2xl leading-tight">{topic.en} {topic.emoji}</h2>
      <p className="font-bold text-gray-700">{kind === 'gap' && topic.gapTask ? topic.gapTask.en : k.task}</p>
      <p className="font-bold text-gray-500 text-sm" dir="rtl" style={{ textAlign: 'left' }}>{kind === 'gap' && topic.gapTask ? topic.gapTask.he : k.taskHe}</p>
      <div className="flex items-center gap-2 my-4" aria-live="polite">
        <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-green-500 transition-all" style={{ width: `${(solved.size / Math.max(1, total)) * 100}%` }} /></div>
        <span className="font-black text-sm text-gray-600">{solved.size}/{total}</span>
      </div>
      {finished !== null ? (
        <div data-v="ws-done" className="text-center py-8" dir="rtl">
          <div className="text-6xl mb-2">🎉</div>
          <p className="font-display font-bold text-2xl text-gray-800">כל הכבוד, סיימת!</p>
          <p className="font-bold text-gray-500 mt-1">{finished === total ? 'הכול נכון כבר בפעם הראשונה!' : `${finished} מתוך ${total} נכונים כבר בפעם הראשונה.`}</p>
        </div>
      ) : kind === 'match' || kind === 'translate' ? <Match {...props} />
        : kind === 'missing' ? <Missing {...props} />
        : kind === 'scramble' ? <Scramble {...props} />
        : kind === 'search' ? <Search {...props} />
        : kind === 'copy' ? <Copy {...props} />
        : kind === 'gap' ? <GapFill {...props} />
        : <Order {...props} />}
    </div>
  )
}

interface P { sheet: Sheet; seed: number; solved: Set<number>; solve: (i: number) => void; miss: (i: number) => void }
const tile = 'rounded-xl border-2 font-bold cursor-pointer active:scale-95 transition select-none'

// ── Match: tap a word, then its picture (or English, then Hebrew) ──
function Match({ sheet, solved, solve, miss }: P) {
  const isWords = sheet.kind === 'match'
  const left = isWords ? sheet.list.map(w => w.word) : sheet.pairs.map(p => p.en)
  const right = isWords ? sheet.right.map(w => ({ id: w.word, text: w.emoji })) : sheet.pairsRight.map(p => ({ id: p.en, text: p.he }))
  const [pick, setPick] = useState<number | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  const tapRight = (id: string) => {
    if (pick === null) return
    if (left[pick] === id) { solve(pick); setPick(null) }
    else { miss(pick); setShake(id); setTimeout(() => setShake(null), 400) }
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6">
      <div className="flex flex-col gap-2.5">
        {left.map((w, i) => (
          <button key={w} data-v={`L-${w}`} disabled={solved.has(i)} onClick={() => setPick(i)} className={`${tile} min-h-14 px-3 ${isWords ? 'text-xl sm:text-2xl font-display' : 'text-base sm:text-lg'} ${solved.has(i) ? 'bg-green-50 border-green-300 text-green-800' : pick === i ? 'bg-indigo-50 border-primary' : 'bg-white border-gray-200'}`}>{w}</button>
        ))}
      </div>
      <div className="flex flex-col gap-2.5">
        {right.map(r => {
          const done = solved.has(left.indexOf(r.id))
          return (
            <button key={r.id} data-v={`R-${r.id}`} disabled={done} onClick={() => tapRight(r.id)} dir={isWords ? undefined : 'rtl'} className={`${tile} min-h-14 px-3 ${isWords ? 'text-4xl' : 'text-base sm:text-lg'} ${done ? 'bg-green-50 border-green-300 opacity-60' : shake === r.id ? 'bg-red-50 border-red-300 animate-pulse' : 'bg-white border-gray-200'}`}>{r.text}</button>
          )
        })}
      </div>
    </div>
  )
}

// ── Missing letters: tap the letters that fill the gaps ──
function Missing({ sheet, seed, solved, solve, miss }: P) {
  return <ul className="grid sm:grid-cols-2 gap-4">{sheet.list.map((w, i) => <MissingRow key={w.word} i={i} word={w.word} emoji={w.emoji} masked={sheet.missing[i]} seed={seed} done={solved.has(i)} solve={solve} miss={miss} />)}</ul>
}
function MissingRow({ i, word, emoji, masked, seed, done, solve, miss }: { i: number; word: string; emoji: string; masked: string; seed: number; done: boolean; solve: (i: number) => void; miss: (i: number) => void }) {
  const holes = Array.from(masked).map((c, j) => (c === '_' ? j : -1)).filter(j => j >= 0)
  const answer = holes.map(j => word[j]).join('')
  const [filled, setFilled] = useState(0)
  const [bad, setBad] = useState<string | null>(null)
  const letters = useMemo(() => {
    const r = rng(seed + i * 7919)
    const extra = shuffled(Array.from('aeioubcdmnprst').filter(c => !answer.includes(c)), r).slice(0, 2)
    return shuffled([...Array.from(answer), ...extra], r)
  }, [answer, seed, i])
  const [used, setUsed] = useState<number[]>([])
  const tap = (c: string, j: number) => {
    if (c === answer[filled]) {
      setUsed(u => [...u, j])
      if (filled + 1 === answer.length) solve(i)
      setFilled(f => f + 1)
    } else { miss(i); setBad(`${j}`); setTimeout(() => setBad(null), 400) }
  }
  const shown = Array.from(masked).map((c, j) => (c === '_' ? (done || holes.indexOf(j) < filled ? word[j] : '_') : c)).join('')
  return (
    <li className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${done ? 'border-green-300 bg-green-50' : 'border-gray-100'}`}>
      <span className="text-5xl leading-none">{emoji}</span>
      <span className="flex-1">
        <span className="block font-display font-bold text-2xl tracking-[0.18em]">{shown}</span>
        {!done && (
          <span className="flex flex-wrap gap-1.5 mt-2">
            {letters.map((c, j) => (
              <button key={j} data-v={`m-${word}-${c}`} disabled={used.includes(j)} onClick={() => tap(c, j)} className={`${tile} w-10 h-10 text-xl ${used.includes(j) ? 'opacity-30 border-gray-200' : bad === `${j}` ? 'bg-red-50 border-red-300' : 'bg-white border-gray-300'}`}>{c}</button>
            ))}
          </span>
        )}
      </span>
    </li>
  )
}

// ── Scramble: tap the mixed letters in the right order ──
function Scramble({ sheet, solved, solve, miss }: P) {
  return <ul className="grid sm:grid-cols-2 gap-4">{sheet.list.map((w, i) => <ScrambleRow key={w.word} word={w.word} emoji={w.emoji} mixed={sheet.mixed[i]} done={solved.has(i)} onDone={() => solve(i)} onMiss={() => miss(i)} />)}</ul>
}
function ScrambleRow({ word, emoji, mixed, done, onDone, onMiss }: { word: string; emoji: string; mixed: string; done: boolean; onDone: () => void; onMiss: () => void }) {
  const target = word.replace(/ /g, '')
  const pool = Array.from(mixed).map((c, j) => ({ c, j })).filter(x => x.c !== ' ')
  const [built, setBuilt] = useState<number[]>([])
  const [bad, setBad] = useState<number | null>(null)
  const tap = (c: string, j: number) => {
    if (c.toLowerCase() === target[built.length]?.toLowerCase()) {
      const next = [...built, j]
      setBuilt(next)
      if (next.length === target.length) onDone()
    } else { onMiss(); setBad(j); setTimeout(() => setBad(null), 400) }
  }
  // show what was built, with the word's spaces back in place
  let k = 0
  const shown = Array.from(word).map(ch => (ch === ' ' ? ' ' : k < built.length ? mixed[built[k++]] : '_')).join('')
  return (
    <li className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${done ? 'border-green-300 bg-green-50' : 'border-gray-100'}`}>
      <span className="text-5xl leading-none">{emoji}</span>
      <span className="flex-1">
        <span className="block font-display font-bold text-2xl tracking-[0.18em] min-h-8 whitespace-pre">{done ? word : shown}</span>
        {!done && (
          <span className="flex flex-wrap gap-1.5 mt-2">
            {pool.map(({ c, j }) => (
              <button key={j} data-v={`s-${word}-${j}`} disabled={built.includes(j)} onClick={() => tap(c, j)} className={`${tile} w-10 h-10 text-xl ${built.includes(j) ? 'opacity-30 border-gray-200' : bad === j ? 'bg-red-50 border-red-300' : 'bg-white border-gray-300'}`}>{c}</button>
            ))}
          </span>
        )}
      </span>
    </li>
  )
}

// ── Word search: tap the first letter of a word, then its last letter ──
function Search({ sheet, solved, solve, miss }: P) {
  const { grid, size, placed, cells } = sheet.search
  const [first, setFirst] = useState<number | null>(null)
  const [flash, setFlash] = useState<number[]>([])
  const found = new Set(placed.filter((_, i) => solved.has(i)).flatMap(w => cells[w]))
  const tap = (n: number) => {
    if (first === null) { setFirst(n); return }
    if (first === n) { setFirst(null); return }
    const hit = placed.findIndex((w, i) => {
      if (solved.has(i)) return false
      const c = cells[w]
      return (c[0] === first && c[c.length - 1] === n) || (c[0] === n && c[c.length - 1] === first)
    })
    if (hit >= 0) solve(hit)
    else { miss(-1); setFlash([first, n]); setTimeout(() => setFlash([]), 400) }
    setFirst(null)
  }
  const words = sheet.list.filter(w => placed.includes(w.word))
  return (
    <>
      <p className="text-sm font-bold text-gray-500 mb-2" dir="rtl" style={{ textAlign: 'left' }}>לוחצים על האות הראשונה של המילה ואז על האות האחרונה.</p>
      <div className="grid w-fit mx-auto border-2 border-gray-800 rounded-lg overflow-hidden touch-manipulation" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {grid.flat().map((c, n) => (
          <button key={n} data-v={`g-${n}`} onClick={() => tap(n)} className={`w-[clamp(28px,8.4vw,42px)] aspect-square flex items-center justify-center font-bold text-lg uppercase cursor-pointer ${found.has(n) ? 'bg-green-200' : first === n ? 'bg-indigo-200' : flash.includes(n) ? 'bg-red-200' : 'bg-white'}`}>{c}</button>
        ))}
      </div>
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 mt-4">
        {words.map(w => <li key={w.word} className={`font-bold text-lg ${solved.has(placed.indexOf(w.word)) ? 'line-through text-green-700' : ''}`}>{w.emoji} {w.word}</li>)}
      </ul>
    </>
  )
}

// ── Copy: read the word and type it ──
function Copy({ sheet, solved, solve, miss }: P) {
  return (
    <ul className="flex flex-col gap-3">
      {sheet.list.map((w, i) => <CopyRow key={w.word} word={w.word} emoji={w.emoji} done={solved.has(i)} onDone={() => solve(i)} onMiss={() => miss(i)} />)}
    </ul>
  )
}
function CopyRow({ word, emoji, done, onDone, onMiss }: { word: string; emoji: string; done: boolean; onDone: () => void; onMiss: () => void }) {
  const [v, setV] = useState('')
  const [bad, setBad] = useState(false)
  const check = () => {
    if (v.trim().toLowerCase() === word.toLowerCase()) onDone()
    else { onMiss(); setBad(true); setTimeout(() => setBad(false), 600) }
  }
  return (
    <li className={`flex items-center gap-3 rounded-2xl border-2 p-3 flex-wrap ${done ? 'border-green-300 bg-green-50' : 'border-gray-100'}`}>
      <span className="text-4xl leading-none">{emoji}</span>
      <span className="font-display font-bold text-2xl min-w-[6rem]">{word}</span>
      {done ? <span className="font-black text-green-700">✓</span> : (
        <form className="flex gap-2 flex-1 min-w-[12rem]" onSubmit={e => { e.preventDefault(); check() }}>
          <input data-v={`c-${word}`} value={v} onChange={e => setV(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label={`כתבו: ${word}`} className={`flex-1 min-w-0 border-2 rounded-xl px-3 py-2 font-display font-bold text-xl ${bad ? 'border-red-400 bg-red-50' : 'border-gray-300'}`} />
          <button className={`${tile} px-4 bg-primary border-primary text-white`}>✓</button>
        </form>
      )}
    </li>
  )
}

// ── Gap: choose the word (or write the verb) that completes the sentence ──
/** Pronouns: the original sentence with the words to replace underlined. */
export function GapLead({ g }: { g: Gap }) {
  if (!g.lead) return null
  const i = g.mark ? g.lead.indexOf(g.mark) : -1
  return (
    <span className="block text-gray-600 text-base">
      {i < 0 ? g.lead : <>{g.lead.slice(0, i)}<u className="decoration-2 font-black text-gray-800">{g.mark}</u>{g.lead.slice(i + g.mark!.length)}</>}
    </span>
  )
}

function GapFill({ sheet, solved, solve, miss }: P) {
  const [wrong, setWrong] = useState<Record<number, string[]>>({})
  const [typed, setTyped] = useState<Record<number, string>>({})
  const [bad, setBad] = useState<Record<number, boolean>>({})
  return (
    <ol className="flex flex-col gap-4">
      {sheet.gaps.map((g, i) => (
        <li key={i} className={`rounded-2xl border-2 p-3 ${solved.has(i) ? 'border-green-300 bg-green-50' : 'border-gray-100'}`}>
          <GapLead g={g} />
          <p className="font-bold text-lg sm:text-xl">
            {i + 1}. {g.lead && '→ '}{g.before} <span className={`inline-block min-w-16 border-b-2 text-center ${solved.has(i) ? 'border-green-600 text-green-800' : 'border-gray-800'}`}>{solved.has(i) ? g.answer : '\u00a0'}</span>{/^[.,!?]/.test(g.after) ? '' : ' '}{g.after}
            {g.hint && <span className="text-gray-500 text-base"> ({g.hint})</span>}
          </p>
          {!solved.has(i) && g.free && (
            <form className="flex gap-2 mt-2" onSubmit={e => { e.preventDefault(); if (freeAnswerOk(g, typed[i] ?? '')) solve(i); else { miss(i); setBad(b => ({ ...b, [i]: true })) } }}>
              <input data-v={`gap-in-${i}`} value={typed[i] ?? ''} onChange={e => { setTyped(t => ({ ...t, [i]: e.target.value })); setBad(b => ({ ...b, [i]: false })) }} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={`answer ${i + 1}`}
                className={`flex-1 min-w-0 border-2 rounded-xl px-3 py-2 font-bold text-lg ${bad[i] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`} />
              <button data-v={`gap-check-${i}`} className={`${tile} bg-primary text-white border-primary px-4`}>✓</button>
            </form>
          )}
          {!solved.has(i) && !g.free && (
            <div className="flex flex-wrap gap-2 mt-2">
              {g.options.map(o => {
                const isWrong = wrong[i]?.includes(o)
                return (
                  <button key={o} data-v={`gap-${i}-${o}`} disabled={isWrong} onClick={() => { if (o === g.answer) solve(i); else { miss(i); setWrong(w => ({ ...w, [i]: [...(w[i] ?? []), o] })) } }} className={`${tile} px-4 py-2 text-lg ${isWrong ? 'opacity-30 line-through border-gray-200' : 'bg-white border-gray-300 hover:border-primary'}`}>{o}</button>
                )
              })}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}

// ── Order: tap the words in the right order ──
function Order({ sheet, solved, solve, miss }: P) {
  return <ol className="flex flex-col gap-4">{sheet.order.map((o, i) => <OrderRow key={i} n={i + 1} sentence={o.sentence} mixed={o.mixed} done={solved.has(i)} onDone={() => solve(i)} onMiss={() => miss(i)} />)}</ol>
}
function OrderRow({ n, sentence, mixed, done, onDone, onMiss }: { n: number; sentence: string; mixed: string[]; done: boolean; onDone: () => void; onMiss: () => void }) {
  const target = sentence.trim().split(/\s+/)
  const [built, setBuilt] = useState<number[]>([])
  const [bad, setBad] = useState<number | null>(null)
  const tap = (j: number) => {
    if (mixed[j] === target[built.length]) {
      const next = [...built, j]
      setBuilt(next)
      if (next.length === target.length) onDone()
    } else { onMiss(); setBad(j); setTimeout(() => setBad(null), 400) }
  }
  return (
    <li className={`rounded-2xl border-2 p-3 ${done ? 'border-green-300 bg-green-50' : 'border-gray-100'}`}>
      <p className="font-bold text-lg sm:text-xl min-h-8">{n}. {done ? sentence : built.map(j => mixed[j]).join(' ')}{!done && <span className="text-gray-300"> …</span>}</p>
      {!done && (
        <div className="flex flex-wrap gap-2 mt-2">
          {mixed.map((w, j) => (
            <button key={j} data-v={`o-${n}-${j}`} disabled={built.includes(j)} onClick={() => tap(j)} className={`${tile} px-3 py-1.5 text-lg ${built.includes(j) ? 'opacity-30 border-gray-200' : bad === j ? 'bg-red-50 border-red-300' : 'bg-white border-gray-300 hover:border-primary'}`}>{w}</button>
          ))}
        </div>
      )}
    </li>
  )
}
