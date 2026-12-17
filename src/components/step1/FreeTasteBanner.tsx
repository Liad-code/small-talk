'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { HomeworkWidget } from '@/components/teacher/Homework'

/** The free taste (lib/freeTier.ts) — one link per free area. Keep in step with FREE_PREFIXES. */
const FREE_AREAS = [
  { href: '/step1', emoji: '🐣', step: 'שלב 1', title: 'אותיות ומילים', sub: 'חלק מכל מסלול' },
  { href: '/step3/grammar/has-have', emoji: '🙌', step: 'שלב 3', title: 'have / has', sub: 'יש לי / יש לו' },
  { href: '/step5/grammar/was-were', emoji: '⏪', step: 'שלב 5', title: 'was / were', sub: 'הייתי / היינו' },
  { href: '/step7/pizzeria', emoji: '🍕', step: 'שלב 7', title: "Tony's Pizza", sub: 'מזמינים פיצה' },
]

/**
 * Shown to signed-in families without a subscription: every free area, one tap away, and the way to
 * everything. `current` marks the area the child is in.
 */
export function FreeTasteBanner({ current = '/step1' }: { current?: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    fetch('/api/access/me', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(d => setShow(!!d && d.signedIn && !d.app)).catch(() => {})
  }, [])
  if (!show) return null
  return (
    <>
    <HomeworkWidget />
    <div className="max-w-xl mx-auto px-4 mt-4" dir="rtl">
      <div className="bg-gradient-to-l from-purple-500 to-indigo-500 text-white rounded-3xl px-4 sm:px-5 py-4 shadow-lg">
        <div className="font-display font-bold text-lg">🎁 התרגולים החינמיים שלכם</div>
        <p className="text-sm font-bold opacity-90 mt-0.5">טעימה מ-4 שלבים — בחרו מאיפה להתחיל:</p>
        <div className="grid grid-cols-2 gap-2 mt-3">
          {FREE_AREAS.map(a => {
            const here = a.href === current
            return (
              <Link
                key={a.href}
                href={a.href}
                aria-current={here ? 'page' : undefined}
                className={`no-underline rounded-2xl px-3 py-2 flex items-center gap-2 transition-transform active:scale-95 ${here ? 'bg-white text-indigo-700 ring-2 ring-yellow-300' : 'bg-white/15 text-white hover:bg-white/25'}`}
              >
                <span className="text-2xl leading-none" aria-hidden="true">{a.emoji}</span>
                <span className="min-w-0 leading-tight">
                  <span className={`block text-[11px] font-black ${here ? 'text-indigo-400' : 'opacity-80'}`}>{a.step}{here ? ' · אתם כאן' : ''}</span>
                  <span className="block font-black text-[14px] truncate" dir={/[a-z]/i.test(a.title) ? 'ltr' : 'rtl'} style={{ textAlign: 'right' }}>{a.title}</span>
                  <span className={`block text-[11px] font-bold truncate ${here ? 'text-indigo-400' : 'opacity-80'}`}>{a.sub}</span>
                </span>
              </Link>
            )
          })}
        </div>
        <p className="text-xs font-bold opacity-90 mt-3">כל התרגולים וכל 7 השלבים פתוחים במנוי.</p>
        <Link href="/pricing" className="inline-block mt-1.5 bg-white text-primary font-black text-sm rounded-full px-4 py-1.5 no-underline">לכל התוכנית — מ-₪39 לחודש ←</Link>
      </div>
    </div>
    </>
  )
}
