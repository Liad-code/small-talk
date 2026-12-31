'use client'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { KidOption, Scene, SceneStep } from '@/data/step7/types'
import { sayLine, sayList, sayNameLine, speakName } from '@/utils/sceneAudio'
import { NAME_SLOT, fillName, recapItem, slotValues } from '@/data/step7/lines'
import { stopAudio } from '@/utils/audioPlayer'
import { shuffle } from '@/utils/shuffle'
import { SceneStage, type Bubble } from '@/components/step7/SceneStage'
import { ResultView, SceneBill } from '@/components/step7/ResultView'
import { StarOnComplete } from '@/components/shared/StarOnComplete'
import { MultiPicker, composeMulti, sayMulti, multiValue, type MultiItem } from '@/components/step7/MultiPick'
import { FlipPanel, ThinkPrompt, FlipButton } from '@/components/step7/Flip'

/**
 * Order / Build modes. The character asks, the child answers by choosing the
 * sentence (choose) or tapping its words in order (build), the line is spoken
 * in the child's voice while they say it aloud, and the character reacts.
 * Silly answers get a funny reply and a retry — never a red ✗.
 */
export function OrderGame({ scene, mode, onAgain }: { scene: Scene; mode: 'choose' | 'build'; onAgain: () => void }) {
  const [started, setStarted] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const [order, setOrder] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [bubble, setBubble] = useState<Bubble | null>(null)
  const [talking, setTalking] = useState<'left' | 'right' | null>(null)
  const [sayAloud, setSayAloud] = useState(false)
  const [wrong, setWrong] = useState<Set<string>>(new Set())
  const [showHint, setShowHint] = useState(false)
  const [finished, setFinished] = useState(false)
  // Order mode: the answer cards start face-down so the child thinks of their own answer first
  const [revealed, setRevealed] = useState(false)
  const alive = useRef(true)
  useEffect(() => () => {
    alive.current = false
    stopAudio()
    try { window.speechSynthesis?.cancel() } catch { /* no speech on this device */ }
  }, [])
  /** The name the child typed (a ref: the next line says it before the state update lands). */
  const nameRef = useRef('')
  /** How to say the line in the bubble again (🔊) — composed lines are several recordings. */
  const replay = useRef<(() => Promise<void>) | null>(null)
  /** Build mode, name step: the name typed before building the sentence. */
  const [typedName, setTypedName] = useState<string | null>(null)

  const step = scene.steps[stepIdx]
  const char = scene.character
  // "pick several" items that fit the earlier answers (e.g. only cat things for a cat)
  const multiItems = useMemo(() => step.multi?.options.filter(o => !o.when || o.when.values.includes(order[o.when.slot])) ?? [], [step, order])

  // Order mode: which options to show this step — relevant answers only (owner, 2026-11-23/24:
  // no silly answers in any tab), stable per step
  const options = useMemo(() => {
    const correct = step.options.filter(o => o.correct)
    if (step.grid) return correct // a grid keeps its order (six, seven, eight…)
    const shown = step.showCorrect ? shuffle([...correct]).slice(0, step.showCorrect) : correct
    return shuffle([...shown])
  }, [step])
  /** Build mode, "pick several" step: the items picked before building the sentence. */
  const [buildItems, setBuildItems] = useState<MultiItem[] | null>(null)

  async function play(side: 'left' | 'right', text: string, audio: () => Promise<void>) {
    replay.current = audio
    setBubble({ side, text })
    setTalking(side)
    await audio()
    if (alive.current) setTalking(null)
  }

  /** One line; {name} is filled in (bubble) and said by the device (audio). */
  function speak(side: 'left' | 'right', raw: string) {
    const speaker = side === 'left' ? char.speaker : 'kid'
    const name = nameRef.current
    return play(side, fillName(raw, name), raw.includes(NAME_SLOT)
      ? () => sayNameLine(speaker, raw, name, () => alive.current)
      : () => sayLine(speaker, raw))
  }

  /** A step's question — or, for a recap step, the character repeating everything ordered so far. */
  function askStep(s: SceneStep, ord: Record<string, string>) {
    if (!s.recap) return speak('left', s.ask)
    const { slots, outro } = s.recap
    const items = slots.flatMap(k => slotValues(scene, k, ord[k]).map(v => recapItem(scene, k, v)))
    const words = items.map(t => t.toLowerCase())
    const list = words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : (words[0] ?? '')
    return play('left', `${s.ask} ${list}. ${outro}`, async () => {
      await sayLine(char.speaker, s.ask)
      await sayList(char.speaker, items, () => alive.current)
      if (alive.current) await sayLine(char.speaker, outro)
    })
  }

  async function begin() {
    setStarted(true)
    setBusy(true)
    await askStep(scene.steps[0], {})
    if (alive.current) setBusy(false)
  }

  /** The name step's answer: "My name is Noa." — the lead recorded, the name said by the device. */
  function nameAnswer(name: string) {
    const lead = step.nameInput!.lead
    return {
      option: { say: `${lead} ${name}.`, correct: true, pick: { slot: 'name', value: name } } as KidOption,
      audio: async () => {
        nameRef.current = name
        await sayLine('kid', lead)
        if (alive.current) await speakName(name)
      },
    }
  }

  /** A "pick several" answer: the composed sentence, said item by item. */
  function multiAnswer(items: MultiItem[]) {
    const m = step.multi!
    return {
      option: { say: composeMulti(items, m.closer, m.lead), correct: true, pick: { slot: m.slot, value: multiValue(items.map(i => i.value)) } } as KidOption,
      audio: () => sayMulti(items, m.closer, () => alive.current, m.lead),
    }
  }

  async function answer(o: KidOption, audio?: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setShowHint(false)
    setSayAloud(true)
    if (o.pick?.slot === 'name') nameRef.current = o.pick.value
    if (audio) await play('right', o.say, audio)
    else await speak('right', o.say)
    if (!alive.current) return
    setSayAloud(false)
    if (!o.correct) {
      await speak('left', o.reaction ?? 'Try again!')
      if (!alive.current) return
      setWrong(w => new Set(w).add(o.say))
      setBusy(false)
      return
    }
    const nextOrder = o.pick ? { ...order, [o.pick.slot]: o.pick.value } : order
    setOrder(nextOrder)
    // the character answers this choice first (e.g. "Good idea, let's go!")
    if (o.reply) {
      await speak('left', o.reply)
      if (!alive.current) return
    }
    // the next question can depend on the answer (owner, 2026-12-21)
    const next = o.next === 'end' ? scene.steps.length : o.next ? scene.steps.findIndex(s => s.id === o.next) : stepIdx + 1
    if (next >= 0 && next < scene.steps.length) {
      setStepIdx(next)
      setWrong(new Set())
      setRevealed(false)
      setBuildItems(null)
      setTypedName(null)
      await askStep(scene.steps[next], nextOrder)
      if (alive.current) setBusy(false)
    } else {
      await speak('left', scene.lines.farewell)
      if (alive.current) { setFinished(true); setBusy(false) }
    }
  }

  if (finished) {
    return (
      <div className="text-center bounce-in">
        <div className="text-5xl mb-1">🎉</div>
        <p className="font-display font-bold text-2xl text-orange-600 mb-1">{scene.ui.doneEn}</p>
        <p className="font-bold text-gray-500 mb-4" dir="rtl">{scene.ui.doneHe}</p>
        <ResultView scene={scene} order={order} />
        <StarOnComplete step="step7" onAgain={onAgain} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <SceneStage
        scene={scene}
        left={{ emoji: char.emoji, name: char.name }}
        right={{ emoji: '🧒', name: 'You' }}
        bubble={bubble}
        talking={talking}
      />

      {started && Object.keys(order).length > 0 && <ResultView scene={scene} order={order} compact />}

      {!started ? (
        <button onClick={begin} className="btn-kid bg-orange-500 w-full text-xl">
          {scene.emoji} {scene.ui.startEn} <span className="text-sm block font-bold" dir="rtl">({scene.ui.startHe})</span>
        </button>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2" dir="rtl">
            <span className="text-xs font-black text-gray-400">שלב {stepIdx + 1} מתוך {scene.steps.length}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setShowHint(h => !h)}
                className="text-sm font-black rounded-full px-3 py-1 bg-amber-100 text-amber-700 border-2 border-amber-200"
              >💡 רמז</button>
              <button
                onClick={() => !busy && bubble && replay.current && play(bubble.side, bubble.text, replay.current)}
                disabled={busy || !bubble}
                className="text-sm font-black rounded-full px-3 py-1 bg-sky-100 text-sky-700 border-2 border-sky-200 disabled:opacity-40"
              >🔊 שוב</button>
            </div>
          </div>

          {showHint && (
            <p className="bounce-in bg-amber-50 border-2 border-amber-200 rounded-2xl px-3 py-2 font-bold text-amber-800 text-sm" dir="rtl">
              {step.hintHe}
            </p>
          )}

          {sayAloud && (
            <p className="bounce-in text-center font-black text-sky-600" dir="rtl">🗣️ אמרו את המשפט בקול, יחד איתי!</p>
          )}

          {step.showBill && <SceneBill scene={scene} order={order} />}

          {step.nameInput && (mode === 'choose' || !typedName) ? (
            <NameInput key={step.id} promptHe={step.nameInput.promptHe} disabled={busy}
              confirmHe={mode === 'build' ? '✓ עכשיו בונים את המשפט' : undefined}
              onDone={name => { if (mode === 'build') setTypedName(name); else { const a = nameAnswer(name); void answer(a.option, a.audio) } }} />
          ) : step.nameInput && typedName ? (
            <BuildAnswer key={`${step.id}-${typedName}`} options={[nameAnswer(typedName).option]} distractor={step.distractorWord} busy={busy}
              onDone={() => { const a = nameAnswer(typedName); void answer(a.option, a.audio) }} />
          ) : step.multi && mode === 'choose' ? (
            <FlipPanel key={step.id} revealed={revealed} onReveal={() => setRevealed(true)}>
              <MultiPicker key={step.id} items={multiItems} max={step.multi.max} promptHe={step.multi.promptHe} disabled={busy || !revealed}
                onConfirm={items => { const a = multiAnswer(items); void answer(a.option, a.audio) }} />
            </FlipPanel>
          ) : step.multi && mode === 'build' && !buildItems ? (
            <FlipPanel key={step.id} revealed={revealed} onReveal={() => setRevealed(true)}>
              <MultiPicker key={step.id} items={multiItems} max={step.multi.max} promptHe={step.multi.promptHe} confirmHe="✓ עכשיו בונים את המשפט" disabled={busy || !revealed}
                onConfirm={items => setBuildItems(items)} />
            </FlipPanel>
          ) : step.multi && mode === 'build' && buildItems ? (
            <BuildAnswer key={`${step.id}-${multiAnswer(buildItems).option.say}`} options={[multiAnswer(buildItems).option]} distractor={step.distractorWord} busy={busy}
              onDone={() => { const a = multiAnswer(buildItems); void answer(a.option, a.audio) }} />
          ) : mode === 'choose' && step.grid ? (
            <FlipPanel key={step.id} revealed={revealed} onReveal={() => setRevealed(true)}>
              <GridChoice key={step.id} options={options} disabled={busy || !revealed} onPick={answer} />
            </FlipPanel>
          ) : mode === 'choose' ? (
            <>
              {!revealed && <ThinkPrompt />}
              <div className="flex flex-col gap-2" dir="ltr">
                {options.map((o, i) => {
                  const isWrong = wrong.has(o.say)
                  return (
                    <div key={step.id + o.say} className="flip-card">
                      <div className={`flip-inner ${revealed ? 'flipped' : ''}`} style={{ transitionDelay: revealed ? `${i * 140}ms` : '0ms' }}>
                        {/* face-down side */}
                        <button
                          onClick={() => setRevealed(true)}
                          disabled={revealed}
                          aria-hidden={revealed}
                          tabIndex={revealed ? -1 : 0}
                          className="flip-face w-full rounded-2xl border-4 border-violet-300 px-4 py-3 font-black text-[17px] text-white shadow-md
                            bg-[repeating-linear-gradient(45deg,#8b5cf6_0_14px,#7c3aed_14px_28px)] active:scale-[0.98]"
                        >
                          <span className="inline-block drop-shadow">❓ ❓ ❓</span>
                        </button>
                        {/* answer side */}
                        <button
                          onClick={() => answer(o)}
                          disabled={!revealed || busy || isWrong}
                          aria-hidden={!revealed}
                          tabIndex={revealed ? 0 : -1}
                          className={`flip-face flip-answer w-full text-left rounded-2xl border-4 px-4 py-3 font-bold text-[17px] transition-colors
                            ${isWrong ? 'border-gray-200 bg-gray-50 text-gray-300 line-through' : 'border-sky-200 bg-white text-gray-800 hover:border-sky-400'}
                            disabled:cursor-default`}
                        >
                          🧒 {o.say}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
              {!revealed && <FlipButton onClick={() => setRevealed(true)} />}
            </>
          ) : (
            <FlipPanel key={step.id} revealed={revealed} onReveal={() => setRevealed(true)}>
              <BuildAnswer key={step.id} options={step.options.filter(o => o.correct)} distractor={step.distractorWord} busy={busy || !revealed} onDone={answer} grid={step.grid} />
            </FlipPanel>
          )}
        </>
      )}
    </div>
  )
}

/**
 * Build mode: pick what you want (when there is a choice), then tap the words
 * in order. A wrong word just wobbles — same gentle style as the rest of the site.
 */
function BuildAnswer({ options, distractor, busy, onDone, grid }: {
  options: KidOption[]
  distractor: string
  busy: boolean
  onDone: (o: KidOption) => void
  grid?: boolean
}) {
  const correct = options.filter(o => o.correct)
  const [choice, setChoice] = useState<KidOption | null>(correct.length === 1 ? correct[0] : null)
  const words = useMemo(() => (choice ? choice.say.split(' ') : []), [choice])
  const [tiles] = useState(() => new Map<string, { id: number; text: string }[]>())
  const pool = useMemo(() => {
    if (!choice) return []
    const cached = tiles.get(choice.say)
    if (cached) return cached
    const t = shuffle([...words, distractor].map((text, id) => ({ id, text })))
    tiles.set(choice.say, t)
    return t
  }, [choice, words, distractor, tiles])
  const [used, setUsed] = useState<number[]>([])
  const [shakeId, setShakeId] = useState<number | null>(null)

  if (!choice) {
    if (grid) return <GridChoice options={correct} disabled={busy} onPick={setChoice} />
    return (
      <div>
        <p className="text-center font-black text-gray-500 text-sm mb-2" dir="rtl">מה תבחרו?</p>
        <div className="flex flex-wrap justify-center gap-2" dir="ltr">
          {correct.map(o => (
            <button
              key={o.say}
              onClick={() => setChoice(o)}
              className="flex flex-col items-center rounded-2xl border-4 border-orange-200 bg-white px-3 py-2 min-w-[84px] active:scale-95"
            >
              <span className="text-4xl leading-none">{o.icon}</span>
              <span className="text-sm font-black text-gray-700 mt-1">{o.label}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const placed = used.map(id => pool.find(t => t.id === id)!.text)

  function tap(tile: { id: number; text: string }) {
    if (busy || used.includes(tile.id)) return
    if (tile.text === words[used.length]) {
      const next = [...used, tile.id]
      setUsed(next)
      if (next.length === words.length) onDone(choice!)
    } else {
      setShakeId(tile.id)
      setTimeout(() => setShakeId(null), 450)
    }
  }

  return (
    <div className="flex flex-col gap-3" dir="ltr">
      {/* the sentence being built */}
      <div className="min-h-[56px] rounded-2xl border-4 border-dashed border-sky-300 bg-sky-50 px-3 py-2 flex flex-wrap gap-1.5 items-center">
        {placed.length === 0 && <span className="text-sky-300 font-bold text-sm" dir="rtl">הקישו על המילים לפי הסדר…</span>}
        {placed.map((w, i) => (
          <span key={i} className="bounce-in rounded-xl bg-sky-500 text-white font-black px-2.5 py-1 text-[17px]">{w}</span>
        ))}
      </div>
      {/* word tiles */}
      <div className="flex flex-wrap justify-center gap-2">
        {pool.map(t => (
          <button
            key={t.id}
            onClick={() => tap(t)}
            disabled={busy || used.includes(t.id)}
            className={`rounded-xl border-4 px-3 py-2 font-black text-[17px] transition-all
              ${used.includes(t.id) ? 'opacity-0 pointer-events-none' : 'border-orange-200 bg-white text-gray-800 active:scale-95'}
              ${shakeId === t.id ? 'shake border-red-300' : ''}`}
          >
            {t.text}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Answers as a grid of tiles, like the ice-cream flavours. A tile shows the option's word (and its picture,
 * when the option has one) — for ages and colours there is no picture, so the child reads the word alone.
 */
function GridChoice({ options, disabled, onPick }: { options: KidOption[]; disabled: boolean; onPick: (o: KidOption) => void }) {
  return (
    <div dir="rtl">
      <p className="text-center font-black text-indigo-700 text-sm mb-2">בחרו תשובה אחת</p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" dir="ltr">
        {options.map((o, i) => (
          <button
            key={o.say}
            type="button"
            disabled={disabled}
            onClick={() => onPick(o)}
            className="story-pop-up flex flex-col items-center justify-center min-h-[64px] rounded-2xl border-4 border-orange-200 bg-white px-1 py-2 transition-all hover:border-orange-400 active:scale-95 disabled:opacity-60"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {o.icon && <span className="text-3xl leading-none mb-1">{o.icon}</span>}
            <span className="font-black text-[16px] text-gray-800 leading-tight text-center">{o.label ?? o.say}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** The child types their own name in English letters (owner, 30.12). */
function NameInput({ promptHe, disabled, confirmHe = '✓ זה השם שלי', onDone }: {
  promptHe: string
  disabled: boolean
  confirmHe?: string
  onDone: (name: string) => void
}) {
  const [value, setValue] = useState('')
  const clean = value.trim().replace(/\s+/g, ' ')
  const ok = /^[A-Za-z][A-Za-z' -]{0,19}$/.test(clean)
  const hebrew = /[\u0590-\u05FF]/.test(value)
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!ok || disabled) return
    onDone(clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '))
  }
  return (
    <form onSubmit={submit} className="bounce-in flex flex-col gap-2" dir="rtl">
      <label htmlFor="kid-name" className="text-center font-black text-indigo-700 text-sm">{promptHe}</label>
      <input
        id="kid-name"
        value={value}
        onChange={e => setValue(e.target.value)}
        disabled={disabled}
        maxLength={20}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        lang="en"
        dir="ltr"
        placeholder="My name is…"
        className="w-full rounded-2xl border-4 border-sky-200 bg-white px-4 py-3 text-center font-black text-xl text-gray-800 focus:border-sky-400 outline-none"
      />
      {hebrew && <p className="text-center font-bold text-amber-700 text-sm">הקלידו את השם באותיות באנגלית 🙂</p>}
      <button type="submit" disabled={!ok || disabled} className="btn-kid bg-green-500 w-full disabled:opacity-40">{confirmHe}</button>
    </form>
  )
}
