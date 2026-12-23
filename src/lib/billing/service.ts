import type { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { paywallEnabled } from '@/lib/entitlements'
import { quoteParent, quoteTeacher, quoteTeacherSeats, isTeacherPlan, TEACHER_SEAT_TIERS, toShekels, CLASS_DISCOUNT_PERCENT, TEACHERS_ENABLED, type Plan, type Quote } from './plans'
import {
  hasAccess, extendPeriod, refFor, findRef, readNotice, amountMatches, newClassCode, field, str,
} from './policy'
import { isAdminEmail } from '@/lib/adminEmails'
import { createPaymentLink, notifyOwner, updateDirectDebit, type DirectDebitRef } from './make'

const ils = (agorot: number) => `₪${toShekels(agorot)}`

// ── Quotes ───────────────────────────────────────────────────────────────────

/** Does this teacher's class currently give its students the discount? */
async function teacherIsPaying(teacherId: string): Promise<boolean> {
  const sub = await db.subscription.findUnique({ where: { userId: teacherId } })
  return !!sub && isTeacherPlan(sub.plan) && hasAccess(sub)
}

/** Children of this parent that sit in the class of a paying teacher. */
async function discountedChildren(userId: string): Promise<number> {
  if (!TEACHERS_ENABLED || CLASS_DISCOUNT_PERCENT === 0) return 0
  const members = await db.classMember.findMany({
    where: { child: { userId } },
    select: { classroom: { select: { teacherId: true } } },
  })
  let n = 0
  for (const m of members) if (await teacherIsPaying(m.classroom.teacherId)) n++
  return n
}

/**
 * Price for this account. `chosenTier` undefined = the tier on the subscription (or the lowest that fits).
 * The teacher discount is decided when the family first pays and then stays (sub.discountedSeats), so joining or
 * leaving a class later never changes what Grow charges.
 */
export async function quoteFor(userId: string, plan: Plan, chosenTier?: number): Promise<Quote> {
  const sub = await db.subscription.findUnique({ where: { userId } })
  if (plan === 'teacher') return quoteTeacher()
  if (plan === 'teacher_seats') return quoteTeacherSeats(chosenTier ?? (sub?.plan === 'teacher_seats' ? sub.tierChosen : 0))
  const seats = await db.childProfile.count({ where: { userId } })
  const chosen = chosenTier ?? sub?.tierChosen ?? 0
  const live = !!sub && sub.plan === 'parent' && sub.status !== 'canceled' && hasAccess(sub)
  return quoteParent(seats, live ? sub.discountedSeats : await discountedChildren(userId), chosen)
}

// ── Checkout ─────────────────────────────────────────────────────────────────

export class BillingError extends Error {}

export async function startCheckout(opts: { userId: string; plan: Plan; phone: string; origin: string; tier?: number }) {
  if (isTeacherPlan(opts.plan) && !TEACHERS_ENABLED) throw new BillingError('teachers_off')
  const user = await db.user.findUnique({ where: { id: opts.userId }, include: { subscription: true } })
  if (!user) throw new BillingError('no_user')
  if (user.subscription && user.subscription.status !== 'canceled' && hasAccess(user.subscription)) {
    throw new BillingError('already_subscribed')
  }

  const q = await quoteFor(user.id, opts.plan, opts.tier ?? 0)
  const checkout = await db.billingCheckout.create({
    data: {
      userId: user.id, plan: q.plan, tierChosen: Math.max(0, q.tierIndex), seats: q.seats, discountedSeats: q.discountedSeats,
      firstAmount: q.firstAmount, monthlyAmount: q.monthlyAmount, phone: opts.phone,
    },
  })

  const productName = q.plan === 'teacher' ? 'Small Talk — מנוי מורה'
    : q.plan === 'teacher_seats' ? `Small Talk — מנוי מורה לתלמידים (${q.tier})`
    : `Small Talk — מנוי משפחתי (${q.tier}${q.discountedSeats ? ', הנחת כיתה' : ''})`

  return createPaymentLink({
    ref: refFor(checkout.id),
    plan: q.plan,
    title: 'Small Talk — מנוי חודשי',
    productName,
    // The link charges the (half-price) first month; right after it, the site raises the
    // standing order to the monthly price through Grow's updateDirectDebit.
    price: toShekels(q.firstAmount),
    monthlyAmount: toShekels(q.monthlyAmount),
    fullName: growFullName(user.name),
    phone: opts.phone,
    email: user.email,
    successUrl: `${opts.origin}/pricing?success=1`,
  })
}

/**
 * Grow's payment page rejects a pre-filled name that isn't a plain "first last" name (found on the
 * production account: 427 pageFieldSettings[fullName]). Keep letters only; send it only when it has at
 * least two words of 2+ letters, otherwise leave it empty so the payer types their name on Grow's page.
 */
export function growFullName(name: string | null | undefined): string {
  const clean = (name ?? '').normalize('NFC').replace(/[^A-Za-zÀ-ɏא-ת\s'-]/g, ' ').replace(/\s+/g, ' ').trim()
  const words = clean.split(' ').filter(w => w.replace(/['-]/g, '').length >= 2)
  return words.length >= 2 ? words.slice(0, 4).join(' ') : ''
}

// ── Owner tasks (manual steps on the Grow website) ───────────────────────────

async function addTask(t: { userId?: string | null; subscriptionId?: string | null; kind: string; title: string; details: string }) {
  const task = await db.billingTask.create({ data: { ...t, userId: t.userId ?? null, subscriptionId: t.subscriptionId ?? null } })
  await notifyOwner({ kind: t.kind, title: t.title, details: t.details })
  return task
}

function whoLine(s: { payerName: string | null; payerPhone: string | null; payerEmail: string | null; cardSuffix: string | null }) {
  return [s.payerName, s.payerPhone && `טלפון ${s.payerPhone}`, s.payerEmail, s.cardSuffix && `כרטיס ****${s.cardSuffix}`]
    .filter(Boolean).join(' · ')
}

/** A finished step, kept for the record (no email). */
async function logDone(t: { userId?: string | null; subscriptionId?: string | null; kind: string; title: string; details: string }) {
  await db.billingTask.create({
    data: { ...t, userId: t.userId ?? null, subscriptionId: t.subscriptionId ?? null, status: 'done', doneAt: new Date() },
  })
}

// ── Changing the standing order in Grow (via Make → updateDirectDebit) ───────

type GrowIds = { growTransactionId: string | null; growTransactionToken: string | null; growAsmachta: string | null }

function ddRef(s: GrowIds): DirectDebitRef | null {
  return s.growTransactionId && s.growTransactionToken && s.growAsmachta
    ? { transactionId: s.growTransactionId, transactionToken: s.growTransactionToken, asmachta: s.growAsmachta }
    : null
}

/** New monthly amount in Grow. False = do it by hand (task). */
async function growSetAmount(s: GrowIds, agorot: number): Promise<boolean> {
  const ref = ddRef(s)
  return ref ? updateDirectDebit(ref, { sum: toShekels(agorot) }) : false
}

/** Cancel (2) or re-activate (1) the standing order in Grow. False = do it by hand (task). */
async function growSetStatus(s: GrowIds, status: 1 | 2): Promise<boolean> {
  const ref = ddRef(s)
  return ref ? updateDirectDebit(ref, { changeStatus: status }) : false
}

// ── Payment notices ──────────────────────────────────────────────────────────

type Json = Prisma.InputJsonValue

/** A transaction we've already recorded is ignored (Grow and Make both retry). */
async function seen(txnId: string | null) {
  return txnId ? !!(await db.billingEvent.findUnique({ where: { providerTxnId: txnId } })) : false
}

/**
 * First payment of a payment link (forwarded by Make scenario 2).
 * Returns what happened, for the HTTP response / logs.
 */
export async function handleFirstPayment(payload: unknown): Promise<string> {
  const n = readNotice(payload)
  if (await seen(n.txnId)) return 'duplicate'

  const ref = findRef(payload)
  const checkout = ref ? await db.billingCheckout.findUnique({ where: { id: ref } }) : null
  if (!checkout) {
    await db.billingEvent.create({ data: { kind: 'unmatched', amount: n.amount, providerTxnId: n.txnId, raw: payload as Json } })
    await addTask({
      kind: 'unmatched_payment',
      title: 'תשלום ב-Grow שלא זוהה באתר',
      details: `התקבל תשלום ${n.amount !== null ? ils(n.amount) : ''} מ-${[n.name, n.phone, n.email].filter(Boolean).join(' · ')} שלא שויך לחשבון. בדקו ב-Grow ובמסך הניהול.`,
    })
    return 'unmatched'
  }
  if (n.failed) {
    await db.billingEvent.create({ data: { userId: checkout.userId, kind: 'first_failed', amount: n.amount, providerTxnId: n.txnId, raw: payload as Json } })
    return 'failed'
  }

  const existing = await db.subscription.findUnique({ where: { userId: checkout.userId } })
  const currentPeriodEnd = extendPeriod(existing && hasAccess(existing) ? existing.currentPeriodEnd : null, n.paidAt)
  const data = {
    plan: checkout.plan,
    tierChosen: checkout.tierChosen,
    status: 'active',
    seats: checkout.seats,
    discountedSeats: checkout.discountedSeats,
    monthlyAmount: checkout.monthlyAmount,
    currentPeriodEnd,
    cancelAtPeriodEnd: false,
    canceledAt: null,
    failedAttempts: 0,
    payerName: n.name,
    payerPhone: n.phone ?? checkout.phone,
    payerEmail: n.email,
    cardSuffix: n.cardSuffix,
    growDirectDebitId: n.directDebitId,
    growTransactionId: n.transactionId,
    growTransactionToken: n.transactionToken,
    growAsmachta: n.asmachta,
  }
  const sub = await db.subscription.upsert({
    where: { userId: checkout.userId },
    create: { userId: checkout.userId, ...data },
    update: data,
  })
  await db.billingCheckout.update({ where: { id: checkout.id }, data: { status: 'paid', paidAt: new Date() } })
  await db.billingEvent.create({
    data: { userId: checkout.userId, subscriptionId: sub.id, kind: 'first_payment', amount: n.amount, providerTxnId: n.txnId, raw: payload as Json },
  })

  if (isTeacherPlan(checkout.plan)) await ensureClassroom(checkout.userId)

  // The link charged the discounted first month — from now on Grow must charge the full price.
  if (checkout.firstAmount !== checkout.monthlyAmount && !(await growSetAmount(sub, checkout.monthlyAmount))) {
    await addTask({
      userId: checkout.userId, subscriptionId: sub.id, kind: 'change_amount',
      title: 'להעלות את הוראת הקבע למחיר המלא',
      details: `${whoLine(sub)}: החודש הראשון חויב ב-${ils(checkout.firstAmount)}. שנו את הוראת הקבע ב-Grow ל-${ils(checkout.monthlyAmount)} לחודש.`,
    })
  }

  if (!amountMatches(n.amount, checkout.firstAmount) && !amountMatches(n.amount, checkout.monthlyAmount)) {
    await addTask({
      userId: checkout.userId, subscriptionId: sub.id, kind: 'unmatched_payment',
      title: 'סכום תשלום ראשון שונה מהצפוי',
      details: `${whoLine(sub)}: חויב ${n.amount !== null ? ils(n.amount) : '?'} במקום ${ils(checkout.firstAmount)}. המנוי הופעל — בדקו ב-Grow.`,
    })
  }
  return 'activated'
}

/** Which subscription does a recurring notice belong to? directDebitId first, then phone, then email. */
async function findSubForRecurring(n: ReturnType<typeof readNotice>) {
  if (n.directDebitId) {
    const byId = await db.subscription.findUnique({ where: { growDirectDebitId: n.directDebitId } })
    if (byId) return byId
  }
  for (const where of [n.phone && { payerPhone: n.phone }, n.email && { payerEmail: n.email }]) {
    if (!where) continue
    const subs = await db.subscription.findMany({ where: { ...where, growDirectDebitId: null } })
    if (subs.length === 1) return subs[0]
    const all = subs.length ? subs : await db.subscription.findMany({ where })
    if (all.length === 1) return all[0]
  }
  return null
}

/** Grow's recurring webhooks: a monthly charge succeeded (2nd month on) or failed. */
export async function handleRecurring(payload: unknown): Promise<string> {
  const n = readNotice(payload)
  const eventKey = n.failed
    ? `fail:${n.directDebitId ?? n.phone}:${n.attempts ?? 0}:${n.paidAt.toISOString().slice(0, 10)}`
    : n.txnId
  if (await seen(eventKey)) return 'duplicate'

  const sub = await findSubForRecurring(n)
  if (!sub) {
    await db.billingEvent.create({ data: { kind: 'unmatched', amount: n.amount, providerTxnId: eventKey, raw: payload as Json } })
    await addTask({
      kind: 'unmatched_payment',
      title: n.failed ? 'חיוב חודשי שנכשל — לא זוהה באתר' : 'חיוב חודשי ב-Grow שלא זוהה באתר',
      details: `${[n.name, n.phone, n.email].filter(Boolean).join(' · ')} — ${n.amount !== null ? ils(n.amount) : ''}. בדקו ב-Grow ובמסך הניהול.`,
    })
    return 'unmatched'
  }
  const learnId = !sub.growDirectDebitId && n.directDebitId ? { growDirectDebitId: n.directDebitId } : {}

  if (n.failed) {
    await db.subscription.update({
      where: { id: sub.id },
      data: { ...learnId, status: sub.status === 'canceled' ? 'canceled' : 'past_due', failedAttempts: n.attempts ?? sub.failedAttempts + 1 },
    })
    await db.billingEvent.create({ data: { userId: sub.userId, subscriptionId: sub.id, kind: 'recurring_failed', amount: n.amount, providerTxnId: eventKey, raw: payload as Json } })
    return 'failed'
  }

  await db.billingEvent.create({ data: { userId: sub.userId, subscriptionId: sub.id, kind: 'recurring', amount: n.amount, providerTxnId: eventKey, raw: payload as Json } })

  if (sub.status === 'canceled') {
    // The owner hasn't cancelled the standing order in Grow yet — the parent was charged after cancelling.
    await db.subscription.update({ where: { id: sub.id }, data: learnId })
    await addTask({
      userId: sub.userId, subscriptionId: sub.id, kind: 'refund_check',
      title: 'חיוב אחרי ביטול — לבטל ולהחזיר',
      details: `${whoLine(sub)} ביקש/ה לבטל, אבל Grow חייב ${n.amount !== null ? ils(n.amount) : ''}. בטלו את הוראת הקבע ב-Grow ושקלו החזר.`,
    })
    return 'charged_after_cancel'
  }

  const update: Prisma.SubscriptionUpdateInput = {
    ...learnId,
    status: 'active',
    failedAttempts: 0,
    currentPeriodEnd: extendPeriod(sub.currentPeriodEnd, n.paidAt),
    ...(n.cardSuffix ? { cardSuffix: n.cardSuffix } : {}),
  }
  if (n.amount !== null) update.monthlyAmount = n.amount
  await db.subscription.update({ where: { id: sub.id }, data: update })

  // The owner changed the amount in Grow → close the matching task and record the new seats.
  if ((sub.plan === 'parent' || sub.plan === 'teacher_seats') && n.amount !== null) {
    const q = await quoteFor(sub.userId, sub.plan)
    if (amountMatches(n.amount, q.monthlyAmount)) {
      await db.subscription.update({ where: { id: sub.id }, data: { seats: q.seats, discountedSeats: q.discountedSeats } })
      await db.billingTask.updateMany({ where: { subscriptionId: sub.id, kind: 'change_amount', status: 'open' }, data: { status: 'done', doneAt: new Date() } })
    }
  }
  return 'renewed'
}

// ── Changes made by the parent / teacher on our site ─────────────────────────

/**
 * After children / class membership change: if the monthly amount Grow charges no
 * longer matches the price, ask the owner to change it (one open task per subscription).
 */
export async function syncAmount(userId: string): Promise<void> {
  const sub = await db.subscription.findUnique({ where: { userId } })
  if (!sub || (sub.plan !== 'parent' && sub.plan !== 'teacher_seats') || sub.status === 'canceled' || !hasAccess(sub)) return
  // A free subscription the owner gave by hand (no standing order in Grow): nothing to change.
  if (sub.monthlyAmount === 0 && !sub.growTransactionId && !sub.growDirectDebitId) return

  const q = await quoteFor(userId, sub.plan)
  const open = await db.billingTask.findFirst({ where: { subscriptionId: sub.id, kind: 'change_amount', status: 'open' } })
  if (amountMatches(sub.monthlyAmount, q.monthlyAmount)) {
    if (open) await db.billingTask.update({ where: { id: open.id }, data: { status: 'done', doneAt: new Date() } })
    return
  }
  if (await growSetAmount(sub, q.monthlyAmount)) {
    await db.subscription.update({
      where: { id: sub.id },
      data: { monthlyAmount: q.monthlyAmount, seats: q.seats, discountedSeats: q.discountedSeats },
    })
    if (open) await db.billingTask.update({ where: { id: open.id }, data: { status: 'done', doneAt: new Date() } })
    await logDone({
      userId, subscriptionId: sub.id, kind: 'change_amount', title: 'סכום הוראת הקבע עודכן אוטומטית',
      details: `${whoLine(sub)}: ${ils(sub.monthlyAmount)} → ${ils(q.monthlyAmount)} לחודש.`,
    })
    return
  }
  const details = `${whoLine(sub)}: שנו את סכום הוראת הקבע ב-Grow מ-${ils(sub.monthlyAmount)} ל-${ils(q.monthlyAmount)} לחודש ` +
    `(${q.tier}${q.discountedSeats ? ', עם הנחת מורה' : ''}).`
  if (open) {
    await db.billingTask.update({ where: { id: open.id }, data: { details } })
  } else {
    await addTask({ userId, subscriptionId: sub.id, kind: 'change_amount', title: 'לשנות סכום הוראת קבע', details })
  }
}

export async function cancelSubscription(userId: string): Promise<void> {
  const sub = await db.subscription.findUnique({ where: { userId } })
  if (!sub || sub.status === 'canceled') return
  await db.subscription.update({ where: { id: sub.id }, data: { status: 'canceled', cancelAtPeriodEnd: true, canceledAt: new Date() } })
  await db.billingTask.updateMany({ where: { subscriptionId: sub.id, kind: 'change_amount', status: 'open' }, data: { status: 'done', doneAt: new Date() } })
  if (await growSetStatus(sub, 2)) {
    await logDone({
      userId, subscriptionId: sub.id, kind: 'cancel', title: 'הוראת קבע בוטלה אוטומטית ב-Grow',
      details: `${whoLine(sub)} ביטל/ה. הגישה נשארת עד ${sub.currentPeriodEnd.toLocaleDateString('he-IL')}.`,
    })
    return
  }
  await addTask({
    userId, subscriptionId: sub.id, kind: 'cancel',
    title: 'לבטל הוראת קבע ב-Grow',
    details: `${whoLine(sub)} (${isTeacherPlan(sub.plan) ? 'מורה' : 'הורה'}, ${ils(sub.monthlyAmount)} לחודש) ביקש/ה לבטל. ` +
      `בטלו את הוראת הקבע ב-Grow לפני ${sub.currentPeriodEnd.toLocaleDateString('he-IL')}. הגישה נשארת עד התאריך הזה.`,
  })
}

/** Undo a cancel — only while the owner hasn't cancelled it in Grow yet (task still open). */
export async function undoCancel(userId: string): Promise<boolean> {
  const sub = await db.subscription.findUnique({ where: { userId } })
  if (!sub || sub.status !== 'canceled' || !hasAccess(sub)) return false
  const open = await db.billingTask.findFirst({ where: { subscriptionId: sub.id, kind: 'cancel', status: 'open' } })
  if (open) {
    // Not cancelled in Grow yet — nothing to undo there.
    await db.billingTask.update({ where: { id: open.id }, data: { status: 'done', doneAt: new Date(), details: open.details + ' — בוטל על ידי המשתמש, אין צורך לבטל ב-Grow.' } })
  } else if (!(await growSetStatus(sub, 1))) {
    return false // cancelled in Grow and it can't be re-activated → subscribe again
  }
  await db.subscription.update({ where: { id: sub.id }, data: { status: 'active', cancelAtPeriodEnd: false, canceledAt: null } })
  return true
}

/** Before an account is deleted: a running standing order must be cancelled in Grow. */
export async function beforeAccountDelete(userId: string): Promise<void> {
  const sub = await db.subscription.findUnique({ where: { userId } })
  if (!sub || sub.status === 'canceled' || !hasAccess(sub)) return
  if (await growSetStatus(sub, 2)) {
    await logDone({ kind: 'cancel', title: 'חשבון נמחק — הוראת הקבע בוטלה אוטומטית', details: `${whoLine(sub)} (${ils(sub.monthlyAmount)} לחודש).` })
    return
  }
  await addTask({
    userId: null, subscriptionId: null, kind: 'cancel',
    title: 'חשבון נמחק — לבטל הוראת קבע ב-Grow',
    details: `${whoLine(sub)} מחק/ה את החשבון באתר. בטלו את הוראת הקבע (${ils(sub.monthlyAmount)} לחודש) ב-Grow מיד.`,
  })
}

// ── Classes ──────────────────────────────────────────────────────────────────

export async function ensureClassroom(teacherId: string) {
  const existing = await db.classroom.findUnique({ where: { teacherId } })
  if (existing) return existing
  const user = await db.user.findUnique({ where: { id: teacherId }, select: { name: true } })
  for (let i = 0; i < 5; i++) {
    try {
      return await db.classroom.create({ data: { teacherId, code: newClassCode(), name: (user?.name ? `התלמידים של ${user.name}` : 'התלמידים שלי').slice(0, 40) } })
    } catch (e) {
      if (i === 4) throw e // code collision — try another code
    }
  }
  throw new Error('unreachable')
}

/** Teachers see the class view when they pay for the teacher plan (admins always; everyone while the site is free). */
export async function canUseClass(userId: string): Promise<boolean> {
  if (!TEACHERS_ENABLED) return false
  if (!paywallEnabled()) return true
  if (await teacherIsPaying(userId)) return true
  const u = await db.user.findUnique({ where: { id: userId }, select: { role: true, email: true } })
  return !!u && (u.role === 'ADMIN' || isAdminEmail(u.email))
}

/** For the recurring webhook route: Grow's webhook key, wherever it sits in the payload. */
export const payloadWebhookKey = (p: unknown) => str(field(p, ['webhookKey', 'webhook_key']))

/** The parent picks another family tier (≥ what their children need), or a teacher another student package. */
export async function changeTier(userId: string, tier: number): Promise<boolean> {
  const sub = await db.subscription.findUnique({ where: { userId } })
  if (!sub || (sub.plan !== 'parent' && sub.plan !== 'teacher_seats') || sub.status === 'canceled' || !hasAccess(sub)) return false
  const t = Math.max(0, Math.min(2, Math.round(tier)))
  if (sub.plan === 'teacher_seats') {
    const n = await db.classMember.count({ where: { classroom: { teacherId: userId } } })
    if (n > TEACHER_SEAT_TIERS[t].upTo) return false // more students than the smaller package holds
    await db.subscription.update({ where: { id: sub.id }, data: { tierChosen: t, seats: TEACHER_SEAT_TIERS[t].upTo } })
    await syncAmount(userId)
    return true
  }
  const seats = await db.childProfile.count({ where: { userId } })
  await db.subscription.update({ where: { id: sub.id }, data: { tierChosen: t } })
  await syncAmount(userId) // new amount → Grow (task for the owner without the API)
  return quoteParent(seats, 0, t).tierIndex === t
}
