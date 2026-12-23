'use client'
import { useState } from 'react'
import { timeAgo } from '@/components/teacher/bits'

export interface Invite { id: string; code: string; label: string | null; expiresAt: string }
export interface JoinReq { id: string; createdAt: string; displayName: string; avatar: string; inviteLabel: string | null }

const json = { 'content-type': 'application/json' }
const linkOf = (code: string) => `${window.location.origin}/join/${code}`

function shareText(inv: Invite, className: string) {
  const who = inv.label ? ` ל${inv.label}` : ''
  return `היי! זו הזמנה אישית${who} לתרגל איתי אנגלית ב-Small Talk, גם בין השיעורים 👩‍🏫\n${linkOf(inv.code)}\n\n` +
    `הקישור אישי ועובד פעם אחת בלבד. אחרי ההרשמה אאשר את החיבור, ואז אראה את ההתקדמות ואוכל לתת שיעורי בית.\n— ${className}`
}

/**
 * The class card: its name, a personal invite for each new student (single-use, so it can't be
 * passed on), the invites still waiting, and the join requests the teacher must approve.
 */
export function InvitePanel({ className, invites, requests, onRename, onChange }: {
  className: string; invites: Invite[]; requests: JoinReq[]; onRename: (n: string) => void; onChange: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(className)
  const [label, setLabel] = useState('')
  const [busy, setBusy] = useState(false)
  const [fresh, setFresh] = useState<Invite | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function create() {
    if (busy) return
    setBusy(true)
    setError(null)
    const r = await fetch('/api/teacher/invites', { method: 'POST', headers: json, body: JSON.stringify({ label: label.trim() || undefined }) }).catch(() => null)
    setBusy(false)
    if (!r?.ok) { setError(r?.status === 409 ? 'יש יותר מדי הזמנות פתוחות. בטלו כמה מהן ונסו שוב.' : 'לא הצלחנו ליצור הזמנה. נסו שוב.'); return }
    setFresh((await r.json()).invite)
    setLabel('')
    onChange()
  }
  const share = (inv: Invite) => window.open(`https://wa.me/?text=${encodeURIComponent(shareText(inv, className))}`, '_blank', 'noopener')
  const copy = (inv: Invite) => navigator.clipboard?.writeText(linkOf(inv.code)).then(() => { setCopied(inv.id); setTimeout(() => setCopied(null), 1800) }).catch(() => {})
  async function cancel(inv: Invite) {
    if (!confirm('לבטל את ההזמנה? הקישור יפסיק לעבוד.')) return
    await fetch(`/api/teacher/invites?id=${encodeURIComponent(inv.id)}`, { method: 'DELETE' })
    if (fresh?.id === inv.id) setFresh(null)
    onChange()
  }
  async function decide(req: JoinReq, approve: boolean) {
    if (busy) return
    if (!approve && !confirm(`לדחות את הבקשה של ${req.displayName}?`)) return
    setBusy(true)
    setError(null)
    const r = await fetch('/api/teacher/requests', { method: 'POST', headers: json, body: JSON.stringify({ id: req.id, approve }) }).catch(() => null)
    setBusy(false)
    if (!r?.ok) setError(r?.status === 409 ? 'אין מקום פנוי בחבילה. הגדילו את החבילה או הסירו תלמיד, ואז אשרו.' : 'הפעולה לא הצליחה. נסו שוב.')
    onChange()
  }

  const btn = 'font-black rounded-2xl px-4 py-2.5 cursor-pointer active:scale-95 transition-transform'
  const others = invites.filter(i => i.id !== fresh?.id)

  return (
    <>
      {requests.length > 0 && (
        <section data-v="requests" className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-4 mb-4">
          <h2 className="font-display font-bold text-xl text-amber-900 mb-1">ממתינים לאישור שלכם</h2>
          <p className="text-sm font-bold text-amber-900/80 mb-3">תלמיד מצטרף רק אחרי שאתם מאשרים. אם אתם לא מכירים את השם, דחו את הבקשה.</p>
          <ul className="flex flex-col gap-2">
            {requests.map(r => (
              <li key={r.id} className="bg-white rounded-2xl px-3 py-2.5 flex items-center gap-3 flex-wrap">
                <span className="text-3xl leading-none" aria-hidden="true">{r.avatar}</span>
                <span className="flex-1 min-w-[8rem]">
                  <span className="block font-black text-gray-800">{r.displayName}</span>
                  <span className="block text-xs font-bold text-gray-500">{r.inviteLabel ? `מההזמנה ל${r.inviteLabel} · ` : ''}{timeAgo(r.createdAt)}</span>
                </span>
                <button data-v={`approve-${r.displayName}`} disabled={busy} onClick={() => decide(r, true)} className={`${btn} bg-green-700 text-white disabled:opacity-50`}>אישור</button>
                <button data-v={`reject-${r.displayName}`} disabled={busy} onClick={() => decide(r, false)} className={`${btn} bg-white border-2 border-gray-200 text-gray-600 disabled:opacity-50`}>דחייה</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section data-v="code" className="bg-gradient-to-l from-indigo-600 to-purple-600 text-white rounded-3xl p-5 shadow-lg">
        <div className="flex items-center gap-2 text-sm font-bold">
          {editing ? (
            <form className="flex gap-2 flex-1" onSubmit={e => { e.preventDefault(); if (draft.trim()) onRename(draft.trim()); setEditing(false) }}>
              <input autoFocus value={draft} onChange={e => setDraft(e.target.value)} maxLength={40} aria-label="השם שהמשפחות רואות" className="flex-1 min-w-0 rounded-lg px-2 py-1 text-gray-800" />
              <button className="rounded-lg bg-white text-indigo-700 px-3 font-black cursor-pointer">שמירה</button>
            </form>
          ) : (
            <><span>{className}</span><button onClick={() => setEditing(true)} className="underline cursor-pointer p-1">שינוי שם</button></>
          )}
        </div>
        <h2 className="font-display font-bold text-2xl mt-1">הזמנת תלמיד</h2>
        <p className="text-sm font-bold text-white/85 mb-3">לכל תלמיד קישור אישי שעובד פעם אחת בלבד. אחרי שהמשפחה נרשמת, אתם מאשרים את החיבור.</p>
        <form className="flex gap-2 flex-wrap" onSubmit={e => { e.preventDefault(); create() }}>
          <input data-v="invite-label" value={label} onChange={e => setLabel(e.target.value)} maxLength={30} placeholder="שם התלמיד (לא חובה)" aria-label="שם התלמיד" className="flex-1 min-w-[10rem] rounded-2xl px-3 py-2.5 font-bold text-gray-800" />
          <button data-v="invite-new" disabled={busy} className={`${btn} bg-white text-indigo-700 disabled:opacity-60`}>{busy ? 'יוצרים…' : '➕ קישור חדש'}</button>
        </form>
        {fresh && (
          <div data-v="fresh-invite" className="bg-white/15 rounded-2xl p-3 mt-3">
            <div className="text-xs font-bold">{fresh.label ? `ההזמנה ל${fresh.label}` : 'ההזמנה החדשה'}</div>
            <div className="font-display font-black text-3xl tracking-[0.18em] leading-tight" dir="ltr">{fresh.code}</div>
            <div className="flex gap-2 mt-2">
              <button data-v="share" onClick={() => share(fresh)} className={`${btn} flex-1 bg-[#25D366] text-[#073b1c]`}>שליחה בוואטסאפ</button>
              <button onClick={() => copy(fresh)} className={`${btn} flex-1 bg-white text-indigo-700`}>{copied === fresh.id ? '✓ הועתק' : 'העתקת קישור'}</button>
            </div>
          </div>
        )}
      </section>

      {others.length > 0 && (
        <details data-v="open-invites" className="bg-white border-2 border-purple-100 rounded-2xl px-4 py-3 mt-3">
          <summary className="font-black text-gray-700 cursor-pointer">{others.length === 1 ? 'הזמנה אחת עוד לא נוצלה' : `${others.length} הזמנות עוד לא נוצלו`}</summary>
          <ul className="flex flex-col gap-2 mt-3">
            {others.map(i => (
              <li key={i.id} className="flex items-center gap-2 flex-wrap text-sm">
                <span className="font-display font-black tracking-widest text-gray-800" dir="ltr">{i.code}</span>
                <span className="flex-1 font-bold text-gray-500 min-w-[6rem]">{i.label ?? 'בלי שם'}</span>
                <button onClick={() => share(i)} className="font-bold text-green-800 underline cursor-pointer p-1">וואטסאפ</button>
                <button onClick={() => copy(i)} className="font-bold text-primary underline cursor-pointer p-1">{copied === i.id ? '✓ הועתק' : 'העתקה'}</button>
                <button onClick={() => cancel(i)} className="font-bold text-gray-500 underline cursor-pointer p-1">ביטול</button>
              </li>
            ))}
          </ul>
          <p className="text-xs font-bold text-gray-500 mt-2">הזמנה שלא נוצלה מפסיקה לעבוד אחרי 14 יום.</p>
        </details>
      )}
      {error && <p role="alert" className="bg-red-50 border-2 border-red-200 rounded-2xl px-4 py-3 mt-3 font-bold text-red-700 text-sm">{error}</p>}
    </>
  )
}
