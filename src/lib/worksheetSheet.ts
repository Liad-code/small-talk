import { makeWordSearch, missingLetters, mixWords, rng, scramble, shuffled } from '@/lib/worksheets'
import type { Gap, Kind, Pair, Topic, Word } from '@/data/teacher/worksheetTopics'

/**
 * One worksheet, built from (topic, kind, seed) only — the printed sheet, the teacher's preview
 * and the student's on-screen sheet are the same questions in the same order.
 */
export interface Sheet {
  kind: Kind
  list: Word[]           // word sheets
  right: Word[]          // match: pictures column
  missing: string[]      // missing: "ch_ck_n"
  mixed: string[]        // scramble: mixed letters
  search: ReturnType<typeof makeWordSearch>
  gaps: Gap[]            // gap: options already mixed
  order: { sentence: string; mixed: string[] }[]
  pairs: Pair[]          // translate: English column
  pairsRight: Pair[]     // translate: Hebrew column
}

export function buildSheet(topic: Topic, kind: Kind, seed: number): Sheet {
  const r = rng(seed)
  const list = shuffled(topic.words, r).slice(0, 8)
  const pairs = shuffled(topic.pairs, r).slice(0, 8)
  return {
    kind,
    list,
    right: shuffled(list, r),
    missing: list.map(w => missingLetters(w.word, r)),
    mixed: list.map(w => scramble(w.word, r)),
    search: makeWordSearch(list.map(w => w.word), r),
    gaps: shuffled(topic.gaps, r).slice(0, 8).map(g => ({ ...g, options: shuffled(g.options, r) })),
    order: shuffled(topic.sentences, r).slice(0, 6).map(sentence => ({ sentence, mixed: mixWords(sentence, r) })),
    pairs,
    pairsRight: shuffled(pairs, r),
  }
}

/** How many answers the sheet has (the score is out of this). */
export function sheetTotal(s: Sheet): number {
  switch (s.kind) {
    case 'search': return s.search.placed.length
    case 'gap': return s.gaps.length
    case 'order': return s.order.length
    case 'translate': return s.pairs.length
    default: return s.list.length
  }
}
