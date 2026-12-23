'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ReportPdfButton } from '@/components/perks/ReportPdfButton'

/** The teacher's personal words (printed inside the report, not saved) + print and WhatsApp. */
export function ReportTools({ summary, fileName, children }: { summary: string; fileName: string; children: ReactNode }) {
  const [word, setWord] = useState('')
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => { setSlot(document.getElementById('teacher-word')) }, [])
  const text = word.trim()
  const share = () => window.open(`https://wa.me/?text=${encodeURIComponent(text ? `${summary}\n\n${text}` : summary)}`, '_blank', 'noopener')

  return (
    <>
      <div className="no-print bg-white border-2 border-purple-100 rounded-3xl p-4 mb-4" data-v="word">
        <label className="font-black text-gray-800">מילה אישית להורים
          <textarea value={word} onChange={e => setWord(e.target.value)} maxLength={600} rows={2} placeholder="למשל: החודש ראיתי קפיצה גדולה בקריאה. נמשיך עם צלילים ארוכים." className="block w-full mt-1.5 border-2 border-gray-200 rounded-2xl px-3 py-2 font-bold text-gray-700 focus:outline-none focus:border-primary" />
        </label>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <ReportPdfButton fileName={fileName} label="📄 PDF להורים" className="w-full bg-primary text-white font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform disabled:opacity-60" />
          <button onClick={share} className="bg-[#25D366] text-[#073b1c] font-black rounded-2xl py-3 cursor-pointer active:scale-95 transition-transform">סיכום בוואטסאפ</button>
        </div>
      </div>
      {children}
      {slot && text && createPortal(
        <section className="bg-amber-50 rounded-2xl p-4 mt-4">
          <h2 className="font-display font-bold text-lg text-amber-900 mb-1">💬 מילה מהמורה</h2>
          <p className="text-sm font-bold text-gray-800 whitespace-pre-wrap">{text}</p>
        </section>, slot)}
    </>
  )
}
