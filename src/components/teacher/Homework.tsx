'use client'
import { useEffect, useState } from 'react'
import { useActiveProfile } from '@/components/providers/ProfileProvider'
import type { Exercise } from '@/data/teacher/catalog'
import type { HomeworkView } from '@/lib/teacher'

export interface HomeworkItem extends HomeworkView { exercise: Exercise; tab?: string | null; href?: string; locked: boolean }
export interface WorksheetItem { id: string; title: string; emoji: string; kindHe: string; doneAt: string | null; score: number | null; total: number | null; locked: boolean }
export interface HomeworkData { className: string; items: HomeworkItem[]; worksheets: WorksheetItem[] }

const dueText = (h: HomeworkItem) => {
  if (!h.dueDay) return ''
  const date = `${Number(h.dueDay.slice(8))}.${Number(h.dueDay.slice(5, 7))}`
  return h.late ? `היה עד ${date}` : `עד ${date}`
}

/** One homework task the child can tap. `locked` = the family has no access to the app yet (→ pricing). */
export function HomeworkCard({ h }: { h: HomeworkItem }) {
  const body = (
    <>
      <span className="text-4xl leading-none flex-shrink-0" aria-hidden="true">{h.exercise.emoji}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-display font-bold text-lg text-gray-800 leading-tight"><bdi dir="ltr">{h.exercise.en}{h.tab && ` · ${h.tab}`}</bdi></span>
        <span className="block text-sm font-bold text-gray-500">{h.exercise.he}{h.dueDay && !h.doneAt && ` · ${dueText(h)}`}</span>
        {h.note && <span className="block text-sm font-bold text-indigo-700 mt-0.5">״{h.note}״</span>}
        {h.target > 1 && (
          <span className="flex gap-0.5 mt-1" role="img" aria-label={`${h.progress} מתוך ${h.target}`}>
            {Array.from({ length: h.target }, (_, i) => <span key={i} className={i < h.progress ? '' : 'grayscale opacity-30'}>⭐</span>)}
          </span>
        )}
      </span>
      {h.doneAt
        ? <span className="bg-green-100 text-green-900 font-black rounded-full px-3 py-1.5 text-sm">✓ סיימת!</span>
        : <span className={`font-black rounded-full px-4 py-2 text-sm whitespace-nowrap ${h.locked ? 'bg-gray-100 text-gray-600' : 'bg-green-700 text-white'}`}>{h.locked ? '🔒 במנוי' : 'מתחילים'}</span>}
    </>
  )
  const cls = `flex items-center gap-3 bg-white rounded-2xl border-2 px-4 py-3 ${h.doneAt ? 'border-green-200' : 'border-indigo-100'}`
  if (h.locked && !h.doneAt) return <a href="/pricing?reason=locked" className={`${cls} no-underline`}>{body}</a>
  return h.doneAt
    ? <div className={cls}>{body}</div>
    : <a href={h.href ?? h.path} className={`${cls} no-underline hover:border-primary active:scale-[.99] transition`}>{body}</a>
}

/** A worksheet from the teacher, solved on screen. */
export function WorksheetCard({ w }: { w: WorksheetItem }) {
  const body = (
    <>
      <span className="text-4xl leading-none flex-shrink-0" aria-hidden="true">{w.emoji}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-display font-bold text-lg text-gray-800 leading-tight"><bdi dir="ltr">{w.title}</bdi></span>
        <span className="block text-sm font-bold text-gray-500">דף עבודה · {w.kindHe}</span>
      </span>
      {w.doneAt
        ? <span className="bg-green-100 text-green-900 font-black rounded-full px-3 py-1.5 text-sm whitespace-nowrap">✓ {w.score}/{w.total}</span>
        : <span className={`font-black rounded-full px-4 py-2 text-sm whitespace-nowrap ${w.locked ? 'bg-gray-100 text-gray-600' : 'bg-indigo-600 text-white'}`}>{w.locked ? '🔒 במנוי' : 'לפתרון'}</span>}
    </>
  )
  const cls = `flex items-center gap-3 bg-white rounded-2xl border-2 px-4 py-3 no-underline ${w.doneAt ? 'border-green-200' : 'border-indigo-100 hover:border-primary active:scale-[.99] transition'}`
  if (w.doneAt) return <div className={cls}>{body}</div>
  return <a href={w.locked ? '/pricing?reason=locked' : `/homework/worksheet/${w.id}`} data-v={`ws-${w.title}`} className={cls}>{body}</a>
}

export function useHomework() {
  const { child, loading } = useActiveProfile()
  const [data, setData] = useState<HomeworkData | null | undefined>(undefined)
  const [pending, setPending] = useState<string | null>(null)
  useEffect(() => {
    if (loading) return
    if (!child) { setData(null); return }
    fetch('/api/homework', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(d => { setData(d?.homework ?? null); setPending(d?.pending ?? null) }).catch(() => setData(null))
  }, [child, loading])
  return { child, data, pending }
}

/** On the home screen: open homework from the teacher. Nothing is shown when there is none. */
export function HomeworkWidget() {
  const { child, data } = useHomework()
  const open = data?.items.filter(h => !h.doneAt) ?? []
  const sheets = data?.worksheets.filter(w => !w.doneAt) ?? []
  if (!child || !data || open.length + sheets.length === 0) return null
  return (
    <section data-v="homework-widget" className="max-w-xl mx-auto px-4 mt-4" dir="rtl" aria-label="שיעורי בית">
      <div className="bg-indigo-600 rounded-3xl p-4 shadow-lg">
        <div className="flex items-baseline justify-between gap-2 text-white mb-3">
          <h2 className="font-display font-bold text-xl">📝 שיעורי בית ל{child.displayName}</h2>
          <a href="/homework" className="text-white font-bold text-sm whitespace-nowrap">לכל המשימות</a>
        </div>
        <div className="flex flex-col gap-2">
          {sheets.slice(0, 2).map(w => <WorksheetCard key={w.id} w={w} />)}
          {open.slice(0, Math.max(1, 3 - Math.min(2, sheets.length))).map(h => <HomeworkCard key={h.id} h={h} />)}
        </div>
      </div>
    </section>
  )
}
