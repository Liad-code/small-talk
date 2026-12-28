'use client'
import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import {
  NOUN_SORT_ITEMS, NOUN_SORT_ITEMS_R2,
  NOUN_EX2, NOUN_EX2_R2,
  NOUN_EX3, NOUN_EX3_R2,
  type NounSortItem,
} from '@/data/step3/nouns'
import { StarOnComplete } from '@/components/shared/StarOnComplete'
import { useExerciseTab } from '@/lib/exerciseTab'

type Tab = 'learn' | 'irregular' | 'ex1' | 'ex2' | 'ex3'

// ── ExWrapper ─────────────────────────────────────────────────────────────────

function ExWrapper({
  render,
}: {
  /** onDone receives the number of rounds completed in this run */
  render: (onDone: (rounds: number) => void) => React.ReactNode
}) {
  const [finished, setFinished] = useState(false)
  const [key, setKey] = useState(0)
  // Rounds completed in THIS run — one star each (spec 8.11)
  const [rounds, setRounds] = useState(1)

  if (finished) {
    return (
      <div className="text-center py-14 px-4 bounce-in">
        <div className="text-6xl mb-4">🌟</div>
        <p className="font-display font-bold text-3xl text-green-600 mb-1">Amazing!</p>
        <p className="font-bold text-gray-500 mb-2" dir="rtl">סיימת את כל התרגולים!</p>
        <div className="mb-6"><StarOnComplete step="step3" rounds={rounds} onAgain={() => { setFinished(false); setRounds(1); setKey(k => k + 1) }} /></div>
      </div>
    )
  }

  return <div key={key}>{render(n => { setRounds(n); setFinished(true) })}</div>
}

// ── Learn Tab ─────────────────────────────────────────────────────────────────

function LearnTab() {
  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16 flex flex-col gap-5">
      {/* Intro */}
      <div className="bg-orange-50 border-4 border-orange-300 rounded-3xl p-5">
        <h2 className="font-display font-black text-3xl text-orange-700 text-center mb-2">
          Nouns 🏷️
        </h2>
        <p className="font-bold text-orange-800 text-sm text-center mb-4" dir="rtl">
          שם עצם הוא מילה שמייצגת אדם, מקום, דבר, בעל חיים או רעיון
        </p>

        {/* Rule 1: -s */}
        <div className="bg-orange-500 rounded-2xl p-3 mb-2">
          <p className="font-bold text-white text-sm text-center" dir="rtl">
            בדרך כלל, כדי להפוך שם עצם לרבים, מוסיפים את האות –s לצורת היחיד
          </p>
        </div>
        <div className="bg-white border-2 border-orange-200 rounded-2xl overflow-hidden mb-4">
          <div className="grid grid-cols-2 bg-orange-100">
            <div className="font-display font-black text-orange-700 text-center py-1.5 text-sm border-r border-orange-200">יחיד</div>
            <div className="font-display font-black text-orange-700 text-center py-1.5 text-sm">רבים</div>
          </div>
          {[['book', 'books'], ['cat', 'cats'], ['bag', 'bags'], ['pen', 'pens']].map(([sg, pl]) => (
            <div key={sg} className="grid grid-cols-2 border-t border-orange-100">
              <div className="text-center py-1.5 font-bold text-gray-700 text-base border-r border-orange-100">{sg}</div>
              <div className="text-center py-1.5 font-bold text-orange-600 text-base">{pl}</div>
            </div>
          ))}
        </div>

        {/* Rule 2: -es */}
        <div className="bg-amber-500 rounded-2xl p-3 mb-2">
          <p className="font-bold text-white text-sm text-center" dir="rtl">
            כאשר שם עצם ביחיד מסתיים ב- ss, sh, ch, x, o מוסיפים –es
          </p>
        </div>
        <div className="bg-white border-2 border-amber-200 rounded-2xl overflow-hidden mb-4">
          <div className="grid grid-cols-2 bg-amber-100">
            <div className="font-display font-black text-amber-700 text-center py-1.5 text-sm border-r border-amber-200">יחיד</div>
            <div className="font-display font-black text-amber-700 text-center py-1.5 text-sm">רבים</div>
          </div>
          {[['glass', 'glasses'], ['brush', 'brushes'], ['bench', 'benches'], ['box', 'boxes'], ['potato', 'potatoes']].map(([sg, pl]) => (
            <div key={sg} className="grid grid-cols-2 border-t border-amber-100">
              <div className="text-center py-1.5 font-bold text-gray-700 text-base border-r border-amber-100">{sg}</div>
              <div className="text-center py-1.5 font-bold text-amber-600 text-base">{pl}</div>
            </div>
          ))}
        </div>

        {/* Rule 3: -ies */}
        <div className="bg-orange-600 rounded-2xl p-3 mb-2">
          <p className="font-bold text-white text-sm text-center" dir="rtl">
            כאשר שם עצם ביחיד מסתיים באות y ולפניה יש אות רגילה (עיצור), מסירים את ה-y ומוסיפים –ies
          </p>
        </div>
        <div className="bg-white border-2 border-orange-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-2 bg-orange-100">
            <div className="font-display font-black text-orange-700 text-center py-1.5 text-sm border-r border-orange-200">יחיד</div>
            <div className="font-display font-black text-orange-700 text-center py-1.5 text-sm">רבים</div>
          </div>
          {[['baby', 'babies'], ['party', 'parties']].map(([sg, pl]) => (
            <div key={sg} className="grid grid-cols-2 border-t border-orange-100">
              <div className="text-center py-1.5 font-bold text-gray-700 text-base border-r border-orange-100">{sg}</div>
              <div className="text-center py-1.5 font-bold text-orange-600 text-base">{pl}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Irregular Tab ─────────────────────────────────────────────────────────────

function IrregularTab() {
  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16 flex flex-col gap-5">
      <div className="bg-amber-50 border-4 border-amber-300 rounded-3xl p-5">
        <h2 className="font-display font-black text-2xl text-amber-700 text-center mb-2">
          Irregular Nouns
        </h2>
        <p className="font-bold text-amber-800 text-sm text-center mb-4" dir="rtl">
          שמות עצם אלה יוצאי דופן — ילמדו אותם בעל פה
        </p>

        <div className="bg-white border-2 border-amber-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-2 bg-amber-100">
            <div className="font-display font-black text-amber-700 text-center py-2 text-sm border-r border-amber-200">יחיד</div>
            <div className="font-display font-black text-amber-700 text-center py-2 text-sm">רבים</div>
          </div>
          {[
            ['man', 'men'],
            ['woman', 'women'],
            ['child', 'children'],
            ['foot', 'feet'],
            ['mouse', 'mice'],
            ['fish', 'fish'],
            ['sheep', 'sheep'],
          ].map(([sg, pl]) => (
            <div key={sg} className="grid grid-cols-2 border-t border-amber-100">
              <div className="text-center py-2 font-bold text-gray-700 text-base border-r border-amber-100">{sg}</div>
              <div className="text-center py-2 font-black text-amber-600 text-base">{pl}</div>
            </div>
          ))}
        </div>

        <p className="font-bold text-amber-600 text-xs text-center mt-3" dir="rtl">
          * fish ו-sheep זהות ביחיד וברבים
        </p>
      </div>
    </div>
  )
}

// ── Ex 1: Sort nouns into categories ─────────────────────────────────────────

const EX1_ROUNDS: NounSortItem[][] = [NOUN_SORT_ITEMS, NOUN_SORT_ITEMS_R2]

function Ex1Round({
  items,
  roundIdx,
  totalRounds,
  onNextRound,
  onDone,
}: {
  items: NounSortItem[]
  roundIdx: number
  totalRounds: number
  onNextRound: () => void
  onDone: () => void
}) {
  const [draggedWord, setDraggedWord] = useState<NounSortItem | null>(null)
  const [dragOverCat, setDragOverCat] = useState<'-s' | '-es' | '-ies' | null>(null)
  const [placed, setPlaced] = useState<Record<string, NounSortItem[]>>({
    '-s': [], '-es': [], '-ies': [],
  })
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [usedSingulars, setUsedSingulars] = useState<Set<string>>(new Set())

  const remaining = items.filter(n => !usedSingulars.has(n.singular))
  const allDone = usedSingulars.size === items.length

  const tryPlace = (item: NounSortItem, cat: '-s' | '-es' | '-ies') => {
    if (usedSingulars.has(item.singular)) return
    if (item.category === cat) {
      setPlaced(prev => ({
        ...prev,
        [cat]: [...prev[cat], item],
      }))
      setUsedSingulars(prev => { const s = new Set(prev); s.add(item.singular); return s })
    } else {
      // wrong drop flashes red, tile returns to the bank
      setFlashWrong(cat)
      setTimeout(() => setFlashWrong(null), 800)
    }
  }

  const handleDrop = (e: React.DragEvent, cat: '-s' | '-es' | '-ies') => {
    e.preventDefault()
    setDragOverCat(null)
    const singular = e.dataTransfer.getData('text/plain')
    const item = draggedWord ?? items.find(n => n.singular === singular) ?? null
    if (item) tryPlace(item, cat)
    setDraggedWord(null)
  }

  const CATS: { id: '-s' | '-es' | '-ies'; label: string; color: string; flash: string }[] = [
    { id: '-s',   label: '–s',   color: 'border-orange-400 bg-orange-50',  flash: 'border-red-400 bg-red-50' },
    { id: '-es',  label: '–es',  color: 'border-amber-400 bg-amber-50',    flash: 'border-red-400 bg-red-50' },
    { id: '-ies', label: '–ies', color: 'border-yellow-400 bg-yellow-50',  flash: 'border-red-400 bg-red-50' },
  ]

  const isLastRound = roundIdx === totalRounds - 1

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="flex justify-between text-sm font-bold text-gray-400 mb-3">
        <span>סבב {roundIdx + 1} / {totalRounds}</span>
        <span className="text-orange-500">{usedSingulars.size} / {items.length} ✓</span>
      </div>

      <p className="text-center font-bold text-gray-500 text-sm mb-3" dir="rtl">גרור כל שם עצם לטבלה הנכונה לצורת הרבים</p>

      {/* Word bank — draggable tiles */}
      <div className="bg-white border-2 border-gray-200 rounded-2xl p-3 mb-5 min-h-[60px] flex flex-wrap gap-2 justify-center">
        {remaining.map(item => (
          <div
            key={item.singular}
            draggable
            onDragStart={e => { setDraggedWord(item); e.dataTransfer.setData('text/plain', item.singular); e.dataTransfer.effectAllowed = 'move' }}
            onDragEnd={() => { setDraggedWord(null); setDragOverCat(null) }}
            className={`px-4 py-2 rounded-xl font-display font-black text-base border-2 transition-all cursor-grab active:cursor-grabbing select-none ${
              draggedWord?.singular === item.singular
                ? 'bg-yellow-400 text-yellow-900 border-yellow-400 scale-105'
                : 'bg-white text-orange-700 border-orange-300 hover:bg-orange-50'
            }`}
          >
            {item.singular}
          </div>
        ))}
        {remaining.length === 0 && !allDone && (
          <span className="text-gray-400 font-bold text-sm self-center">All placed!</span>
        )}
      </div>

      {/* Category boxes — drop targets */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {CATS.map(cat => {
          const isFlash = flashWrong === cat.id
          const isOver = dragOverCat === cat.id
          return (
            <div
              key={cat.id}
              data-drop-target="true"
              onDragOver={e => { e.preventDefault(); setDragOverCat(cat.id) }}
              onDragLeave={() => setDragOverCat(prev => prev === cat.id ? null : prev)}
              onDrop={e => handleDrop(e, cat.id)}
              className={`rounded-2xl border-2 p-2 min-h-[120px] transition-all ${
                isFlash ? cat.flash : cat.color
              } ${isOver ? 'ring-2 ring-offset-1 ring-orange-400 scale-105' : ''}`}
            >
              <div className="font-display font-black text-center text-lg text-orange-700 mb-2">{cat.label}</div>
              <div className="flex flex-col gap-1">
                {placed[cat.id].map(item => (
                  <div key={item.singular} className="bg-white rounded-lg px-2 py-1 text-center font-bold text-orange-600 text-sm border border-orange-200">
                    {item.plural}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {allDone && (
        <div className="text-center bounce-in">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-display font-bold text-xl text-green-600 mb-3">All sorted correctly!</p>
          <div className="flex gap-3 justify-center">
            {!isLastRound ? (
              <button onClick={onNextRound} className="btn-kid bg-blue-500">סבב הבא →</button>
            ) : (
              <button onClick={onDone} className="btn-kid bg-green-500">✅ Done<br /><span className="text-xs">(סיום)</span></button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Ex1({ onDone }: { onDone: (rounds: number) => void }) {
  const [roundIdx, setRoundIdx] = useState(0)
  const [key, setKey] = useState(0)

  return (
    <div key={key}>
      <Ex1Round
        items={EX1_ROUNDS[roundIdx]}
        roundIdx={roundIdx}
        totalRounds={EX1_ROUNDS.length}
        onNextRound={() => { setRoundIdx(1); setKey(k => k + 1) }}
        onDone={() => onDone(roundIdx + 1)}
      />
    </div>
  )
}

// ── Ex 2: 3-choice plural ─────────────────────────────────────────────────────

const EX2_ROUNDS = [NOUN_EX2, NOUN_EX2_R2]

function Ex2Round({
  roundIdx,
  onNextRound,
  onDone,
}: {
  roundIdx: number
  onNextRound: () => void
  onDone: () => void
}) {
  const questions = EX2_ROUNDS[roundIdx]
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [solved, setSolved] = useState(false)
  const [finished, setFinished] = useState(false)

  const isLastRound = roundIdx === EX2_ROUNDS.length - 1

  // Shuffle options per question using a stable memo (explicit options are used as-is)
  const shuffledOptions = useMemo(() => {
    return questions.map(q => {
      if (q.options) return q.options
      const opts = [q.singular, q.wrong, q.correct]
      return opts.sort(() => (q.noun.length % 3) - 1)
    })
  }, [questions])

  const question = questions[currentIdx]
  const options = shuffledOptions[currentIdx]

  const choose = (val: string) => {
    if (solved) return
    if (val === question.correct) {
      // Insert the word into the sentence and keep it on screen for 1 second
      setSolved(true)
      setTimeout(() => {
        setSolved(false)
        if (currentIdx + 1 < questions.length) {
          setCurrentIdx(i => i + 1)
        } else {
          setFinished(true)
        }
      }, 1000)
    } else {
      setFlashWrong(val)
      setTimeout(() => setFlashWrong(null), 800)
    }
  }

  if (finished) {
    return (
      <div className="text-center py-14 px-4 bounce-in">
        <div className="text-4xl mb-2">🎉</div>
        <p className="font-display font-bold text-xl text-green-600 mb-3">סבב {roundIdx + 1} — כל הכבוד!</p>
        <div className="flex gap-3 justify-center">
          {!isLastRound ? (
            <button onClick={onNextRound} className="btn-kid bg-blue-500">סבב הבא →</button>
          ) : (
            <button onClick={onDone} className="btn-kid bg-green-500">✅ Done</button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="flex justify-between text-sm font-bold text-gray-400 mb-4">
        <span>סבב {roundIdx + 1} / {EX2_ROUNDS.length}</span>
        <span className="text-orange-500">{currentIdx} / {questions.length} ✓</span>
      </div>

      <p className="text-center font-bold text-gray-500 text-sm mb-4" dir="rtl">
        בחר את צורת הרבים הנכונה, המעבר לשאלה הבאה אוטומטי.
      </p>

      {/* Question card */}
      <div className={`bg-white border-2 rounded-2xl px-5 py-5 mb-5 text-center transition-colors ${solved ? 'border-green-300 bg-green-50' : 'border-orange-200'}`}>
        <p className="text-lg mb-1">
          <span className="font-black text-amber-800">{question.noun}</span>
        </p>
        {solved ? (
          <p className="text-xl font-bold text-gray-800">
            {question.sentence.split('___')[0]}
            <span className="text-green-600 font-black underline decoration-green-400 decoration-2">{question.correct}</span>
            {question.sentence.split('___')[1]}
          </p>
        ) : (
          <p className="text-xl font-bold text-gray-800">{question.sentence}</p>
        )}
      </div>

      {/* Options */}
      <div className="flex gap-3 justify-center flex-wrap">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => choose(opt)}
            disabled={solved}
            className={`px-5 py-3 rounded-2xl font-display font-black text-lg border-2 transition-all active:scale-95 ${
              solved && opt === question.correct
                ? 'bg-green-500 text-white border-green-500'
                : flashWrong === opt
                ? 'bg-red-500 text-white border-red-500 scale-95'
                : 'bg-white text-orange-700 border-orange-300 hover:bg-orange-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}

function Ex2({ onDone }: { onDone: (rounds: number) => void }) {
  const [roundIdx, setRoundIdx] = useState(0)
  const [key, setKey] = useState(0)

  return (
    <div key={key}>
      <Ex2Round
        roundIdx={roundIdx}
        onNextRound={() => { setRoundIdx(1); setKey(k => k + 1) }}
        onDone={() => onDone(roundIdx + 1)}
      />
    </div>
  )
}

// ── Ex 3: 2-choice singular/plural ───────────────────────────────────────────

const EX3_ROUNDS = [NOUN_EX3, NOUN_EX3_R2]

function Ex3Round({
  roundIdx,
  onNextRound,
  onDone,
}: {
  roundIdx: number
  onNextRound: () => void
  onDone: () => void
}) {
  const questions = EX3_ROUNDS[roundIdx]
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [answered, setAnswered] = useState<{ correct: string }[]>([])
  const [finished, setFinished] = useState(false)

  const isLastRound = roundIdx === EX3_ROUNDS.length - 1
  const question = questions[currentIdx]

  const choose = (form: 'singular' | 'plural') => {
    const val = form === 'singular' ? question.singular : question.plural
    if (form === question.correct) {
      setAnswered(prev => [...prev, { correct: val }])
      setTimeout(() => {
        if (currentIdx + 1 < questions.length) {
          setCurrentIdx(i => i + 1)
        } else {
          setFinished(true)
        }
      }, 600)
    } else {
      setFlashWrong(val)
      setTimeout(() => setFlashWrong(null), 800)
    }
  }

  if (finished) {
    return (
      <div className="text-center py-14 px-4 bounce-in">
        <div className="text-4xl mb-2">🎉</div>
        <p className="font-display font-bold text-xl text-green-600 mb-3">סבב {roundIdx + 1} — כל הכבוד!</p>
        <div className="flex gap-3 justify-center">
          {!isLastRound ? (
            <button onClick={onNextRound} className="btn-kid bg-blue-500">סבב הבא →</button>
          ) : (
            <button onClick={onDone} className="btn-kid bg-green-500">✅ Done</button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="flex justify-between text-sm font-bold text-gray-400 mb-4">
        <span>סבב {roundIdx + 1} / {EX3_ROUNDS.length}</span>
        <span className="text-orange-500">{currentIdx} / {questions.length} ✓</span>
      </div>

      <p className="text-center font-bold text-gray-500 text-sm mb-4" dir="rtl">
        שימו לב ! בתרגיל זה עליך לבחור בין צורת היחיד לצורת הרבים לפי המשפט המוצג.
      </p>

      {/* Question sentence */}
      <div className="bg-white border-2 border-orange-200 rounded-2xl px-5 py-5 mb-5 text-center">
        <p className="text-xl font-bold text-gray-800">
          {question.before}{' '}
          <span className="inline-block min-w-[5rem] border-b-4 border-orange-400 mx-1">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          {' '}{question.after}
        </p>
      </div>

      {/* Options */}
      <div className="flex gap-4 justify-center">
        {(['singular', 'plural'] as const).map(form => {
          const val = form === 'singular' ? question.singular : question.plural
          return (
            <button
              key={form}
              onClick={() => choose(form)}
              className={`px-6 py-3 rounded-2xl font-display font-black text-lg border-2 transition-all active:scale-95 min-w-[110px] ${
                flashWrong === val
                  ? 'bg-red-500 text-white border-red-500 scale-95'
                  : 'bg-white text-orange-700 border-orange-300 hover:bg-orange-50'
              }`}
            >
              {val}
            </button>
          )
        })}
      </div>

      {/* Progress */}
      {answered.length > 0 && (
        <div className="mt-5 flex flex-col gap-1.5">
          {answered.map((a, i) => (
            <div key={i} className="bg-green-50 border-2 border-green-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
              <span className="font-bold text-green-500 text-sm">{i + 1}.</span>
              <span className="font-bold text-green-700 text-sm">
                {questions[i].before} <span className="text-green-600 font-black">{a.correct}</span> {questions[i].after}
              </span>
              <span className="ml-auto text-green-500 font-bold">✓</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Ex3({ onDone }: { onDone: (rounds: number) => void }) {
  const [roundIdx, setRoundIdx] = useState(0)
  const [key, setKey] = useState(0)

  return (
    <div key={key}>
      <Ex3Round
        roundIdx={roundIdx}
        onNextRound={() => { setRoundIdx(1); setKey(k => k + 1) }}
        onDone={() => onDone(roundIdx + 1)}
      />
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function NounsPage() {
  const [tab, setTab] = useState<Tab>('learn')
  useExerciseTab(tab, setTab)

  const tabs: { id: Tab; label: string }[] = [
    { id: 'learn',     label: '📚 Learn' },
    { id: 'irregular', label: '⚠️ Irregular' },
    { id: 'ex1',       label: 'Ex 1' },
    { id: 'ex2',       label: 'Ex 2' },
    { id: 'ex3',       label: 'Ex 3' },
  ]

  const TAB = 'px-3 py-1.5 rounded-full font-bold text-xs transition-colors whitespace-nowrap'

  return (
    <div className="min-h-screen">
      <Header />

      <div className="bg-gradient-to-r from-orange-500 to-amber-600 px-4 py-4">
        <div className="max-w-xl mx-auto">
          <Link href="/step3/grammar" className="text-white/70 font-bold text-sm no-underline hover:text-white">← Grammar</Link>
          <h1 className="font-display text-2xl font-bold text-white mt-0.5">Nouns 🏷️</h1>
          <p className="text-white/70 font-bold text-xs" dir="rtl">שמות עצם — יחיד ורבים</p>
          <p className="text-white/70 font-bold text-xs mt-0.5">cats · boxes · babies</p>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 px-3 py-2 overflow-x-auto">
        <div className="flex gap-1.5 min-w-max mx-auto justify-center">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`${TAB} ${tab === t.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4">
        {tab === 'learn'     && <LearnTab />}
        {tab === 'irregular' && <IrregularTab />}
        {tab === 'ex1' && (
          <ExWrapper render={done => <Ex1 onDone={done} />} />
        )}
        {tab === 'ex2' && (
          <ExWrapper render={done => <Ex2 onDone={done} />} />
        )}
        {tab === 'ex3' && (
          <ExWrapper render={done => <Ex3 onDone={done} />} />
        )}
      </div>
    </div>
  )
}
