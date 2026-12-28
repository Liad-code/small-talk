'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { StarOnComplete } from '@/components/shared/StarOnComplete'
import { useExerciseTab } from '@/lib/exerciseTab'

type Tab = 'learn' | 'ex1' | 'ex2' | 'ex3' | 'ex4' | 'ex5' | 'ex6' | 'ex7'

// ── ExWrapper ─────────────────────────────────────────────────────────────────

function ExWrapper({ render }: { render: (onDone: (rounds?: number) => void) => React.ReactNode }) {
  const [finished, setFinished] = useState(false)
  const [key, setKey] = useState(0)
  // Rounds completed in this run — one star each (spec 8.11). Single-round
  // exercises call onDone() with no count (or a click event) → 1.
  const [rounds, setRounds] = useState(1)

  if (finished) {
    return (
      <div className="text-center py-14 px-4 bounce-in">
        <div className="text-6xl mb-4">🌟</div>
        <p className="font-display font-bold text-3xl text-green-600 mb-1">Amazing!</p>
        <p className="font-bold text-gray-500 mb-4" dir="rtl">סיימת את התרגול!</p>
        <div className="mb-4"><StarOnComplete step="step4" rounds={rounds} onAgain={() => { setFinished(false); setKey(k => k + 1) }} /></div>
      </div>
    )
  }

  return <div key={key}>{render(n => { setRounds(typeof n === 'number' ? n : 1); setFinished(true) })}</div>
}

// ── LEARN ──────────────────────────────────────────────────────────────────────

function LearnTab() {
  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16 flex flex-col gap-5">
      {/* Section 1: Positive sentences */}
      <div className="bg-teal-50 border-4 border-teal-300 rounded-3xl p-5">
        <h2 className="font-display font-black text-3xl text-teal-700 text-center mb-1">
          Present Simple
        </h2>
        <p className="font-display font-black text-xl text-teal-600 text-center mb-2" dir="rtl">
          הווה פשוט
        </p>
        <p className="font-bold text-teal-800 text-sm text-center mb-4" dir="rtl">
          משתמשים ב-Present Simple כדי לדבר על דברים שאנחנו עושים באופן קבוע
        </p>

        <div className="bg-white border-2 border-teal-200 rounded-2xl overflow-hidden mb-4">
          <div className="grid grid-cols-2 bg-teal-100">
            <div className="font-display font-black text-teal-700 text-center py-1.5 text-sm border-r border-teal-200">Subject</div>
            <div className="font-display font-black text-teal-700 text-center py-1.5 text-sm">Verb</div>
          </div>
          <div className="grid grid-cols-2 border-t border-teal-100">
            <div className="text-center py-2 font-bold text-gray-700 text-sm border-r border-teal-100">I / You / We / They</div>
            <div className="text-center py-2 font-black text-teal-600 text-sm">verb<br /><span className="text-xs font-bold text-gray-500">I read, you read, we read, they read</span></div>
          </div>
          <div className="grid grid-cols-2 border-t border-teal-100 bg-emerald-50">
            <div className="text-center py-2 font-bold text-gray-700 text-sm border-r border-teal-100">He / She / It</div>
            <div className="text-center py-2 font-black text-emerald-600 text-sm">verb + s<br /><span className="text-xs font-bold text-gray-500">he reads, she reads, it reads</span></div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="bg-teal-100 rounded-xl px-3 py-1.5 font-bold text-teal-700 text-base">I wash my face every morning.</div>
          <div className="bg-emerald-100 rounded-xl px-3 py-1.5 font-bold text-emerald-700 text-base">She drinks water every day.</div>
        </div>
      </div>

      {/* Section 2: Time expressions */}
      <div className="bg-emerald-50 border-4 border-emerald-300 rounded-3xl p-5">
        <h3 className="font-display font-black text-2xl text-emerald-700 text-center mb-2">
          Time Expressions ⏰
        </h3>
        <p className="font-bold text-emerald-800 text-sm text-center mb-4" dir="rtl">
          ביטויי זמן מראים שהפעולה קורית באופן קבוע
        </p>

        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {['every day', 'every week', 'every year', 'every morning', 'every night', 'every summer', 'on Sunday', 'on Tuesday', 'usually', 'always'].map(t => (
            <span key={t} className="bg-white border-2 border-emerald-200 rounded-full px-3 py-1 font-bold text-emerald-700 text-sm">{t}</span>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="bg-emerald-100 rounded-xl px-3 py-1.5 font-bold text-emerald-700 text-base">Every day, I eat lunch.</div>
          <div className="bg-emerald-100 rounded-xl px-3 py-1.5 font-bold text-emerald-700 text-base">She brushes her teeth every night.</div>
        </div>
      </div>

      {/* Section 3: Spelling rules */}
      <div className="bg-teal-50 border-4 border-teal-300 rounded-3xl p-5">
        <h3 className="font-display font-black text-2xl text-teal-700 text-center mb-2">
          Spelling Rules (he / she / it)
        </h3>
        <div className="flex flex-col gap-3">
          <div className="bg-white border-2 border-teal-200 rounded-2xl p-3">
            <div className="font-display font-black text-teal-700 text-base mb-1">+ s</div>
            <p className="font-bold text-gray-600 text-sm" dir="rtl">לרוב הפעלים מוסיפים s</p>
            <p className="font-bold text-teal-600 text-base mt-1">eat → eats</p>
          </div>
          <div className="bg-white border-2 border-emerald-200 rounded-2xl p-3">
            <div className="font-display font-black text-emerald-700 text-base mb-1">+ es</div>
            <p className="font-bold text-gray-600 text-sm" dir="rtl">לפועל שמסתיים ב- ss, sh, ch, x, o נוסיף es</p>
            <p className="font-bold text-emerald-600 text-base mt-1">go → goes, watch → watches</p>
          </div>
          <div className="bg-white border-2 border-teal-200 rounded-2xl p-3">
            <div className="font-display font-black text-teal-700 text-base mb-1">y → ies</div>
            <p className="font-bold text-gray-600 text-sm" dir="rtl">לפועל שמסתיים ב- y ולפניה עיצור (אות רגילה) — מורידים את ה-y ומוסיפים ies</p>
            <p className="font-bold text-teal-600 text-base mt-1">cry → cries, fly → flies</p>
          </div>
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3">
            <div className="font-display font-black text-amber-700 text-base mb-1">irregular ⚠️</div>
            <p className="font-bold text-gray-600 text-sm" dir="rtl">יוצאי דופן: to be → am, is, are ; to have → has, have</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── EX 1 & EX 5: choose the correct form ───────────────────────────────────────

interface ChoiceQ {
  before: string // text before blank (includes subject)
  after: string  // text after blank (includes time expression + punctuation)
  base: string   // base form
  third: string  // he/she/it form
  answer: 'base' | 'third'
}

// Order is shuffled so the correct form never follows a predictable pattern
// (and the same answer never appears more than twice in a row).
const EX1_QUESTIONS: ChoiceQ[] = [
  { before: 'Gil',        after: 'football every week.',       base: 'play',  third: 'plays',  answer: 'third' },
  { before: 'I',          after: 'with my dog every day.',     base: 'walk',  third: 'walks',  answer: 'base'  },
  { before: 'We',         after: 'milk every morning.',        base: 'drink', third: 'drinks', answer: 'base'  },
  { before: 'She',        after: 'a letter every week.',       base: 'write', third: 'writes', answer: 'third' },
  { before: 'My brother', after: 'his room every Sunday.',     base: 'clean', third: 'cleans', answer: 'third' },
  { before: 'They',       after: 'English every day.',         base: 'learn', third: 'learns', answer: 'base'  },
  { before: 'You',        after: 'breakfast every morning.',   base: 'eat',   third: 'eats',   answer: 'base'  },
  { before: 'The boy',    after: 'his bike every day.',        base: 'ride',  third: 'rides',  answer: 'third' },
  { before: 'I',          after: 'eight hours every night.',   base: 'sleep', third: 'sleeps', answer: 'base'  },
  { before: 'Dana',       after: 'her friend every week.',     base: 'meet',  third: 'meets',  answer: 'third' },
  { before: 'He',         after: 'a book every night.',        base: 'read',  third: 'reads',  answer: 'third', }, // read needs only +s
  { before: 'My parents', after: 'tea every morning.',         base: 'drink', third: 'drinks', answer: 'base'  },
  { before: 'We',         after: 'to school every day.',       base: 'walk',  third: 'walks',  answer: 'base'  },
  { before: 'The girl',   after: 'her teeth every morning.',   base: 'clean', third: 'cleans', answer: 'third' },
  { before: 'You',        after: 'football every Tuesday.',    base: 'play',  third: 'plays',  answer: 'base'  },
]

// Order is shuffled so the correct form never follows a predictable pattern
// (and the same answer never appears more than twice in a row).
const EX5_QUESTIONS: ChoiceQ[] = [
  { before: 'I',          after: 'a book every night.',         base: 'read',  third: 'reads',   answer: 'base'  },
  { before: 'She',        after: 'her hair every morning.',     base: 'brush', third: 'brushes', answer: 'third' },
  { before: 'The baby',   after: 'every night.',                base: 'cry',   third: 'cries',   answer: 'third' },
  { before: 'We',         after: 'our grandma every week.',     base: 'visit', third: 'visits',  answer: 'base'  },
  { before: 'They',       after: 'TV every night.',             base: 'watch', third: 'watches', answer: 'base'  },
  { before: 'He',         after: 'English every day.',          base: 'study', third: 'studies', answer: 'third' },
  { before: 'You',        after: 'your friends every day.',     base: 'see',   third: 'sees',    answer: 'base'  },
  { before: 'My sister',  after: 'a letter every week.',        base: 'write', third: 'writes',  answer: 'third' },
  { before: 'Gil',        after: 'a cake every Sunday.',        base: 'bake',  third: 'bakes',   answer: 'third' },
  { before: 'I',          after: 'to school every morning.',    base: 'go',    third: 'goes',    answer: 'base'  },
  { before: 'We',         after: 'our room every Sunday.',      base: 'clean', third: 'cleans', answer: 'base'  },
  { before: 'The bird',   after: 'every summer.',               base: 'fly',   third: 'flies',   answer: 'third' },
  { before: 'She',        after: 'a movie every week.',         base: 'watch', third: 'watches', answer: 'third' },
  { before: 'They',       after: 'their teeth every morning.',  base: 'brush', third: 'brushes', answer: 'base'  },
  { before: 'Dana',       after: 'her homework every day.',     base: 'do',    third: 'does',    answer: 'third' },
  { before: 'You',        after: 'a story every night.',        base: 'read',  third: 'reads',   answer: 'base'  },
  { before: 'My friends', after: 'their bikes every week.',     base: 'ride',  third: 'rides',   answer: 'base'  },
  { before: 'He',         after: 'to the park every day.',      base: 'go',    third: 'goes',    answer: 'third' },
  { before: 'The boy',    after: 'when he is sad.',             base: 'cry',   third: 'cries',   answer: 'third' },
  { before: 'I',          after: 'my grandma every Saturday.',  base: 'visit', third: 'visits',  answer: 'base'  },
]

function ChoiceExercise({ questions, onDone }: { questions: ChoiceQ[]; onDone: () => void }) {
  const [answers, setAnswers] = useState<Record<number, boolean>>({})
  const [wrong, setWrong] = useState<Record<number, 'base' | 'third'>>({})
  const [order] = useState<boolean[]>(() => questions.map(() => Math.random() < 0.5))

  const total = questions.length
  const done = Object.keys(answers).length
  const allDone = done === total

  const choose = (idx: number, val: 'base' | 'third') => {
    if (answers[idx]) return
    if (val === questions[idx].answer) {
      setAnswers(prev => ({ ...prev, [idx]: true }))
    } else {
      setWrong(prev => ({ ...prev, [idx]: val }))
      setTimeout(() => setWrong(prev => {
        const next = { ...prev }
        delete next[idx]
        return next
      }), 700)
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="mb-4">
        <h2 className="font-display font-black text-xl text-teal-700 text-center mb-1">
          Choose the correct form
        </h2>
        <p className="font-bold text-sm text-teal-600 text-center" dir="rtl">
          לחצו על צורת הפועל הנכונה לפי הנושא
        </p>
      </div>

      <div className="flex justify-end text-sm font-bold text-teal-500 mb-3">
        <span>{done} / {total} ✓</span>
      </div>

      <div className="flex flex-col gap-2.5">
        {questions.map((q, idx) => {
          const isAnswered = answers[idx]
          const correctWord = q.answer === 'base' ? q.base : q.third
          const opts: ('base' | 'third')[] = order[idx] ? ['base', 'third'] : ['third', 'base']
          return (
            <div
              key={idx}
              className="bg-white border-2 border-teal-200 rounded-2xl px-4 py-3 shadow-sm flex items-center gap-2 flex-wrap"
            >
              <span className="text-gray-400 font-black text-sm">{idx + 1}.</span>
              <span className="text-base font-bold text-gray-700">
                {q.before + ' '}
                {isAnswered ? (
                  <span className="font-black text-teal-600 bg-teal-100 rounded px-1">{correctWord}</span>
                ) : (
                  <span className="text-teal-300 font-black">___</span>
                )}
                {' ' + q.after}
              </span>
              {!isAnswered && (
                <div className="flex gap-1.5 ml-auto">
                  {opts.map(optKey => {
                    const optWord = optKey === 'base' ? q.base : q.third
                    return (
                      <button
                        key={optKey}
                        onClick={() => choose(idx, optKey)}
                        className={`px-3 py-1 rounded-lg font-display font-bold text-sm border-2 transition-colors active:scale-95 ${
                          wrong[idx] === optKey
                            ? 'bg-red-500 text-white border-red-500'
                            : 'bg-teal-50 text-teal-700 border-teal-300 hover:bg-teal-100'
                        }`}
                      >
                        {optWord}
                      </button>
                    )
                  })}
                </div>
              )}
              {isAnswered && <span className="ml-auto text-green-500 font-bold text-lg">✓</span>}
            </div>
          )
        })}
      </div>

      {allDone && (
        <div className="text-center bounce-in mt-6">
          <div className="text-5xl mb-2">🎉</div>
          <p className="font-display font-bold text-2xl text-green-600 mb-1">{total}/{total} correct!</p>
          <p className="font-bold text-gray-500 mb-4" dir="rtl">כל הכבוד! סיימת את כל המשפטים!</p>
          <button onClick={onDone} className="btn-kid bg-emerald-500">✅ Done</button>
        </div>
      )}
    </div>
  )
}

// ── EX 2 & EX 6: 3-part builder (Subject | Verb | Time) ─────────────────────────

interface BuilderSubject {
  text: string
  third: boolean // true => needs +s/es/ies form (3rd person singular)
}

interface BuilderVerb {
  base: string
  third: string
}

interface BuilderConfig {
  subjects: BuilderSubject[]
  verbs: BuilderVerb[]
  times: string[]
  goal: number
}

const EX2_CONFIG: BuilderConfig = {
  subjects: [
    { text: 'She',        third: true  },
    { text: 'You',        third: false },
    { text: 'The boy',    third: true  },
    { text: 'My parents', third: false },
    { text: 'I',          third: false },
    { text: 'He',         third: true  },
  ],
  verbs: [
    { base: 'write', third: 'writes' },
    { base: 'drink', third: 'drinks' },
    { base: 'learn', third: 'learns' },
  ],
  times: ['every day', 'every week'],
  goal: 6,
}

const EX2_CONFIG_R2: BuilderConfig = {
  subjects: [
    { text: 'She',        third: true  },
    { text: 'You',        third: false },
    { text: 'The girl',   third: true  },
    { text: 'My friends', third: false },
    { text: 'I',          third: false },
    { text: 'He',         third: true  },
  ],
  verbs: [
    { base: 'read',  third: 'reads'  },
    { base: 'clean', third: 'cleans' },
    { base: 'sleep', third: 'sleeps' },
  ],
  times: ['every day', 'every week'],
  goal: 6,
}

const EX6_CONFIG: BuilderConfig = {
  subjects: [
    { text: 'She',        third: true  },
    { text: 'You',        third: false },
    { text: 'The girl',   third: true  },
    { text: 'My friends', third: false },
    { text: 'I',          third: false },
    { text: 'He',         third: true  },
  ],
  verbs: [
    { base: 'study English', third: 'studies English' },
    { base: 'watch T.V',     third: 'watches T.V'      },
    { base: 'go to school',  third: 'goes to school'   },
    { base: 'cry',           third: 'cries'            },
  ],
  times: ['every day', 'every week'],
  goal: 6,
}

function BuilderExercise({ config, onDone }: { config: BuilderConfig; onDone: () => void }) {
  const [selSubject, setSelSubject] = useState<BuilderSubject | null>(null)
  const [selVerb, setSelVerb] = useState<{ verb: BuilderVerb; form: 'base' | 'third' } | null>(null)
  const [selTime, setSelTime] = useState<string | null>(null)
  const [sentences, setSentences] = useState<string[]>([])
  const [error, setError] = useState('')

  const allDone = sentences.length >= config.goal

  const handleAdd = () => {
    if (!selSubject || !selVerb || !selTime) return
    const subjectNeedsThird = selSubject.third
    const chosenIsThird = selVerb.form === 'third'
    if (subjectNeedsThird !== chosenIsThird) {
      setError('❌ The verb does not agree with the subject! Try again.')
      return
    }
    const verbWord = selVerb.form === 'third' ? selVerb.verb.third : selVerb.verb.base
    const sentence = `${selSubject.text} ${verbWord} ${selTime}.`
    const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1)
    if (sentences.includes(capitalized)) {
      setError('כבר יצרתם את המשפט הזה! נסו משפט חדש 😈')
      return
    }
    setSentences(prev => [...prev, capitalized])
    setSelSubject(null)
    setSelVerb(null)
    setSelTime(null)
    setError('')
  }

  const previewVerb = selVerb ? (selVerb.form === 'third' ? selVerb.verb.third : selVerb.verb.base) : null

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="flex justify-between text-sm font-bold text-gray-400 mb-4">
        <span>Builder</span>
        <span className="text-teal-500">{sentences.length} / {config.goal} ✓</span>
      </div>

      <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 mb-3 text-sm font-bold text-teal-700" dir="rtl">
        <p>1. יש ליצור {config.goal} משפטים על מנת לסיים.</p>
        <p>2. לחץ על מילה אחת מכל עמודה כדי לבנות משפט.</p>
        <p>3. בחר את צורת הפועל שמתאימה לנושא, ואז לחץ Add.</p>
        <p>4. אם הצורה לא נכונה — יופיע X אדום. תקן ולחץ שוב Add.</p>
      </div>

      {!allDone && (
        <div className="grid grid-cols-3 gap-2 mb-4">
          {/* Subject column */}
          <div className="flex flex-col gap-1.5">
            <div className="bg-teal-500 rounded-t-xl py-1 text-center">
              <span className="font-display font-black text-white text-sm">Subject</span>
            </div>
            <div className="bg-teal-50 border-2 border-teal-200 rounded-b-xl p-1.5 flex flex-col gap-1">
              {config.subjects.map(s => (
                <button
                  key={s.text}
                  onClick={() => setSelSubject(s)}
                  className={`text-sm font-bold rounded-lg px-2 py-1 text-center transition-colors ${
                    selSubject?.text === s.text
                      ? 'bg-teal-500 text-white'
                      : 'bg-white text-teal-700 border border-teal-200 hover:bg-teal-100'
                  }`}
                >
                  {s.text}
                </button>
              ))}
            </div>
          </div>

          {/* Verb column */}
          <div className="flex flex-col gap-1.5">
            <div className="bg-emerald-600 rounded-t-xl py-1 text-center">
              <span className="font-display font-black text-white text-sm">Verb</span>
            </div>
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-b-xl p-1.5 flex flex-col gap-1">
              {config.verbs.map(v => (
                <div key={v.base} className="flex gap-1">
                  {(['base', 'third'] as const).map(form => {
                    const word = form === 'third' ? v.third : v.base
                    const isSel = selVerb?.verb.base === v.base && selVerb?.form === form
                    return (
                      <button
                        key={form}
                        onClick={() => setSelVerb({ verb: v, form })}
                        className={`flex-1 text-xs font-display font-bold rounded-lg px-1 py-1 text-center transition-colors border-2 ${
                          isSel
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                        }`}
                      >
                        {word}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Time column */}
          <div className="flex flex-col gap-1.5">
            <div className="bg-amber-500 rounded-t-xl py-1 text-center">
              <span className="font-display font-black text-white text-sm">Time</span>
            </div>
            <div className="bg-amber-50 border-2 border-amber-200 rounded-b-xl p-1.5 flex flex-col gap-1">
              {config.times.map(t => (
                <button
                  key={t}
                  onClick={() => setSelTime(t)}
                  className={`text-xs font-bold rounded-lg px-2 py-1 text-center transition-colors ${
                    selTime === t
                      ? 'bg-amber-500 text-white'
                      : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selSubject && selVerb && selTime && !allDone && (
        <div className="bg-teal-50 border-2 border-teal-200 rounded-xl px-4 py-3 mb-3 flex items-center gap-3">
          <span className="font-bold text-teal-700 text-base flex-1">
            {selSubject.text} {previewVerb} {selTime}.
          </span>
          <button onClick={handleAdd} className="btn-kid bg-teal-500 !py-1 !px-3 text-sm">➕ Add</button>
        </div>
      )}

      {error && <p className="text-center text-red-500 font-bold text-sm mb-3">{error}</p>}

      {sentences.length > 0 && (
        <div className="flex flex-col gap-1.5 mb-4">
          {sentences.map((s, i) => (
            <div key={i} className="bg-teal-100 border-2 border-teal-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
              <span className="font-bold text-teal-500 text-sm">{i + 1}.</span>
              <span className="font-bold text-teal-800 text-base">{s}</span>
              <span className="ml-auto text-green-500 font-bold">✓</span>
            </div>
          ))}
        </div>
      )}

      {allDone && (
        <div className="text-center bounce-in">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-display font-bold text-xl text-green-600 mb-3">Great sentences!</p>
          <button onClick={onDone} className="btn-kid bg-emerald-500">✅ Done</button>
        </div>
      )}
    </div>
  )
}

// ── 2-round builder flow (Ex 2) ─────────────────────────────────────────────────

function TwoRoundBuilder({ configs, onDone }: { configs: BuilderConfig[]; onDone: (rounds: number) => void }) {
  const [round, setRound] = useState(0)
  const [betweenRounds, setBetweenRounds] = useState(false)

  if (betweenRounds) {
    return (
      <div className="text-center py-14 px-4 bounce-in">
        <div className="text-5xl mb-3">👏</div>
        <p className="font-display font-bold text-2xl text-green-600 mb-1">Round {round + 1} done!</p>
        <p className="font-bold text-gray-500 mb-6" dir="rtl">סבב {round + 1} הושלם — ממשיכים לסבב הבא</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setRound(r => r + 1); setBetweenRounds(false) }}
            className="btn-kid bg-teal-500"
          >
            סבב הבא →
          </button>
        </div>
      </div>
    )
  }

  const isLast = round === configs.length - 1

  return (
    <div>
      <div className="max-w-xl mx-auto px-4 pt-4 -mb-2">
        <span className="inline-block bg-teal-100 text-teal-700 font-display font-black text-sm rounded-full px-3 py-1">
          Round {round + 1} / {configs.length}
        </span>
      </div>
      <BuilderExercise
        key={round}
        config={configs[round]}
        onDone={() => { if (isLast) onDone(round + 1); else setBetweenRounds(true) }}
      />
    </div>
  )
}

// ── EX 3 & EX 7: reading-passage fill ──────────────────────────────────────────

interface PassageSegment {
  type: 'text' | 'blank'
  text?: string
  blankIndex?: number
}

interface PassageBlank {
  index: number
  answer: string
}

interface PassageConfig {
  segments: PassageSegment[]
  blanks: PassageBlank[]
  bank: string[]
}

// EX3: Dan's day passage
const EX3_CONFIG: PassageConfig = {
  segments: [
    { type: 'text', text: 'My name is Dan. Every morning I ' },
    { type: 'blank', blankIndex: 0 },
    { type: 'text', text: ' and ' },
    { type: 'blank', blankIndex: 1 },
    { type: 'text', text: ' breakfast. My mom ' },
    { type: 'blank', blankIndex: 2 },
    { type: 'text', text: ' breakfast with us and my little brother ' },
    { type: 'blank', blankIndex: 3 },
    { type: 'text', text: ' juice. After school my friends and I ' },
    { type: 'blank', blankIndex: 4 },
    { type: 'text', text: ' football. My sister also plays with her friends. We all ' },
    { type: 'blank', blankIndex: 5 },
    { type: 'text', text: ' dinner together at night.' },
  ],
  blanks: [
    { index: 0, answer: 'wake up' }, // I wake up
    { index: 1, answer: 'eat' },     // I eat breakfast
    { index: 2, answer: 'eats' },    // My mom eats
    { index: 3, answer: 'drinks' },  // my little brother drinks
    { index: 4, answer: 'play' },    // my friends and I play
    { index: 5, answer: 'eat' },     // we all eat
  ],
  // Shuffled — the bank must not mirror the order of the blanks.
  bank: ['eats', 'play', 'wake up', 'eat', 'drinks', 'eat'],
}

// EX7: spelling rules (go/goes, give/gives, play/plays, study/studies)
const EX7_CONFIG: PassageConfig = {
  segments: [
    { type: 'text', text: 'Maya is a busy girl. Every day, she ' },
    { type: 'blank', blankIndex: 0 },
    { type: 'text', text: ' to school by bus. Her teacher ' },
    { type: 'blank', blankIndex: 1 },
    { type: 'text', text: ' her homework. On Monday, Maya and her friends ' },
    { type: 'blank', blankIndex: 2 },
    { type: 'text', text: ' in the garden. Every Tuesday and Wednesday she ' },
    { type: 'blank', blankIndex: 4 },
    { type: 'text', text: ' tennis. On Thursday Maya and her friends ' },
    { type: 'blank', blankIndex: 5 },
    { type: 'text', text: ' ice cream. At home, she ' },
    { type: 'blank', blankIndex: 3 },
    { type: 'text', text: ' English every night.' },
  ],
  blanks: [
    { index: 0, answer: 'goes' },     // she goes
    { index: 1, answer: 'gives' },    // Her teacher gives her homework
    { index: 2, answer: 'play' },     // Maya and her friends play
    { index: 4, answer: 'plays' },    // she plays tennis
    { index: 5, answer: 'eat' },      // her friends eat ice cream
    { index: 3, answer: 'studies' },  // she studies
  ],
  bank: ['go', 'goes', 'give', 'gives', 'play', 'plays', 'study', 'studies', 'eat'],
}

function PassageExercise({ config, onDone }: { config: PassageConfig; onDone: () => void }) {
  const [filled, setFilled] = useState<Record<number, string>>({})
  const [draggedWord, setDraggedWord] = useState<string | null>(null)
  const [dragOverBlank, setDragOverBlank] = useState<number | null>(null)
  const [flashWrong, setFlashWrong] = useState<number | null>(null)
  const allFilled = config.blanks.every(b => filled[b.index] !== undefined)

  const tryPlace = (blankIdx: number, word: string) => {
    if (filled[blankIdx]) return
    const blank = config.blanks.find(b => b.index === blankIdx)
    if (!blank) return
    if (word.toLowerCase() === blank.answer.toLowerCase()) {
      setFilled(prev => ({ ...prev, [blankIdx]: blank.answer }))
    } else {
      setFlashWrong(blankIdx)
      setTimeout(() => setFlashWrong(null), 800)
    }
  }

  const handleDrop = (e: React.DragEvent, blankIdx: number) => {
    e.preventDefault()
    setDragOverBlank(null)
    const word = e.dataTransfer.getData('text/plain') || draggedWord
    if (word) tryPlace(blankIdx, word)
    setDraggedWord(null)
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="flex justify-between text-sm font-bold text-gray-400 mb-4">
        <span>Reading Passage</span>
        <span className="text-teal-500">{Object.keys(filled).length} / {config.blanks.length} ✓</span>
      </div>

      <p className="text-center font-bold text-gray-500 text-sm mb-3" dir="rtl">
        גרור מילה מהבנק אל המקום הריק המתאים
      </p>

      {/* Word bank */}
      <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 mb-4">
        <div className="flex flex-wrap gap-2 justify-center">
          {config.bank.map((word, bi) => (
            <div
              key={`${word}-${bi}`}
              draggable
              onDragStart={e => { setDraggedWord(word); e.dataTransfer.setData('text/plain', word); e.dataTransfer.effectAllowed = 'move' }}
              onDragEnd={() => { setDraggedWord(null); setDragOverBlank(null) }}
              className={`px-3 py-1.5 rounded-xl font-display font-black text-sm border-2 transition-all cursor-grab active:cursor-grabbing select-none ${
                draggedWord === word
                  ? 'bg-yellow-400 text-yellow-900 border-yellow-400 scale-105'
                  : 'bg-white text-teal-700 border-teal-300 hover:bg-teal-100'
              }`}
            >
              {word}
            </div>
          ))}
        </div>
      </div>

      {/* Passage */}
      <div className="bg-white border-2 border-teal-200 rounded-2xl p-4 text-base font-bold text-gray-700 leading-relaxed">
        {config.segments.map((seg, i) => {
          if (seg.type === 'text') {
            return <span key={i}>{seg.text}</span>
          }
          const blankIdx = seg.blankIndex!
          const val = filled[blankIdx]
          const isFlash = flashWrong === blankIdx
          const isOver = dragOverBlank === blankIdx
          return (
            <span
              key={i}
              data-drop-target="true"
              onDragOver={e => { if (!val) { e.preventDefault(); setDragOverBlank(blankIdx) } }}
              onDragLeave={() => setDragOverBlank(prev => prev === blankIdx ? null : prev)}
              onDrop={e => handleDrop(e, blankIdx)}
              className={`inline-block min-w-[3.5rem] px-2 py-0.5 mx-0.5 rounded-lg font-black text-base border-2 text-center transition-all ${
                val
                  ? 'bg-green-100 border-green-300 text-green-700'
                  : isFlash
                  ? 'bg-red-200 border-red-400 text-red-700 scale-95'
                  : isOver
                  ? 'bg-teal-100 border-teal-500 text-teal-500 scale-105'
                  : 'bg-teal-50 border-teal-300 text-teal-400'
              }`}
            >
              {val || `(${blankIdx + 1})`}
            </span>
          )
        })}
      </div>

      {allFilled && (
        <div className="text-center mt-6 bounce-in">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-display font-bold text-xl text-green-600 mb-3">Excellent reading!</p>
          <button onClick={onDone} className="btn-kid bg-emerald-500">✅ Done</button>
        </div>
      )}
    </div>
  )
}

// ── EX 4: SORT by spelling rule ────────────────────────────────────────────────

interface SortVerb {
  base: string
  third: string
  category: '-s' | '-es' | '-ies'
}

const EX4_ITEMS: SortVerb[] = [
  { base: 'sing',   third: 'sings',    category: '-s'   },
  { base: 'go',     third: 'goes',     category: '-es'  },
  { base: 'try',    third: 'tries',    category: '-ies' },
  { base: 'brush',  third: 'brushes',  category: '-es'  },
  { base: 'ride',   third: 'rides',    category: '-s'   },
  { base: 'wash',   third: 'washes',   category: '-es'  },
  { base: 'cry',    third: 'cries',    category: '-ies' },
  { base: 'eat',    third: 'eats',     category: '-s'   },
  { base: 'study',  third: 'studies',  category: '-ies' },
  { base: 'listen', third: 'listens',  category: '-s'   },
  { base: 'watch',  third: 'watches',  category: '-es'  },
  { base: 'fly',    third: 'flies',    category: '-ies' },
]

const EX4_ITEMS_R2: SortVerb[] = [
  { base: 'jump',  third: 'jumps',   category: '-s'   },
  { base: 'help',  third: 'helps',   category: '-s'   },
  { base: 'sing',  third: 'sings',   category: '-s'   },
  { base: 'push',  third: 'pushes',  category: '-es'  },
  { base: 'fix',   third: 'fixes',   category: '-es'  },
  { base: 'kiss',  third: 'kisses',  category: '-es'  },
  { base: 'carry', third: 'carries', category: '-ies' },
  { base: 'hurry', third: 'hurries', category: '-ies' },
  { base: 'copy',  third: 'copies',  category: '-ies' },
]

function SortExercise({ items, onDone }: { items: SortVerb[]; onDone: () => void }) {
  const [selectedWord, setSelectedWord] = useState<SortVerb | null>(null)
  const [placed, setPlaced] = useState<Record<string, SortVerb[]>>({ '-s': [], '-es': [], '-ies': [] })
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [usedBases, setUsedBases] = useState<Set<string>>(new Set())

  const remaining = items.filter(v => !usedBases.has(v.base))
  const allDone = usedBases.size === items.length

  const handleWordClick = (item: SortVerb) => {
    if (usedBases.has(item.base)) return
    setSelectedWord(prev => prev?.base === item.base ? null : item)
  }

  const handleCategoryClick = (cat: '-s' | '-es' | '-ies') => {
    if (!selectedWord) return
    if (selectedWord.category === cat) {
      setPlaced(prev => ({ ...prev, [cat]: [...prev[cat], selectedWord] }))
      setUsedBases(prev => { const s = new Set(prev); s.add(selectedWord.base); return s })
      setSelectedWord(null)
    } else {
      setFlashWrong(cat)
      setTimeout(() => { setFlashWrong(null); setSelectedWord(null) }, 800)
    }
  }

  const CATS: { id: '-s' | '-es' | '-ies'; label: string; color: string }[] = [
    { id: '-s',   label: '–s',   color: 'border-teal-400 bg-teal-50'        },
    { id: '-es',  label: '–es',  color: 'border-emerald-400 bg-emerald-50'  },
    { id: '-ies', label: '–ies', color: 'border-green-400 bg-green-50'      },
  ]

  return (
    <div className="max-w-xl mx-auto px-4 py-6 pb-16">
      <div className="flex justify-between text-sm font-bold text-gray-400 mb-3">
        <span>Sort by spelling</span>
        <span className="text-teal-500">{usedBases.size} / {items.length} ✓</span>
      </div>

      <p className="text-center font-display font-black text-teal-700 text-base mb-1" dir="rtl">תרגול איות הפועל ל- he, she, it</p>
      <p className="text-center font-bold text-gray-500 text-sm mb-1" dir="rtl">לחץ על פועל ואז על הקטגוריה הנכונה</p>
      {selectedWord ? (
        <p className="text-center font-bold text-teal-500 text-sm mb-3">
          Selected: <span className="font-black">{selectedWord.base}</span> — now click a category
        </p>
      ) : <div className="mb-3" />}

      {/* Word bank */}
      <div className="bg-white border-2 border-gray-200 rounded-2xl p-3 mb-5 min-h-[60px] flex flex-wrap gap-2 justify-center">
        {remaining.map(item => (
          <button
            key={item.base}
            onClick={() => handleWordClick(item)}
            className={`px-4 py-2 rounded-xl font-display font-black text-base border-2 transition-all ${
              selectedWord?.base === item.base
                ? 'bg-teal-500 text-white border-teal-500 scale-105'
                : 'bg-white text-teal-700 border-teal-300 hover:bg-teal-50 active:scale-95'
            }`}
          >
            {item.base}
          </button>
        ))}
        {remaining.length === 0 && !allDone && (
          <span className="text-gray-400 font-bold text-sm self-center">All placed!</span>
        )}
      </div>

      {/* Category boxes */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {CATS.map(cat => {
          const isFlash = flashWrong === cat.id
          return (
            <div
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className={`rounded-2xl border-2 p-2 min-h-[120px] cursor-pointer transition-all ${
                isFlash ? 'border-red-400 bg-red-50' : cat.color
              } ${selectedWord ? 'ring-2 ring-offset-1 ring-teal-300 hover:scale-105' : ''}`}
            >
              <div className="font-display font-black text-center text-lg text-teal-700 mb-2">{cat.label}</div>
              <div className="flex flex-col gap-1">
                {placed[cat.id].map(item => (
                  <div key={item.base} className="bg-white rounded-lg px-2 py-1 text-center font-bold text-teal-600 text-sm border border-teal-200">
                    {item.third}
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
          <button onClick={onDone} className="btn-kid bg-emerald-500">✅ Done</button>
        </div>
      )}
    </div>
  )
}

// ── 2-round sort flow (Ex 4) ────────────────────────────────────────────────────

function TwoRoundSort({ rounds, onDone }: { rounds: SortVerb[][]; onDone: (rounds: number) => void }) {
  const [round, setRound] = useState(0)
  const [betweenRounds, setBetweenRounds] = useState(false)

  if (betweenRounds) {
    return (
      <div className="text-center py-14 px-4 bounce-in">
        <div className="text-5xl mb-3">👏</div>
        <p className="font-display font-bold text-2xl text-green-600 mb-1">Round {round + 1} done!</p>
        <p className="font-bold text-gray-500 mb-6" dir="rtl">סבב {round + 1} הושלם — ממשיכים לסבב הבא</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setRound(r => r + 1); setBetweenRounds(false) }}
            className="btn-kid bg-teal-500"
          >
            סבב הבא →
          </button>
        </div>
      </div>
    )
  }

  const isLast = round === rounds.length - 1

  return (
    <div>
      <div className="max-w-xl mx-auto px-4 pt-4 -mb-2">
        <span className="inline-block bg-teal-100 text-teal-700 font-display font-black text-sm rounded-full px-3 py-1">
          Round {round + 1} / {rounds.length}
        </span>
      </div>
      <SortExercise
        key={round}
        items={rounds[round]}
        onDone={() => { if (isLast) onDone(round + 1); else setBetweenRounds(true) }}
      />
    </div>
  )
}

// ── Page ────────────────────────────────────────────────────────────────────────

export default function PresentSimplePositivePage() {
  const [tab, setTab] = useState<Tab>('learn')
  useExerciseTab(tab, setTab)

  const tabs: { id: Tab; label: string }[] = [
    { id: 'learn', label: '📚 Learn' },
    { id: 'ex1',   label: 'Ex 1' },
    { id: 'ex2',   label: 'Ex 2' },
    { id: 'ex3',   label: 'Ex 3' },
    { id: 'ex4',   label: 'Ex 4' },
    { id: 'ex5',   label: 'Ex 5' },
    { id: 'ex6',   label: 'Ex 6' },
    { id: 'ex7',   label: 'Ex 7' },
  ]

  const TAB = 'px-3 py-1.5 rounded-full font-bold text-xs transition-colors whitespace-nowrap'

  return (
    <div className="min-h-screen">
      <Header />

      <div className="bg-gradient-to-r from-teal-500 to-emerald-600 px-4 py-4">
        <div className="max-w-xl mx-auto">
          <Link href="/step4/grammar/present-simple" className="text-white/70 font-bold text-sm no-underline hover:text-white">
            ← Present Simple
          </Link>
          <h1 className="font-display text-2xl font-bold text-white mt-0.5">Positive ✅</h1>
          <p className="text-white/70 font-bold text-xs" dir="rtl">הווה פשוט — צורת החיוב</p>
          <p className="text-white/70 font-bold text-xs mt-0.5">I eat · He eats</p>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 px-3 py-2 overflow-x-auto">
        <div className="flex gap-1.5 min-w-max mx-auto justify-center">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`${TAB} ${tab === t.id ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4">
        {tab === 'learn' && <LearnTab />}
        {tab === 'ex1' && <ExWrapper render={done => <ChoiceExercise questions={EX1_QUESTIONS} onDone={done} />} />}
        {tab === 'ex2' && <ExWrapper render={done => <TwoRoundBuilder configs={[EX2_CONFIG, EX2_CONFIG_R2]} onDone={done} />} />}
        {tab === 'ex3' && <ExWrapper render={done => <PassageExercise config={EX3_CONFIG} onDone={done} />} />}
        {tab === 'ex4' && <ExWrapper render={done => <TwoRoundSort rounds={[EX4_ITEMS, EX4_ITEMS_R2]} onDone={done} />} />}
        {tab === 'ex5' && <ExWrapper render={done => <ChoiceExercise questions={EX5_QUESTIONS} onDone={done} />} />}
        {tab === 'ex6' && <ExWrapper render={done => <BuilderExercise config={EX6_CONFIG} onDone={done} />} />}
        {tab === 'ex7' && <ExWrapper render={done => <PassageExercise config={EX7_CONFIG} onDone={done} />} />}
      </div>
    </div>
  )
}
