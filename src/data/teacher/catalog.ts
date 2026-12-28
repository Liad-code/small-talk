import { LETTER_GROUPS } from '@/data/step1/letterGroups'
import { TRACK_D_CATEGORIES } from '@/data/step1/trackDCategories'
import { SCENE_BUNDLES, isSceneOpen } from '@/data/step7'
import { SOUND_SORT_SETS } from '@/data/step3/soundSortSets'
import { STEP4_SOUND_SORT_SETS } from '@/data/step4/soundSortSets'
import { EXERCISE_TABS } from './exerciseTabs'

/**
 * Every exercise page a teacher can give as homework, built from the same data the menus use.
 * `path` is the page that awards the star — that is how homework gets ticked off by itself.
 */
export interface Exercise { path: string; step: number; section: string; en: string; he: string; emoji: string }

const list: Exercise[] = []
const add = (step: number, section: string, path: string, emoji: string, en: string, he: string) =>
  list.push({ step, section, path: `/step${step}/${path}`, emoji, en, he })

// ── Step 1 ──
const A_EX: [string, string, string, string][] = [
  ['ex1', '🧲', 'Drag to Square', 'גרירה לריבוע'],
  ['ex2', '🫧', 'Bubble Pop', 'פיצוץ בועות'],
  ['ex3a', '🔗', 'Match Pairs', 'התאמת זוגות'],
  ['ex3b', '🌸', 'Bouquet Flowers', 'פרח ועציץ'],
  ['ex3c', '🌀', 'Maze Paths', 'מבוך'],
]
for (const g of LETTER_GROUPS) {
  const letters = g.letters.join(' ')
  for (const [id, emoji, en, he] of A_EX) add(1, 'אותיות', `track-a/${g.id}/${id}`, emoji, `${en} · ${letters}`, he)
}
add(1, 'אותיות', 'track-a/a3/ex1', '🔠', 'ABC Fill – Uppercase', 'השלמת ABC — אותיות גדולות')
add(1, 'אותיות', 'track-a/a3/ex2', '🔡', 'ABC Fill – Lowercase', 'השלמת ABC — אותיות קטנות')
add(1, 'אותיות', 'track-a/a3/ex3', '🧩', 'Puzzle Match', 'פאזל אותיות')
add(1, 'אותיות', 'track-a/a3/ex4', '🏠', 'Fill the House', 'ממלאים את הבית')
for (const g of LETTER_GROUPS) add(1, 'צלילים קצרים', `track-b/${g.id}/ex1`, '📦', `Sound Box · ${g.letters.join(' ')}`, 'קופסת הצלילים')
const C_EX: [string, string, string, string][] = [
  ['c1', '🗂️', 'Vowel Sort', 'מיון לפי תנועה'],
  ['c2', '🔤', 'Vowel Fill', 'השלמת התנועה החסרה'],
  ['c3', '🔡', 'Beginning Sound', 'הצליל הפותח'],
  ['c4', '📋', 'CVC Template', 'מילה לתבנית'],
  ['c5', '🖼️', 'Word-Image Match', 'מילה לתמונה'],
  ['c6', '🔗', 'Line Matching', 'חיבור בקו'],
  ['c7', '⭕', 'Circle the Image', 'סימון התמונה הנכונה'],
  ['c8', '📖', "Let's Read Cards", 'כרטיסי קריאה'],
  ['c9', '🔀', 'Word Scramble', 'סידור אותיות'],
]
for (const [id, emoji, en, he] of C_EX) add(1, 'מילים קצרות (CVC)', `track-c/${id}`, emoji, en, he)
for (const c of TRACK_D_CATEGORIES) add(1, 'אוצר מילים', `track-d/${c.id}`, c.emoji, c.title, c.hebrewTitle)

// ── Step 2 ──
const V2: [string, string, string, string][] = [
  ['numbers', '🔢', 'Numbers', 'מספרים'], ['colors', '🎨', 'Colors', 'צבעים'], ['family', '👨‍👩‍👧‍👦', 'Family', 'משפחה'],
  ['animals', '🐒', 'Animals', 'בעלי חיים'], ['fruit-vegetables', '🍎', 'Fruit & Vegetables', 'פירות וירקות'],
  ['prepositions', '📍', 'Prepositions', 'מילות יחס'], ['clothes', '👕', 'Clothes', 'בגדים'],
  ['actions', '🏃', 'Actions', 'פעולות'], ['opposites', '↔️', 'Opposites', 'הפכים'],
]
for (const [id, emoji, en, he] of V2) add(2, 'אוצר מילים', `vocabulary/${id}`, emoji, en, he)
const G2: [string, string, string, string][] = [
  ['noun-verb', '🏷️', 'Noun / Verb', 'שמות עצם ופעלים'], ['pronouns', '👤', 'Pronouns', 'שמות גוף'],
  ['to-be', '🌟', 'To Be', 'am / is / are'], ['to-be-negative', '🚫', 'To Be — Negative', 'שלילה'],
  ['yes-no', '❓', 'Yes / No Questions', 'שאלות כן / לא'], ['wh-questions', '🔍', 'WH Questions', 'שאלות wh'],
  ['a-or-an', '🔖', 'a / an', 'מתי a ומתי an'], ['building-a-sentence', '🧩', 'Building a Sentence', 'בניית משפט'],
]
for (const [id, emoji, en, he] of G2) add(2, 'דקדוק', `grammar/${id}`, emoji, en, he)
for (const n of [1, 2, 3, 4, 5]) add(2, 'צלילים', `phonics/exercise${n}`, '🎲', `Sound Sort ${n}`, 'מיון צלילים')

// ── Step 3 ──
for (const n of [1, 2, 3, 4, 5]) add(3, 'צלילים', `phonics/sound-sort/${n}`, '🎲', `Sound Sort ${n}`, 'מיון צלילים')
add(3, 'מילים נפוצות', 'sight-words', '👁️', 'Sight Words', 'מילים נפוצות')
const FORMS: [string, string, string, string][] = [
  ['positive', '✅', 'Positive', 'חיוב'], ['negative', '🚫', 'Negative', 'שלילה'], ['yes-no', '❓', 'Yes / No', 'שאלות כן / לא'],
]
for (const [id, emoji, en, he] of FORMS) add(3, 'דקדוק', `grammar/has-have/${id}`, emoji, `Have / Has — ${en}`, `יש לי / יש לו — ${he}`)
add(3, 'דקדוק', 'grammar/has-have/mixed', '🔀', 'Have / Has — Mixed', 'יש לי / יש לו — תרגול מעורב')
add(3, 'דקדוק', 'grammar/possessive-adjectives', '🏠', 'Possessive Adjectives', 'my, your, his, her')
add(3, 'דקדוק', 'grammar/nouns', '🏷️', 'Nouns', 'יחיד ורבים')
for (const [id, emoji, en, he] of FORMS) add(3, 'דקדוק', `grammar/there-is/${id}`, emoji, `There is / are — ${en}`, `יש / ישנם — ${he}`)
add(3, 'דקדוק', 'grammar/imperative', '⚡', 'Imperative', 'ציווי')
add(3, 'דקדוק', 'grammar/can', '💪', 'Can', 'יכול')

// ── Step 4 ──
for (const n of [1, 2]) add(4, 'צלילים', `phonics/sound-sort/${n}`, '🎲', `Sound Sort ${n}`, 'מיון צלילים')
add(4, 'מילים נפוצות', 'sight-words', '👁️', 'Sight Words', 'מילים נפוצות')
const FORMS4: [string, string, string, string][] = [...FORMS, ['wh', '❔', 'Wh Questions', 'שאלות Wh']]
for (const [t, en0, he0] of [['present-simple', 'Present Simple', 'הווה פשוט'], ['present-progressive', 'Present Progressive', 'הווה ממושך']] as const)
  for (const [id, emoji, en, he] of FORMS4) add(4, 'דקדוק', `grammar/${t}/${id}`, emoji, `${en0} — ${en}`, `${he0} — ${he}`)
add(4, 'דקדוק', 'grammar/mixed', '🔀', 'Present — Mixed Practice', 'הווה — תרגול מעורב')

// ── Step 5 ──
add(5, 'מילים נפוצות', 'sight-words', '👁️', 'Sight Words', 'מילים נפוצות')
add(5, 'דקדוק', 'grammar/prepositions-of-time', '⏰', 'Prepositions of Time', 'in / on / at')
add(5, 'דקדוק', 'grammar/nouns', '🧮', 'Count & Non-Count Nouns', 'ספירים ולא ספירים')
add(5, 'דקדוק', 'grammar/possessive-s', '🔑', "Possessive 's", "שייכות עם 's")
add(5, 'דקדוק', 'grammar/adjectives-and-adverbs/adjectives', '📐', 'Adjectives', 'שמות תואר')
add(5, 'דקדוק', 'grammar/adjectives-and-adverbs/adverbs', '🏃', 'Adverbs', 'תארי הפועל')
add(5, 'דקדוק', 'grammar/was-were', '⏪', 'Was / Were', 'היה / היו')
add(5, 'דקדוק', 'grammar/could', '💪', 'Could', 'יכולת בעבר')
for (const [t, en0, he0] of [['past-simple', 'Past Simple', 'עבר פשוט'], ['will', 'Future: Will', 'עתיד will'], ['be-going-to', 'Future: Going To', 'עתיד going to']] as const)
  for (const [id, emoji, en, he] of FORMS4) add(5, 'דקדוק', `grammar/${t}/${id}`, emoji, `${en0} — ${en}`, `${he0} — ${he}`)

// ── Step 6 ──
add(6, 'תרגול מעורב', 'mixed-practice', '🔀', 'Tenses: Mixed Practice', 'תרגול מעורב בזמנים')
add(6, 'מילים נפוצות', 'sight-words/set-1', '1️⃣', 'Sight Words — Set 1', 'מילים נפוצות — קבוצה 1')
add(6, 'מילים נפוצות', 'sight-words/set-2', '2️⃣', 'Sight Words — Set 2', 'מילים נפוצות — קבוצה 2')

// ── Step 7 ──
for (const { scene } of SCENE_BUNDLES.filter(b => isSceneOpen(b.scene.id))) add(7, 'שיחות', scene.id, scene.emoji, scene.title, scene.titleHe)

export const EXERCISES: Exercise[] = list
const BY_PATH = new Map(list.map(e => [e.path, e]))

/**
 * A homework path is an exercise page, or one tab inside it ("/step2/grammar/pronouns#ex5").
 * Returns the page's catalog entry, or undefined when the page or the tab doesn't exist.
 */
export function exerciseByPath(path: string): Exercise | undefined {
  const [base, tab] = path.split('#')
  const e = BY_PATH.get(base)
  if (!e || tab === undefined) return e
  return EXERCISE_TABS[base]?.some(t => t.id === tab) ? e : undefined
}
export const basePath = (path: string) => path.split('#')[0]
/** "Ex 5" for "/step2/grammar/pronouns#ex5", null for a whole page. */
export function tabLabel(path: string): string | null {
  const [base, tab] = path.split('#')
  return tab ? EXERCISE_TABS[base]?.find(t => t.id === tab)?.label ?? null : null
}
/** The link that opens the exercise (and its tab). */
export function exerciseHref(path: string): string {
  const [base, tab] = path.split('#')
  return tab ? `${base}?ex=${encodeURIComponent(tab)}` : base
}

// ── Homework topics: what the teacher picks from (owner, 28.12) ─────────────
// A topic page lists its own tabs as exercises; Step 1 tracks and the sound sorts, where every exercise is
// its own page, are grouped into one topic each.
export interface HomeworkTopic {
  key: string; step: number; section: string; en: string; he: string; emoji: string
  items: { path: string; en: string; he: string }[]
}
function groupKey(path: string): string {
  const m = path.match(/^(\/step1\/track-a\/[^/]+)\//) ?? path.match(/^(\/step1\/track-[bc])\//) ?? path.match(/^(\/step\d\/phonics)\//)
  return m ? m[1] : path
}
const GROUP_NAMES: Record<string, [string, string, string]> = {
  '/step1/track-a/a3': ['🔠', 'Full ABC', 'כל ה-ABC'],
  '/step1/track-b': ['📦', 'Sound Box', 'קופסת הצלילים'],
  '/step1/track-c': ['🔤', 'CVC Words', 'מילים קצרות (CVC)'],
  '/step2/phonics': ['🎲', 'Sound Sort', 'מיון צלילים'],
  '/step3/phonics': ['🎲', 'Sound Sort', 'מיון צלילים'],
  '/step4/phonics': ['🎲', 'Sound Sort', 'מיון צלילים'],
}
export const HOMEWORK_TOPICS: HomeworkTopic[] = (() => {
  const out = new Map<string, HomeworkTopic>()
  for (const e of list) {
    const key = groupKey(e.path)
    const tabs = EXERCISE_TABS[e.path]
    if (key === e.path) {
      out.set(key, { key, step: e.step, section: e.section, en: e.en, he: e.he, emoji: e.emoji,
        items: tabs?.length ? tabs.map(t => ({ path: `${e.path}#${t.id}`, en: t.label, he: '' })) : [{ path: e.path, en: e.en, he: e.he }] })
      continue
    }
    const letters = e.en.includes(' · ') ? e.en.split(' · ')[1] : ''
    const [emoji, en, he] = GROUP_NAMES[key] ?? ['🔡', `Letters · ${letters}`, 'אותיות']
    const t = out.get(key) ?? { key, step: e.step, section: e.section, en, he, emoji, items: [] }
    t.items.push({ path: e.path, en: key === '/step1/track-b' ? letters : e.en.split(' · ')[0], he: key === '/step1/track-b' ? '' : e.he })
    out.set(key, t)
  }
  return Array.from(out.values())
})()

// ── The topic line in the monthly WhatsApp report (owner, 28.12) ────────────
// "<main box> – <topic>", no step — except sight words, which name the step ("step 4 – sight words").
const soundsOf = (step: number, n: number) => (step === 3 ? SOUND_SORT_SETS : STEP4_SOUND_SORT_SETS).find(s => s.id === n)?.sounds.map(x => x.label).join(' / ')
export function reportTopic(path: string): string | null {
  const base = basePath(path)
  const e = BY_PATH.get(base)
  if (!e) return null
  const main = e.en.split(' — ')[0].split(' · ')[0].toLowerCase()
  if (base.includes('/sight-words')) return `step ${e.step} – sight words`
  if (base.startsWith('/step1/track-d/')) return `track d – ${e.en.toLowerCase()}`
  const track = base.match(/^\/step1\/track-([abc])\//)
  if (track) return `track ${track[1]} – ${main}`
  const sort = base.match(/^\/step([34])\/phonics\/sound-sort\/(\d+)$/)
  if (sort) return `phonics – ${soundsOf(Number(sort[1]), Number(sort[2])) ?? main}`
  if (base.includes('/phonics/')) return `phonics – ${main}`
  if (base.includes('/vocabulary/')) return `vocabulary – ${main}`
  if (base === '/step4/grammar/mixed') return 'grammar – present simple & progressive'
  if (base.includes('/grammar/') || base.includes('mixed-practice')) return `grammar – ${main}`
  if (e.step === 7) return `conversations – ${main}`
  return main
}
