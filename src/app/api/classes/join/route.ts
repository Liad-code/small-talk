import { NextResponse } from 'next/server'
import { TEACHERS_ENABLED } from '@/lib/billing/plans'
import { z } from 'zod'
import { rateLimit, TOO_MANY } from '@/lib/rateLimit'
import { db } from '@/lib/db'
import { getSessionUserId } from '@/lib/children'
import { normalizeCode } from '@/lib/billing/policy'
import { syncAmount } from '@/lib/billing/service'
import { MAX_STUDENTS } from '@/lib/teacher'
import { classPlan } from '@/lib/sponsor'

export const dynamic = 'force-dynamic'

/** Whose code is it? Shown before joining, so the parent can see it's the right teacher. */
export async function GET(req: Request) {
  if (!rateLimit(req, 'class-join', 12, 10 * 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  if (!(await getSessionUserId())) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const code = normalizeCode(new URL(req.url).searchParams.get('code'))
  const classroom = code.length >= 4 ? await db.classroom.findUnique({ where: { code }, select: { name: true } }) : null
  return classroom ? NextResponse.json({ classroom }) : NextResponse.json({ error: 'bad_code' }, { status: 404 })
}

const schema = z.object({ childId: z.string().min(1).max(40), code: z.string().min(4).max(20) })

/**
 * A parent enters the teacher's code for one of their children: the child joins
 * the class; the teacher sees the profile name + learning activity and can give homework.
 */
export async function POST(req: Request) {
  // Strict limit: codes are short, so guessing must be slow.
  if (!rateLimit(req, 'class-join', 12, 10 * 60_000)) return NextResponse.json(TOO_MANY, { status: 429 })
  if (!TEACHERS_ENABLED) return NextResponse.json({ error: 'teachers_off' }, { status: 404 })
  const userId = await getSessionUserId()
  if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = schema.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const child = await db.childProfile.findFirst({ where: { id: body.data.childId, userId }, select: { id: true } })
  if (!child) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const classroom = await db.classroom.findUnique({ where: { code: normalizeCode(body.data.code) } })
  if (!classroom) return NextResponse.json({ error: 'bad_code' }, { status: 404 })

  const current = await db.classMember.findUnique({ where: { childProfileId: child.id }, select: { classroomId: true } })
  if (current?.classroomId !== classroom.id) {
    const plan = await classPlan(classroom.teacherId)
    if ((await db.classMember.count({ where: { classroomId: classroom.id } })) >= (plan?.places ?? MAX_STUDENTS)) {
      return NextResponse.json({ error: 'class_full' }, { status: 409 })
    }
    // A new membership, not an update: the previous teacher's homework and notes must not move along.
    await db.$transaction([
      db.classMember.deleteMany({ where: { childProfileId: child.id } }),
      db.classMember.create({ data: { childProfileId: child.id, classroomId: classroom.id } }),
    ])
  }
  await syncAmount(userId)
  return NextResponse.json({ classroom: { name: classroom.name, code: classroom.code } })
}
