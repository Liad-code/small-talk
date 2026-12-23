import { db } from '@/lib/db'
import { normalizeCode } from '@/lib/billing/policy'
import { syncAmount } from '@/lib/billing/service'
import { classPlan } from '@/lib/sponsor'
import { MAX_STUDENTS } from '@/lib/teacher'

/**
 * Joining a teacher, in two steps that can't be passed on:
 * 1. the teacher makes a personal invite for one student — the link works once;
 * 2. the family uses it → a join request; the child is in the class only after the teacher approves.
 */
export const INVITE_DAYS = 14
export const MAX_OPEN_INVITES = 30
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O, 1/I
const DAY_MS = 86_400_000

function newInviteCode(): string {
  const bytes = new Uint8Array(8)
  globalThis.crypto.getRandomValues(bytes)
  return Array.from(bytes, b => CHARS[b % CHARS.length]).join('')
}

export async function createInvite(classroomId: string, label: string | null) {
  const open = await db.classInvite.count({ where: { classroomId, usedAt: null, expiresAt: { gt: new Date() } } })
  if (open >= MAX_OPEN_INVITES) return null
  for (let i = 0; i < 5; i++) {
    try {
      return await db.classInvite.create({
        data: { classroomId, label, code: newInviteCode(), expiresAt: new Date(Date.now() + INVITE_DAYS * DAY_MS) },
      })
    } catch { /* code taken — try another */ }
  }
  return null
}

export type InviteLookup =
  | { ok: true; invite: { id: string; classroomId: string }; className: string }
  | { ok: false; reason: 'not_found' | 'used' | 'expired' | 'old_code' }

/** What a typed / opened code is. The old class codes are refused on purpose: anyone could pass them on. */
export async function lookupInvite(raw: unknown): Promise<InviteLookup> {
  const code = normalizeCode(raw)
  if (code.length < 4) return { ok: false, reason: 'not_found' }
  const inv = await db.classInvite.findUnique({ where: { code }, include: { classroom: { select: { name: true } } } })
  if (!inv) {
    const old = await db.classroom.findUnique({ where: { code }, select: { id: true } })
    return { ok: false, reason: old ? 'old_code' : 'not_found' }
  }
  if (inv.usedAt) return { ok: false, reason: 'used' }
  if (inv.expiresAt < new Date()) return { ok: false, reason: 'expired' }
  return { ok: true, invite: { id: inv.id, classroomId: inv.classroomId }, className: inv.classroom.name }
}

async function classIsFull(classroomId: string, teacherId: string) {
  const plan = await classPlan(teacherId)
  return (await db.classMember.count({ where: { classroomId } })) >= (plan?.places ?? MAX_STUDENTS)
}

/**
 * The family asks to join. The invite is spent at once (atomically: two people opening the same
 * forwarded link can't both use it). Returns the request, or why not.
 */
export async function requestToJoin(userId: string, childId: string, code: unknown) {
  const child = await db.childProfile.findFirst({ where: { id: childId, userId }, select: { id: true } })
  if (!child) return { error: 'not_found' as const }
  const found = await lookupInvite(code)
  if (!found.ok) return { error: found.reason }
  const classroom = await db.classroom.findUnique({ where: { id: found.invite.classroomId }, select: { id: true, teacherId: true, name: true } })
  if (!classroom) return { error: 'not_found' as const }
  if (classroom.teacherId === userId) return { error: 'own_class' as const }
  const current = await db.classMember.findUnique({ where: { childProfileId: child.id }, select: { classroomId: true } })
  if (current?.classroomId === classroom.id) return { error: 'already_member' as const }
  if (await classIsFull(classroom.id, classroom.teacherId)) return { error: 'class_full' as const }

  const spent = await db.classInvite.updateMany({ where: { id: found.invite.id, usedAt: null }, data: { usedAt: new Date() } })
  if (!spent.count) return { error: 'used' as const }
  // one open request per child: a new one replaces the old
  await db.joinRequest.deleteMany({ where: { childProfileId: child.id, status: 'pending' } })
  const request = await db.joinRequest.create({ data: { classroomId: classroom.id, inviteId: found.invite.id, childProfileId: child.id } })
  return { request, className: classroom.name }
}

/** The teacher approves or turns down a request. Approving moves the child into the class. */
export async function decideRequest(teacherId: string, requestId: string, approve: boolean) {
  const req = await db.joinRequest.findFirst({
    where: { id: requestId, status: 'pending', classroom: { teacherId } },
    include: { child: { select: { userId: true } } },
  })
  if (!req) return { error: 'not_found' as const }
  if (!approve) {
    await db.joinRequest.update({ where: { id: req.id }, data: { status: 'rejected', decidedAt: new Date() } })
    return { ok: true as const }
  }
  if (await classIsFull(req.classroomId, teacherId)) return { error: 'class_full' as const }
  // A new membership, not an update: the previous teacher's homework and notes must not move along.
  await db.$transaction([
    db.classMember.deleteMany({ where: { childProfileId: req.childProfileId } }),
    db.classMember.create({ data: { childProfileId: req.childProfileId, classroomId: req.classroomId } }),
    db.joinRequest.update({ where: { id: req.id }, data: { status: 'approved', decidedAt: new Date() } }),
  ])
  await syncAmount(req.child.userId)
  return { ok: true as const }
}

/** The teacher's side: open invites + requests waiting for a decision. */
export async function pendingForClass(classroomId: string) {
  const [invites, requests] = await Promise.all([
    db.classInvite.findMany({
      where: { classroomId, usedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, code: true, label: true, expiresAt: true },
    }),
    db.joinRequest.findMany({
      where: { classroomId, status: 'pending' },
      orderBy: { createdAt: 'asc' },
      select: { id: true, createdAt: true, child: { select: { displayName: true, avatar: true } }, invite: { select: { label: true } } },
    }),
  ])
  return {
    invites,
    requests: requests.map(r => ({ id: r.id, createdAt: r.createdAt, displayName: r.child.displayName, avatar: r.child.avatar, inviteLabel: r.invite?.label ?? null })),
  }
}
