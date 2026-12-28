import { NextResponse } from 'next/server'
import { getActiveChild, getSessionUserId } from '@/lib/children'
import { homeworkForChild, pendingClassFor } from '@/lib/teacher'
import { kindById, topicById } from '@/data/teacher/worksheetTopics'
import { getAccess } from '@/lib/access'
import { exerciseByPath, exerciseHref, tabLabel } from '@/data/teacher/catalog'

export const dynamic = 'force-dynamic'

/** The active child's homework. `locked` = the family has no access to the app (no subscription, no teacher place). */
export async function GET() {
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const child = await getActiveChild(userId)
  const hw = child ? await homeworkForChild(child.id) : null
  if (!child || !hw) {
    return NextResponse.json({ child: child && { displayName: child.displayName }, homework: null, pending: child ? await pendingClassFor(child.id) : null })
  }
  const { app } = await getAccess()
  return NextResponse.json({
    child: { displayName: child.displayName, avatar: child.avatar },
    homework: {
      className: hw.className,
      items: hw.items.flatMap(h => {
        const exercise = exerciseByPath(h.path)
        if (!exercise) return []
        const locked = !h.doneAt && !app
        return [{ ...h, exercise, tab: tabLabel(h.path), href: exerciseHref(h.path), locked }]
      }),
      worksheets: hw.worksheets.flatMap(w => {
        const topic = topicById(w.topicId), kind = kindById(w.kind)
        if (!topic || !kind) return []
        return [{ ...w, title: topic.en, emoji: topic.emoji, kindHe: kind.he, locked: !w.doneAt && !app }]
      }),
    },
  })
}
