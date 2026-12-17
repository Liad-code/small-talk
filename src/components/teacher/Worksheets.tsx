'use client'
import { useMemo, useState } from 'react'
import { TRACK_D_CATEGORIES } from '@/data/step1/trackDCategories'
import { CVC_WORDS, VOWELS } from '@/data/step1/cvcWords'
import { makeWordSearch, missingLetters, rng, scramble, shuffled } from '@/lib/worksheets'

interface Word { word: string; emoji: string }
interface Topic { id: string; en: string; he: string; emoji: string; words: Word[] }

// Topics whose pictures say the word clearly (days, prepositions and senses don't).
const SKIP = new Set(['days', 'prepositions', 'senses'])
const TOPICS: Topic[] = [
  ...VOWELS.map(v => ({
    id: `cvc-${v}`, en: `Short ${v}`, he: `מילים עם ${v} קצרה`, emoji: '🔤',
    words: CVC_WORDS.filter(w => w.vowel === v).map(w => ({ word: w.word, emoji: w.emoji })),
  })),
  ...TRACK_D_CATEGORIES.filter(c => !SKIP.has(c.id)).map(c => ({
    id: c.id, en: c.title, he: c.hebrewTitle, emoji: c.emoji,
    // one picture = one word on a sheet
    words: c.items.map(i => ({ word: i.word.toLowerCase(), emoji: i.emoji })).filter((w, i, all) => all.findIndex(x => x.emoji === w.emoji) === i),
  })),
].filter(t => t.words.length >= 4)

const KINDS = [
  { id: 'match', icon: '🔗', he: 'מילה לתמונה', task: 'Match the word to the picture', taskHe: 'מתחו קו בין המילה לתמונה' },
  { id: 'missing', icon: '✏️', he: 'אות חסרה', task: 'Write the missing letters', taskHe: 'השלימו את האותיות החסרות' },
  { id: 'scramble', icon: '🔀', he: 'אותיות מבולבלות', task: 'Unscramble the words', taskHe: 'סדרו את האותיות וכתבו את המילה' },
  { id: 'search', icon: '🔎', he: 'תפזורת', task: 'Find the words', taskHe: 'מצאו את המילים בתפזורת' },
  { id: 'copy', icon: '📝', he: 'העתקה', task: 'Read, trace and write', taskHe: 'קראו, עברו על האותיות וכתבו לבד' },
] as const
type Kind = (typeof KINDS)[number]['id']

export function Worksheets() {
  const [topicId, setTopicId] = useState(TOPICS.find(t => t.id === 'farm-animals')?.id ?? TOPICS[0].id)
  const [kind, setKind] = useState<Kind>('match')
  const [seed, setSeed] = useState(1)
  const topic = TOPICS.find(t => t.id === topicId)!
  const k = KINDS.find(x => x.id === kind)!

  return (
    <>
      <div className="no-print">
        <h1 className="font-display text-3xl font-bold text-gray-800 mb-4">דפי עבודה להדפסה</h1>
        <label className="block font-black text-gray-800 mb-4">נושא
          <select data-v="topic" value={topicId} onChange={e => setTopicId(e.target.value)} className="block w-full mt-1.5 border-2 border-purple-200 bg-white rounded-2xl px-4 py-3 font-bold text-gray-800">
            {TOPICS.map(t => <option key={t.id} value={t.id}>{`${t.emoji} ${t.he} · ${t.en}`}</option>)}
          </select>
        </label>
        <div className="font-black text-gray-800 mb-1.5">סוג הדף</div>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4" data-v="kinds">
          {KINDS.map(x => (
            <button key={x.id} data-v={`k-${x.id}`} onClick={() => setKind(x.id)} aria-pressed={kind === x.id} className={`rounded-2xl border-2 py-2.5 px-1 cursor-pointer active:scale-95 transition ${kind === x.id ? 'bg-indigo-50 border-primary' : 'bg-white border-gray-200'}`}>
              <span className="block text-2xl leading-none mb-1" aria-hidden="true">{x.icon}</span>
              <span className="font-black text-sm text-gray-700">{x.he}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mb-5">
          <button data-v="print" onClick={() => window.print()} className="bg-primary text-white font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform">🖨️ הדפסה או PDF</button>
          <button data-v="new" onClick={() => setSeed(s => s + 1)} className="bg-white border-2 border-purple-200 text-primary font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform">🎲 גרסה חדשה</button>
        </div>
      </div>

      <article data-v="sheet" className="print-page bg-white rounded-2xl shadow-lg p-5 sm:p-9 text-gray-900 print:p-0" dir="ltr">
        <div className="flex justify-between gap-4 text-sm font-bold border-b-2 border-gray-900 pb-3 mb-4">
          <span>Name: ____________________</span><span>Date: __________</span>
        </div>
        <h2 className="font-display font-bold text-2xl leading-tight">{topic.en} {topic.emoji}</h2>
        <p className="font-bold text-gray-700">{k.task}</p>
        <p className="font-bold text-gray-500 text-sm mb-5" dir="rtl" style={{ textAlign: 'left' }}>{k.taskHe}</p>
        <Sheet kind={kind} words={topic.words} seed={seed * 1000 + TOPICS.indexOf(topic)} />
        <p className="text-xs font-bold text-gray-500 mt-8 text-center">small-talk.online</p>
      </article>
    </>
  )
}

const word = 'font-display font-bold text-2xl sm:text-3xl'

function Sheet({ kind, words, seed }: { kind: Kind; words: Word[]; seed: number }) {
  const v = useMemo(() => {
    const r = rng(seed)
    const list = shuffled(words, r).slice(0, 8)
    return { list, right: shuffled(list, r), missing: list.map(w => missingLetters(w.word, r)), mixed: list.map(w => scramble(w.word, r)), search: makeWordSearch(list.map(w => w.word), r) }
  }, [words, seed])

  if (kind === 'match') {
    return (
      <div className="flex justify-between px-2 sm:px-10">
        <ul className="flex flex-col gap-4">{v.list.map(w => <li key={w.word} className={`${word} h-14 flex items-center gap-4`}>{w.word}<span className="w-3 h-3 rounded-full bg-gray-900" /></li>)}</ul>
        <ul className="flex flex-col gap-4">{v.right.map(w => <li key={w.word} className="h-14 flex items-center gap-4 text-4xl"><span className="w-3 h-3 rounded-full bg-gray-900" />{w.emoji}</li>)}</ul>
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
