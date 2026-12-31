import type { Scene, SceneBundle, Speaker } from './types'

/** Where a typed name goes in a line: "Welcome, {name}! Which grade are you in?" (owner, 30.12). */
export const NAME_SLOT = '{name}'

/**
 * A line with {name}, cut into its recorded parts; null marks where the name is spoken.
 * "Welcome, {name}! Which grade are you in?" → ['Welcome,', null, 'Which grade are you in?'].
 * Punctuation right after the name stays in the bubble only (nothing to record).
 */
export function nameParts(text: string): (string | null)[] {
  const out: (string | null)[] = []
  text.split(NAME_SLOT).forEach((part, i) => {
    if (i > 0) out.push(null)
    const t = (i > 0 ? part.replace(/^[\s!.,?;:]+/, '') : part).trim()
    if (t) out.push(t)
  })
  return out
}

/** A line's text for the bubble, with the child's name in it. */
export const fillName = (text: string, name: string | undefined) => text.split(NAME_SLOT).join(name ?? '')

/**
 * What the character says for one chosen item when repeating the order (recorded in the
 * character's voice): a "pick several" item's word, or a single answer's label.
 */
export function recapItem(scene: Scene, slot: string, value: string): string {
  for (const s of scene.steps) {
    const m = s.multi?.slot === slot ? s.multi.options.find(o => o.value === value) : undefined
    if (m) return m.say
    const o = s.options.find(o => o.pick?.slot === slot && o.pick.value === value)
    if (o) return o.label ?? value
  }
  return value
}

/**
 * The values chosen in a slot, in menu order ("pick several" answers are stored sorted, for comparing):
 * so the waiter repeats — and the bill lists — the items in the order the menu shows them.
 */
export function slotValues(scene: Scene, slot: string, stored: string | undefined): string[] {
  const values = (stored ?? '').split(',').filter(v => v && v !== 'none')
  const menu = scene.steps.flatMap(s => [
    ...(s.multi?.slot === slot ? s.multi.options.map(o => o.value) : []),
    ...s.options.filter(o => o.pick?.slot === slot).map(o => o.pick!.value),
  ])
  const at = (v: string) => { const i = menu.indexOf(v); return i < 0 ? menu.length : i }
  return [...values].sort((a, b) => at(a) - at(b))
}

/** Every item a recap could say for these slots. */
function recapItems(scene: Scene, slots: string[]): string[] {
  const out: string[] = []
  for (const s of scene.steps) {
    if (s.multi && slots.includes(s.multi.slot)) out.push(...s.multi.options.map(o => o.say))
    for (const o of s.options) if (o.pick && slots.includes(o.pick.slot) && o.pick.value !== 'none') out.push(o.label ?? o.pick.value)
  }
  return out
}

/**
 * Every recorded line of a scene + its story, with its speaker — what
 * scripts/generate-scene-audio.mjs records. The character's lines use the
 * scene's character voice; the child's lines (and the role-swap customer) the
 * kid voice. Duplicates (same speaker + text) are one recording. Lines with
 * {name} are recorded in parts around the name.
 */
export function bundleLines({ scene, story }: SceneBundle): { speaker: Speaker; text: string }[] {
  const char = scene.character.speaker
  const out: { speaker: Speaker; text: string }[] = []
  const add = (speaker: Speaker, text: string) => {
    for (const p of nameParts(text)) if (p) out.push({ speaker, text: p })
  }
  for (const s of scene.steps) {
    add(char, s.ask)
    for (const o of s.options) {
      add('kid', o.say)
      if (o.reaction) add(char, o.reaction)
      if (o.reply) add(char, o.reply)
    }
    if (s.multi) {
      for (const o of s.multi.options) add('kid', o.say)
      if (s.multi.closer) add('kid', s.multi.closer)
      if (s.multi.lead) add('kid', s.multi.lead)
    }
    if (s.nameInput) add('kid', s.nameInput.lead)
    if (s.recap) {
      for (const t of recapItems(scene, s.recap.slots)) add(char, t)
      add(char, s.recap.outro)
    }
  }
  // the spoken "and" before a list's last item (sayList): the child's voice for any pick-several, the character's for a recap
  if (scene.steps.some(s => s.multi) || story?.nodes.some(n => n.pick)) add('kid', 'and')
  if (scene.steps.some(s => s.recap)) add(char, 'and')
  add(char, scene.lines.farewell)
  add('kid', scene.lines.makeRight)
  add('kid', scene.lines.makeWrong)
  for (const p of scene.phrases) add(p.speaker, p.en)

  for (const n of story?.nodes ?? []) {
    for (const l of n.lines) out.push({ speaker: char, text: l.text })
    for (const c of n.choices ?? []) {
      out.push({ speaker: 'kid', text: c.say })
      if (c.reply) out.push({ speaker: char, text: c.reply.text })
      if (c.silly) out.push({ speaker: char, text: c.silly.text })
    }
    if (n.event && n.event !== 'oven') out.push({ speaker: char, text: n.event.doneLine.text })
    if (n.pick) {
      for (const o of n.pick.options) out.push({ speaker: 'kid', text: o.say })
      out.push({ speaker: 'kid', text: n.pick.closer })
      if (n.pick.reply) out.push({ speaker: char, text: n.pick.reply.text })
    }
  }
  if (story?.soldOut) out.push({ speaker: char, text: story.soldOut.text })
  for (const l of Object.values(story?.oven ?? {})) out.push({ speaker: char, text: l.text })

  const seen = new Set<string>()
  return out.filter(l => {
    const k = `${l.speaker}|${l.text.trim().toLowerCase()}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}
