'use client'
import { useState } from 'react'

const A4_W = 794 // px at 96 dpi = 210 mm

/**
 * Turns the on-screen report (#month-report) into a real PDF file.
 * The browser renders it (Hebrew, emoji, fonts exactly as on screen), so no server PDF engine is needed.
 * On phones that can share files, the PDF opens the share sheet (WhatsApp, mail, Files); elsewhere it downloads.
 */
export function ReportPdfButton({ fileName, className, label = '📄 הורדת הדוח כ-PDF' }: { fileName: string; className?: string; label?: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const make = async () => {
    const el = document.getElementById('month-report')
    if (!el || busy) return
    setBusy(true); setError(false)
    try {
      const [{ toJpeg }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
      // Lay a copy out at exactly A4 width off-screen, so the PDF looks the same from a phone or a computer.
      const box = document.createElement('div')
      box.style.cssText = `position:fixed;top:0;left:-20000px;width:${A4_W}px;background:#fff;pointer-events:none`
      const copy = el.cloneNode(true) as HTMLElement
      copy.removeAttribute('id')
      copy.classList.add('report-pdf') // desktop layout even when made on a phone (globals.css)
      copy.style.cssText = `width:${A4_W}px;max-width:none;margin:0;border-radius:0;box-shadow:none`
      copy.querySelectorAll('.no-print').forEach(n => n.remove())
      box.appendChild(copy); document.body.appendChild(box)
      let url: string
      try {
        await document.fonts?.ready
        await new Promise(r => requestAnimationFrame(() => r(null)))
        const opts = { quality: 0.92, pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true }
        await toJpeg(copy, opts) // Safari draws images only from the second pass
        url = await toJpeg(copy, opts)
      } finally {
        box.remove()
      }
      const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url })

      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
      const pageW = 210, pageH = 297
      const h = (img.height / img.width) * pageW
      if (h <= pageH * 1.15) {
        // One page: shrink slightly if needed rather than spilling a few lines onto page 2.
        const scale = Math.min(1, pageH / h)
        pdf.addImage(url, 'JPEG', (pageW - pageW * scale) / 2, 0, pageW * scale, h * scale)
      } else {
        for (let y = 0, first = true; y < h; y += pageH, first = false) {
          if (!first) pdf.addPage()
          pdf.addImage(url, 'JPEG', 0, -y, pageW, h)
        }
      }
      const blob = pdf.output('blob')
      const file = new File([blob], fileName, { type: 'application/pdf' })
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
      if (/Android|iPhone|iPad/i.test(navigator.userAgent) && nav.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: fileName }).catch(() => {})
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob); a.download = fileName
        document.body.appendChild(a); a.click(); a.remove()
        setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
      }
    } catch (e) {
      console.error('report pdf', e)
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="no-print inline-flex flex-col items-stretch">
      <button onClick={make} disabled={busy} className={className ?? 'btn-kid bg-primary disabled:opacity-60'}>
        {busy ? 'מכין PDF…' : label}
      </button>
      {error && <span className="text-xs font-bold text-red-500 mt-1">לא הצלחנו ליצור PDF. אפשר להשתמש בהדפסה ← שמירה כ-PDF.</span>}
    </span>
  )
}
