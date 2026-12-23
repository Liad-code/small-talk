'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession, signIn } from 'next-auth/react'
import { Header } from '@/components/layout/Header'
import { WorksheetSolver } from '@/components/worksheet/Solver'
import { kindById, topicById, type Kind } from '@/data/teacher/worksheetTopics'

interface Data { id: string; topicId: string; kind: string; seed: number; doneAt: string | null; score: number | null; total: number | null; child: string; className: string; locked: boolean }

/** A worksheet the teacher sent, solved on screen; the score goes back to the teacher. */
export default function WorksheetPage({ params }: { params: { id: string } }) {
  const { status } = useSession()
  const [data, setData] = useState<Data | null | undefined>(undefined)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch(`/api/worksheets/${encodeURIComponent(params.id)}`, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(d => setData(d?.worksheet ?? null)).catch(() => setData(null))
  }, [status, params.id])

  const done = useCallback((score: number, total: number) => {
    fetch(`/api/worksheets/${encodeURIComponent(params.id)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ score, total }) })
      .then(r => setSaved(r.ok)).catch(() => {})
  }, [params.id])

  const topic = data ? topicById(data.topicId) : undefined
  const kind = data ? kindById(data.kind) : undefined

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-2xl mx-auto px-4 py-6" dir="rtl">
        <Link href="/homework" className="inline-block text-sm font-bold text-primary no-underline mb-3 py-1">→ לשיעורי הבית</Link>
        {status === 'unauthenticated' ? (
          <div className="text-center py-12">
            <p className="font-bold text-gray-500 mb-4">כדי לפתור את דף העבודה צריך להתחבר.</p>
            <button onClick={() => signIn('google', { callbackUrl: `/homework/worksheet/${params.id}` })} className="btn-kid bg-primary">👤 התחברות עם Google</button>
          </div>
        ) : data === undefined ? <p className="text-center font-bold text-gray-500 py-12">טוען...</p>
        : !data || !topic || !kind ? <p className="font-bold text-gray-500 py-8">דף העבודה לא נמצא. אולי הוא נשלח לפרופיל אחר? <Link href="/profiles" className="text-primary">החלפת פרופיל</Link></p>
        : data.locked ? (
          <p className="bg-white border-2 border-gray-200 rounded-2xl p-5 font-bold text-gray-600">כדי לפתור את דף העבודה צריך מנוי. משפחות שהצטרפו דרך המורה מקבלות הנחה. <Link href="/pricing" className="text-primary">למחירים</Link></p>
        ) : data.doneAt ? (
          <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 text-center">
            <div className="text-5xl mb-2">✅</div>
            <p className="font-display font-bold text-xl text-green-900">כבר פתרת את הדף הזה: {data.score} מתוך {data.total}</p>
            <p className="font-bold text-gray-500 mt-1">המורה רואה את התוצאה.</p>
          </div>
        ) : (
          <>
            <p className="font-bold text-gray-500 mb-3">דף עבודה מ{data.className} ל{data.child}</p>
            <WorksheetSolver topic={topic} kind={data.kind as Kind} seed={data.seed} onDone={done} />
            {saved && <p className="text-center font-bold text-green-700 mt-3">✓ התוצאה נשלחה למורה</p>}
          </>
        )}
      </main>
    </div>
  )
}
