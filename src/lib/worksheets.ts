/** Pure helpers for the printable worksheets. Seeded, so the same version prints the same sheet. */

export function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Rand = () => number

export function shuffled<T>(list: readonly T[], r: Rand): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** "chicken" → "ch_ck_n": one letter in short words, two in longer ones, never the first. */
export function missingLetters(word: string, r: Rand): string {
  const spots = shuffled(Array.from(word).map((c, i) => (i > 0 && /[a-z]/i.test(c) ? i : -1)).filter(i => i > 0), r).slice(0, word.length > 4 ? 2 : 1)
  return Array.from(word).map((c, i) => (spots.includes(i) ? '_' : c)).join('')
}

/** Mixed letters, never the word itself (when its letters allow it). Spaces stay in place. */
export function scramble(word: string, r: Rand): string {
  return word.split(' ').map(w => {
    for (let i = 0; i < 20; i++) {
      const s = shuffled(Array.from(w), r).join('')
      if (s !== w) return s
    }
    return w
  }).join(' ')
}

/** Words hidden left-to-right and top-to-bottom only (young readers), the rest filled with letters. */
export function makeWordSearch(words: string[], r: Rand, size = 10): { grid: string[][]; size: number; placed: string[]; cells: Record<string, number[]> } {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''))
  const placed: string[] = []
  const cells: Record<string, number[]> = {} // word → its cells (y * size + x), first letter first
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    const letters = word.toLowerCase().replace(/[^a-z]/g, '')
    if (letters.length < 2 || letters.length > size) continue
    for (let t = 0; t < 200; t++) {
      const down = r() < 0.5
      const x = Math.floor(r() * (down ? size : size - letters.length + 1))
      const y = Math.floor(r() * (down ? size - letters.length + 1 : size))
      const at = (i: number) => [down ? y + i : y, down ? x : x + i]
      if (!Array.from(letters).every((c, i) => { const [cy, cx] = at(i); return !grid[cy][cx] || grid[cy][cx] === c })) continue
      Array.from(letters).forEach((c, i) => { const [cy, cx] = at(i); grid[cy][cx] = c })
      placed.push(word)
      cells[word] = Array.from(letters, (_, i) => { const [cy, cx] = at(i); return cy * size + cx })
      break
    }
  }
  const abc = 'abcdefghijklmnoprstuvwy'
  for (const row of grid) for (let x = 0; x < size; x++) if (!row[x]) row[x] = abc[Math.floor(r() * abc.length)]
  return { grid, size, placed, cells }
}

/** "I like pizza." → its words in a mixed order (never the right one, when it can be avoided). */
export function mixWords(sentence: string, r: Rand): string[] {
  const parts = sentence.trim().split(/\s+/)
  for (let i = 0; i < 20; i++) {
    const s = shuffled(parts, r)
    if (s.join(' ') !== parts.join(' ')) return s
  }
  return parts
}
