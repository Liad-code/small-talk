import { NextResponse } from 'next/server'
import { getActiveChild, getSessionUserId } from '@/lib/children'
import { FREE_HOMEWORK, homeworkForChild } from '@/lib/teacher'
import { getAccess } from '@/lib/access'
import { exerciseByPath } from '@/data/teacher/catalog'

export const dynamic = 'force-dynamic'

/** The active child's homework. `locked` = beyond the open tasks a family without a subscription gets. */
export async function GET() {
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const child = await getActiveChild(userId)
  const hw = child ? await homeworkForChild(child.id) : null
  if (!child || !hw) return NextResponse.json({ child: child && { displayName: child.displayName }, homework: null })
  const { app } = await getAccess()
  let open = 0
  return NextResponse.json({
    child: { displayName: child.displayName, avatar: child.avatar },
    homework: {
      className: hw.className,
      items: hw.items.flatMap(h => {
        const exercise = exerciseByPath(h.path)
        if (!exercise) return []
        const locked = !h.doneAt && ++open > FREE_HOMEWORK && !app
        return [{ ...h, exercise, locked }]
      }),
    },
  })
}
