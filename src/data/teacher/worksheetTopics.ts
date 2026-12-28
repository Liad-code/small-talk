import type { SubjectLevel } from '@/types'
import { TRACK_D_CATEGORIES } from '@/data/step1/trackDCategories'
import { CVC_WORDS, VOWELS } from '@/data/step1/cvcWords'
import { ACTIONS, ANIMALS, CLOTHES, COLORS, FAMILY, FRUIT_VEG, NUMBERS_0_10, OPPOSITES } from '@/data/step2/vocabulary'
import { pronounsLevels } from '@/data/content/pronouns'
import { toBeLevels } from '@/data/content/to-be'
import { articlesLevels } from '@/data/content/articles'
import { demonstrativesLevels } from '@/data/content/demonstratives'
import { toHaveLevels } from '@/data/content/to-have'
import { possAdjLevels } from '@/data/content/poss-adj'
import { nounsPluralLevels } from '@/data/content/nouns-plural'
import { thereIsLevels } from '@/data/content/there-is'
import { imperativeLevels } from '@/data/content/imperative'
import { canCouldLevels } from '@/data/content/can-could'
import { prepPlaceLevels } from '@/data/content/prep-place'
import { presentSimpleLevels } from '@/data/content/present-simple'
import { presentProgLevels } from '@/data/content/present-prog'
import { simpleVsProgLevels } from '@/data/content/simple-vs-prog'
import { prepTimeLevels } from '@/data/content/prep-time'
import { pastBeLevels } from '@/data/content/past-be'
import { pastSimpleLevels } from '@/data/content/past-simple'
import { futureWillLevels } from '@/data/content/future-will'
import { goingToLevels } from '@/data/content/going-to'
import { adjAdverbsLevels } from '@/data/content/adj-adverbs'
import { reviewTensesLevels } from '@/data/content/review-tenses'
import { SCENE_BUNDLES } from '@/data/step7'
import { BANKS } from '@/data/teacher/worksheetBanks'

/**
 * Worksheet topics, by step, built from the same words and sentences the step teaches.
 * Word topics (a picture for every word) and sentence topics (grammar / conversations) get
 * different kinds of sheets. Ids are stored with sent worksheets, so never rename one.
 */
export interface Word { word: string; emoji: string }
export interface Gap {
  before: string; after: string; answer: string
  options: string[]        // empty when the child writes the answer (free)
  hint?: string            // shown in brackets after the sentence — only where the owner wants it (past / will)
  free?: boolean           // write the answer instead of choosing it
  accept?: string[]        // other accepted spellings of a written answer ("did not walk")
  lead?: string; mark?: string // pronouns: the original sentence, with the words to replace marked
}
export interface Pair { en: string; he: string }

export interface Topic {
  id: string
  step: number
  en: string
  he: string
  emoji: string
  words: Word[]       // word sheets (match / missing / scramble / search / copy)
  gaps: Gap[]         // fill the gap
  sentences: string[] // put the words in order
  pairs: Pair[]       // English ↔ Hebrew (no longer offered — owner, 28.12)
  gapTask?: { en: string; he: string } // the gap sheet's instruction, when it differs from the default
}

export const KINDS = [
  { id: 'match', icon: '🔗', he: 'מילה לתמונה', task: 'Match the word to the picture', taskHe: 'מתחו קו בין המילה לתמונה', needs: 'words' },
  { id: 'missing', icon: '✏️', he: 'אות חסרה', task: 'Write the missing letters', taskHe: 'השלימו את האותיות החסרות', needs: 'words' },
  { id: 'scramble', icon: '🔀', he: 'אותיות מבולבלות', task: 'Unscramble the words', taskHe: 'סדרו את האותיות וכתבו את המילה', needs: 'words' },
  { id: 'search', icon: '🔎', he: 'תפזורת', task: 'Find the words', taskHe: 'מצאו את המילים בתפזורת', needs: 'words' },
  { id: 'copy', icon: '📝', he: 'העתקה', task: 'Read, trace and write', taskHe: 'קראו, עברו על האותיות וכתבו לבד', needs: 'words' },
  { id: 'gap', icon: '🧩', he: 'השלמת משפט', task: 'Choose the right word', taskHe: 'בחרו את המילה הנכונה והשלימו את המשפט', needs: 'gaps' },
  { id: 'order', icon: '🪜', he: 'סידור משפט', task: 'Put the words in order', taskHe: 'סדרו את המילים למשפט', needs: 'sentences' },
  { id: 'translate', icon: '🔁', he: 'אנגלית-עברית', task: 'Match English and Hebrew', taskHe: 'מתחו קו בין האנגלית לעברית', needs: 'pairs' },
] as const
export type Kind = (typeof KINDS)[number]['id']
export const kindById = (id: string) => KINDS.find(k => k.id === id)

const MIN = 4
// English ↔ Hebrew sheets were removed (owner, 28.12); the kind stays so old sent sheets still open.
export const kindsFor = (t: Topic) => KINDS.filter(k => k.id !== 'translate' && t[k.needs].length >= MIN)

const empty = { words: [], gaps: [], sentences: [], pairs: [] }
const uniqueBy = <T,>(list: T[], key: (x: T) => string) => list.filter((x, i) => list.findIndex(y => key(y) === key(x)) === i)
const wordsOf = (items: { name?: string; word?: string; emoji: string }[]): Word[] =>
  uniqueBy(items.map(i => ({ word: (i.name ?? i.word ?? '').toLowerCase(), emoji: i.emoji })).filter(w => w.word && /^[a-z ]+$/.test(w.word)), w => w.emoji)

// ── sentence topics from the grammar lessons ─────────────────────────────────
const words = (s: string) => s.trim().split(/\s+/)

/** 'Complete: "She ___ my best friend."' → a gap; skipped when it isn't one clear blank. */
function gapOf(q: SubjectLevel['quiz'][number], answers: string[]): Gap | null {
  let text = q.question.replace(/^(complete|fill in)[^:]*:\s*/i, '').trim()
  const hint = text.match(/\(([^)]*)\)\s*$/)?.[1]
  text = text.replace(/\s*\([^)]*\)\s*$/, '').trim()
  // 'Complete: "She ___ happy." — correct past form?' → only the quoted sentence
  const quoted = text.match(/["“]([^"”]*___[^"”]*)["”]/)?.[1]
  text = (quoted ?? text).replace(/^["“]|["”]$/g, '').trim()
  if (/["“”]/.test(text)) return null
  const parts = text.split('___')
  if (parts.length !== 2 || !q.answer || q.answer.includes('___') || words(q.answer).length > 3 || TERM.test(q.answer)) return null
  const before = parts[0].trim(), after = parts[1].trim()
  // "___ elephant" with the answer "an elephant": the word would be there twice
  if (after && words(q.answer).length > 1 && words(q.answer).pop()!.toLowerCase() === words(after)[0].toLowerCase().replace(/[^a-z']/g, '')) return null
  // without the question's own options, borrow other answers of the same length ("is" ↔ "are", not "is" ↔ "are playing")
  const pool = (q.options?.length ? q.options : answers.filter(a => words(a).length === words(q.answer).length))
    .filter(o => o !== q.answer && words(o).length <= 3 && !TERM.test(o.replace(/n't\b/, '')) && !/[.!?,]$/.test(o))
  // a sentence that starts with the gap: every option starts with a capital letter; "i" is always "I"
  const fix = (o: string) => { const w = o.replace(/^i\b/, 'I'); return before ? w : w.charAt(0).toUpperCase() + w.slice(1) }
  const options = uniqueBy([q.answer, ...pool].map(fix), o => o.toLowerCase()).slice(0, 4)
  if (options.length < 2) return null
  // a hint that says the answer ("(future with will)") gives it away
  const gives = hint && new RegExp(`\\b${q.answer.replace(/[^a-z' ]/gi, '')}\\b`, 'i').test(hint)
  return { before, after, answer: fix(q.answer), options, hint: hint && !/[א-ת]/.test(hint) && !gives ? hint : undefined }
}

/** Grammar words are not answers a child picks to complete a sentence. */
const TERM = /\b(simple|progressive|present|past|future|tense|habits?|routines?|article|plural|singular|negative|question|form|base|plans?|decided|add|comparative|superlative|verb|noun|adjective|adverb)\b|-/i

const fit = (s: string) => /^[A-Za-z][A-Za-z ',?!.-]+$/.test(s) && words(s).length >= 3 && words(s).length <= 9

function fromLevels(levels: SubjectLevel[]) {
  const quiz = levels.flatMap(l => l.quiz)
  const answers = uniqueBy(quiz.map(q => q.answer).filter(a => words(a).length <= 3), a => a.toLowerCase())
  const gaps = uniqueBy(quiz.map(q => gapOf(q, answers)).filter((g): g is Gap => !!g), g => g.before + g.after)
  const sentences = uniqueBy([
    ...levels.flatMap(l => l.words.map(w => w.example ?? '')),
    ...gaps.map(g => `${g.before} ${g.answer} ${g.after}`.replace(/\s+/g, ' ').replace(/\s+([.,?!])/g, '$1')),
  ].map(s => s.trim()).filter(fit), s => s.toLowerCase())
  const pairs = uniqueBy(levels.flatMap(l => l.words).filter(w => w.english && w.hebrew).map(w => ({ en: w.english, he: w.hebrew.replace(/[\u0591-\u05C7]/g, '') })), p => p.en.toLowerCase())
  return { words: [], gaps, sentences, pairs }
}

/** A grammar topic: the hand-written bank (worksheetBanks.ts) wins over sentences taken from the lesson. */
const grammar = (step: number, id: string, emoji: string, en: string, he: string, levels: SubjectLevel[]): Topic => {
  const auto = fromLevels(levels), bank = BANKS[id] ?? {}
  return { id, step, emoji, en, he, words: [], pairs: [], gaps: bank.gaps ?? auto.gaps, sentences: bank.sentences ?? auto.sentences, gapTask: bank.gapTask }
}

const COLOR_EMOJI: Record<string, string> = { red: '🟥', yellow: '🟨', blue: '🟦', black: '⬛', green: '🟩', orange: '🟧', purple: '🟪', brown: '🟫', white: '⬜' }
const KEYCAP = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟']

// Topics whose pictures say the word clearly (days, prepositions and senses don't).
const SKIP_D = new Set(['days', 'prepositions', 'senses'])

const ALL: Topic[] = [
  // ── Step 1: short-vowel words + the voice vocabulary ──
  ...VOWELS.map(v => ({
    id: `cvc-${v}`, step: 1, en: `Short ${v}`, he: `מילים עם ${v} קצרה`, emoji: '🔤', ...empty,
    words: CVC_WORDS.filter(w => w.vowel === v).map(w => ({ word: w.word, emoji: w.emoji })),
  })),
  ...TRACK_D_CATEGORIES.filter(c => !SKIP_D.has(c.id)).map(c => ({
    id: c.id, step: 1, en: c.title, he: c.hebrewTitle, emoji: c.emoji, ...empty,
    words: wordsOf(c.items.map(i => ({ word: i.word, emoji: i.emoji }))),
  })),
  // ── Step 2: vocabulary + first grammar ──
  { id: 's2-numbers', step: 2, en: 'Numbers', he: 'מספרים', emoji: '🔢', ...empty, words: NUMBERS_0_10.filter(n => n.digit > 0).map(n => ({ word: n.word, emoji: KEYCAP[n.digit] })) },
  { id: 's2-colors', step: 2, en: 'Colors', he: 'צבעים', emoji: '🎨', ...empty, words: COLORS.filter(c => COLOR_EMOJI[c.name]).map(c => ({ word: c.name, emoji: COLOR_EMOJI[c.name] })) },
  { id: 's2-family', step: 2, en: 'Family', he: 'משפחה', emoji: '👨‍👩‍👧‍👦', ...empty, words: wordsOf(FAMILY), pairs: FAMILY.map(f => ({ en: f.name, he: f.hebrew })) },
  { id: 's2-animals', step: 2, en: 'Animals', he: 'בעלי חיים', emoji: '🐒', ...empty, words: wordsOf(ANIMALS), pairs: ANIMALS.map(f => ({ en: f.name, he: f.hebrew })) },
  { id: 's2-fruit-veg', step: 2, en: 'Fruit & Vegetables', he: 'פירות וירקות', emoji: '🍎', ...empty, words: wordsOf(FRUIT_VEG), pairs: FRUIT_VEG.map(f => ({ en: f.name, he: f.hebrew })) },
  { id: 's2-clothes', step: 2, en: 'Clothes', he: 'בגדים', emoji: '👕', ...empty, words: wordsOf(CLOTHES), pairs: CLOTHES.map(f => ({ en: f.name, he: f.hebrew })) },
  { id: 's2-actions', step: 2, en: 'Actions', he: 'פעולות', emoji: '🏃', ...empty, words: wordsOf(ACTIONS), pairs: ACTIONS.map(f => ({ en: f.name, he: f.hebrew })) },
  { id: 's2-opposites', step: 2, en: 'Opposites', he: 'הפכים', emoji: '↔️', ...empty, words: wordsOf(OPPOSITES.flatMap(o => [{ name: o.word1, emoji: o.emoji1 }, { name: o.word2, emoji: o.emoji2 }])), pairs: OPPOSITES.flatMap(o => [{ en: o.word1, he: o.hebrew1 }, { en: o.word2, he: o.hebrew2 }]) },
  grammar(2, 's2-pronouns', '👤', 'Pronouns', 'שמות גוף', pronounsLevels),
  grammar(2, 's2-to-be', '🌟', 'To Be: am / is / are', 'הפועל להיות', toBeLevels),
  grammar(2, 's2-a-an', '🔖', 'a / an', 'מתי a ומתי an', articlesLevels),

  // ── Step 3 ──
  grammar(3, 's3-have-has', '🎒', 'Have / Has', 'יש לי / יש לו', toHaveLevels),
  grammar(3, 's3-possessive', '🏠', 'Possessive Adjectives', 'my, your, his, her', possAdjLevels),
  grammar(3, 's3-plural', '🏷️', 'Nouns: Singular & Plural', 'יחיד ורבים', nounsPluralLevels),
  grammar(3, 's3-there-is', '📦', 'There is / There are', 'יש / ישנם', thereIsLevels),

  // ── Step 4 ──
  grammar(4, 's4-present-simple', '🔁', 'Present Simple', 'הווה פשוט', presentSimpleLevels),
  grammar(4, 's4-present-progressive', '▶️', 'Present Progressive', 'הווה ממושך', presentProgLevels),
  grammar(4, 's4-simple-vs-progressive', '🔀', 'Simple or Progressive?', 'הווה פשוט או ממושך', simpleVsProgLevels),
  // ── Step 5 ──

  grammar(5, 's5-was-were', '⏪', 'Was / Were', 'היה / היו', pastBeLevels),
  grammar(5, 's5-past-simple', '📜', 'Past Simple', 'עבר פשוט', pastSimpleLevels),
  grammar(5, 's5-will', '🔮', 'Future: Will', 'עתיד will', futureWillLevels),

]

/**
 * Retired topics (owner, 28.12: no sheets for This/That, Imperative, Can/Could, Prepositions, Going to,
 * Adjectives & Adverbs, Step 6 and Step 7). Not offered any more; kept only so sheets already sent still open.
 */
const RETIRED: Topic[] = [
  grammar(2, 's2-this-that', '👉', 'This / That', 'זה / ההוא', demonstrativesLevels),
  grammar(3, 's3-imperative', '⚡', 'Imperative', 'ציווי', imperativeLevels),
  grammar(3, 's3-can', '💪', 'Can / Could', 'יכול', canCouldLevels),
  grammar(3, 's3-prepositions', '📍', 'Prepositions of Place', 'מילות יחס של מקום', prepPlaceLevels),
  grammar(5, 's5-prep-time', '⏰', 'Prepositions of Time', 'in / on / at', prepTimeLevels),
  grammar(5, 's5-going-to', '🗓️', 'Future: Going To', 'עתיד going to', goingToLevels),
  grammar(5, 's5-adjectives-adverbs', '📐', 'Adjectives & Adverbs', 'שמות תואר ותארי הפועל', adjAdverbsLevels),
  grammar(6, 's6-tenses', '🔀', 'Tenses: Mixed Practice', 'תרגול מעורב בזמנים', reviewTensesLevels),
  ...SCENE_BUNDLES.map(({ scene }) => {
    const phrases = uniqueBy(scene.phrases.filter(p => p.en && p.he), p => p.en.toLowerCase())
    return { id: `s7-${scene.id}`, step: 7, en: scene.title, he: scene.titleHe, emoji: scene.emoji, ...empty, sentences: phrases.map(p => p.en.trim()).filter(fit) }
  }),
]

export const TOPICS: Topic[] = ALL.filter(t => kindsFor(t).length > 0)
/** Any topic a sent sheet may point to (offered or retired). */
export const topicById = (id: string) => TOPICS.find(t => t.id === id) ?? RETIRED.find(t => t.id === id)
export const STEPS = Array.from(new Set(TOPICS.map(t => t.step))).sort((a, b) => a - b)
