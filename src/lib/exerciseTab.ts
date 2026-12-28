'use client'
import { useEffect } from 'react'
import { EXERCISE_TABS } from '@/data/teacher/exerciseTabs'

/**
 * The exercise tab open on a topic page right now ("ex3"), so a star earned there is reported as
 * "/step2/grammar/pronouns#ex3" — homework can name a single exercise (owner, 28.12).
 */
let current: string | null = null
export const currentExerciseTab = () => current

/** Call once in a topic page: opens the tab a homework link asks for (?ex=ex3) and tracks the open tab. */
export function useExerciseTab<T extends string>(tab: T, setTab: (t: T) => void) {
  useEffect(() => {
    const ex = new URLSearchParams(window.location.search).get('ex')
    const page = window.location.pathname.replace(/\/+$/, '')
    if (ex && EXERCISE_TABS[page]?.some(t => t.id === ex)) setTab(ex as T)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    current = tab === 'learn' ? null : tab
    return () => { current = null }
  }, [tab])
}
