'use client'
import Link from 'next/link'
import { useSession, signIn } from 'next-auth/react'
import { Header } from '@/components/layout/Header'
import { HomeworkCard, WorksheetCard, useHomework } from '@/components/teacher/Homework'

/** Everything the teacher gave the active child. Open to families without a subscription too. */
export default function HomeworkPage() {
  const { status } = useSession()
  const { child, data, pending } = useHomework()
  const open = data?.items.filter(h => !h.doneAt) ?? []
  const done = data?.items.filter(h => h.doneAt) ?? []
  const sheetsOpen = data?.worksheets.filter(w => !w.doneAt) ?? []
  const sheetsDone = data?.worksheets.filter(w => w.doneAt) ?? []

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-xl mx-auto px-4 py-8" dir="rtl">
        <h1 className="font-display text-3xl font-bold text-gray-800">📝 שיעורי בית</h1>
        {status === 'unauthenticated' ? (
          <div className="text-center py-12">
            <p className="font-bold text-gray-500 mb-4">כדי לראות את שיעורי הבית צריך להתחבר.</p>
            <button onClick={() => signIn('google')} className="btn-kid bg-primary">👤 התחברות עם Google</button>
          </div>
        ) : data === undefined ? (
          <p className="text-center font-bold text-gray-500 py-12">טוען...</p>
        ) : !child ? (
          <p className="font-bold text-gray-500 py-8">קודם בוחרים מי לומד. <Link href="/profiles" className="text-primary">לבחירת פרופיל</Link></p>
        ) : !data && pending ? (
          <p data-v="pending" className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-5 mt-4 font-bold text-amber-900">⏳ הבקשה להתחבר אל {pending} נשלחה. אחרי שהמורה יאשר, שיעורי הבית יופיעו כאן.</p>
        ) : !data ? (
          <p className="font-bold text-gray-500 py-8">{child.displayName} עוד לא מחובר/ת למורה. <Link href="/join" className="text-primary">יש לי קוד</Link></p>
        ) : (
          <>
            <p className="font-bold text-gray-500 mb-5">{child.displayName} · {data.className}</p>
            {open.length + sheetsOpen.length === 0 && <p className="bg-green-50 border-2 border-green-200 rounded-2xl p-5 text-center font-display font-bold text-xl text-green-900">אין משימות פתוחות. כל הכבוד! 🎉</p>}
            <div className="flex flex-col gap-2.5">
              {sheetsOpen.map(w => <WorksheetCard key={w.id} w={w} />)}
              {open.map(h => <HomeworkCard key={h.id} h={h} />)}
            </div>
            {(open.some(h => h.locked) || sheetsOpen.some(w => w.locked)) && (
              <p className="text-sm font-bold text-gray-500 mt-3">כדי לבצע את המשימות צריך מנוי. משפחות שהצטרפו דרך המורה מקבלות הנחה. <Link href="/pricing" className="text-primary">למחירים</Link></p>
            )}
            {done.length + sheetsDone.length > 0 && (
              <>
                <h2 className="font-display font-bold text-xl text-gray-700 mt-8 mb-3">הושלמו השבוע</h2>
                <div className="flex flex-col gap-2.5">
                  {sheetsDone.map(w => <WorksheetCard key={w.id} w={w} />)}
                  {done.map(h => <HomeworkCard key={h.id} h={h} />)}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}
