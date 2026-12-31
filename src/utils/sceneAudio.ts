import { audioKey } from '@/utils/audioKey'
import { playAudioSrc, stopAudio } from '@/utils/audioPlayer'
import { nameParts } from '@/data/step7/lines'
import type { Speaker } from '@/data/step7/types'

const MUTE_KEY = 'smalltalk_muted' // same key as hooks/useMute

/** URL of a scene line in its speaker's voice — same formula as scripts/generate-scene-audio.mjs. */
export function sceneAudioUrl(speaker: Speaker, text: string): string {
  return `/audio/scenes/${audioKey(text, `scene-${speaker}`)}.mp3`
}

function muted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === 'true' } catch { return false }
}

/** Say a scene line and resolve when it has finished (immediately when muted). */
export function sayLine(speaker: Speaker, text: string): Promise<void> {
  if (muted()) return Promise.resolve()
  return playAudioSrc(sceneAudioUrl(speaker, text), `${speaker}: ${text}`)
}

/**
 * Says a name the child typed (owner, 30.12: "the principal says the name the student typed"). A typed name
 * can't be pre-recorded, so this one word uses the device's own English voice. Resolves when done
 * (or after a few seconds if the device has no speech), never hangs a chain.
 */
export function speakName(name: string): Promise<void> {
  if (muted() || typeof window === 'undefined' || !('speechSynthesis' in window) || !name.trim()) return Promise.resolve()
  stopAudio()
  return new Promise<void>(resolve => {
    let done = false
    const finish = () => { if (!done) { done = true; resolve() } }
    try {
      const synth = window.speechSynthesis
      synth.cancel()
      const u = new SpeechSynthesisUtterance(name)
      u.lang = 'en-US'
      u.rate = 0.9
      const en = synth.getVoices().find(v => v.lang?.toLowerCase().startsWith('en'))
      if (en) u.voice = en
      u.onend = finish
      u.onerror = finish
      synth.speak(u)
      setTimeout(finish, 2500 + name.length * 150)
    } catch { finish() }
  })
}

/** Says a line with {name} in it: the recorded parts in the speaker's voice, the name by the device. */
export async function sayNameLine(speaker: Speaker, text: string, name: string, alive: () => boolean = () => true): Promise<void> {
  for (const p of nameParts(text)) {
    if (!alive()) return
    await (p === null ? speakName(name) : sayLine(speaker, p))
  }
}

/** The recorded "and" before a list's last item (owner, 31.12: a spoken list says "and"). */
export const AND_WORD = 'and'

/** Says a list item by item in one voice, with "and" before the last item: "math, English and art". */
export async function sayList(speaker: Speaker, items: string[], alive: () => boolean = () => true): Promise<void> {
  for (let i = 0; i < items.length; i++) {
    if (!alive()) return
    if (i > 0 && i === items.length - 1) {
      await sayLine(speaker, AND_WORD)
      if (!alive()) return
    }
    await sayLine(speaker, items[i])
  }
}
