import type { ReactNode } from 'react'
import { Mascot } from '@/components/ui/Mascot'
import { STEPS, type monthReport } from '@/lib/family'
import { israelDay } from '@/lib/stars'

const MONTHS_HE = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']
export const monthName = (month: string) => { const [y, m] = month.split('-').map(Number); return `${MONTHS_HE[m - 1]} ${y}` }
export const shiftMonth = (month: string, n: number) => {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + n, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

type Report = Awaited<ReturnType<typeof monthReport>>

/** One sentence a parent reads first. */
export function headline(name: string, r: Report): string {
  const d = r.activeDays.length
  if (d === 0) return r.prev.days > 0
    ? `החודש ${name} עוד לא תרגל/ה (בחודש הקודם: ${r.prev.days} ימים). כמה דקות ביום יחזירו את הקצב.`
    : `החודש עוד לא היה תרגול. זה זמן מצוין להתחיל — 10 דקות ביום עושות הבדל.`
  const days = d === 1 ? 'יום אחד' : `${d} ימים`
  let s = `${name} תרגל/ה ${days} ואסף/ה ${r.monthStars} כוכבים`
  const diff = r.monthStars - r.prev.stars
  if (r.prev.stars > 0) s += diff > 0 ? ` — ${diff} יותר מהחודש הקודם` : diff < 0 ? ` (בחודש הקודם: ${r.prev.stars})` : ' — בדיוק כמו בחודש הקודם'
  s += '.'
  const fresh = r.topics.filter(t => t.isNew).length
  if (fresh > 0) s += ` ${fresh === 1 ? 'נושא חדש אחד נפתח' : `${fresh} נושאים חדשים נפתחו`} החודש.`
  return r.prev.stars > 0 && diff > 0 ? `${s} 🎉` : s
}

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <div className="text-[11px] font-bold text-gray-400">&nbsp;</div>
  const d = now - before
  if (d === 0) return <div className="text-[11px] font-bold text-gray-400">כמו בחודש הקודם</div>
  return <div className={`text-[11px] font-black ${d > 0 ? 'text-green-600' : 'text-gray-400'}`}>{d > 0 ? `▲ ${d}` : `▼ ${-d}`} מהחודש הקודם</div>
}

function Tile({ value, label, tone, children }: { value: ReactNode; label: string; tone: string; children?: ReactNode }) {
  return (
    <div className={`rounded-2xl p-3 text-center ${tone}`}>
      <div className="font-display font-black text-3xl leading-tight">{value}</div>
      <div className="text-xs font-bold text-gray-600">{label}</div>
      {children}
    </div>
  )
}

const H2 = ({ children }: { children: ReactNode }) => <h2 className="font-display font-bold text-lg text-gray-800 mb-2">{children}</h2>

/** The monthly report — parents (₪49+ family perk) and teachers for their students. Built to fit one A4 page. */
export function MonthReportArticle({ child, month, r, children }: {
  child: { displayName: string; avatar: string }
  month: string
  r: Report
  children?: ReactNode
}) {
  const running = month === israelDay().slice(0, 7)
  const shown = r.topics.slice(0, 8)
  const hidden = r.topics.length - shown.length
  const certPct = r.nextCert ? Math.round((r.curStars / r.nextCert.stars) * 100) : 100

  return (
    <article id="month-report" className="print-page bg-white rounded-3xl shadow-lg p-6 w-full max-w-[794px] mx-auto" dir="rtl">
      <header className="flex items-center gap-4 border-b-4 border-purple-100 pb-4 mb-4">
        <div className="shrink-0"><Mascot size={60} /></div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-black text-purple-400 tracking-wide">Small Talk · דוח חודשי להורים</div>
          <h1 className="font-display text-3xl font-bold text-gray-800 truncate">{child.avatar} {child.displayName}</h1>
          <div className="font-bold text-gray-500">{monthName(month)}{running && <span className="text-xs text-gray-400"> · נכון ל-{Number(israelDay().slice(8))} בחודש</span>}</div>
        </div>
      </header>

      <p className="bg-purple-50 rounded-2xl px-4 py-3 font-bold text-purple-900 mb-4 leading-relaxed">{headline(child.displayName, r)}</p>

      <section className="rp-kpi mb-5">
        <Tile value={r.activeDays.length} label="ימי תרגול" tone="bg-green-50 text-green-700"><Delta now={r.activeDays.length} before={r.prev.days} /></Tile>
        <Tile value={r.monthStars} label="כוכבים" tone="bg-yellow-50 text-yellow-600"><Delta now={r.monthStars} before={r.prev.stars} /></Tile>
        <Tile value={r.streak} label="ימים ברצף (שיא)" tone="bg-orange-50 text-orange-600"><div className="text-[11px]">&nbsp;</div></Tile>
        <Tile value={r.topics.length} label="נושאים שתורגלו" tone="bg-blue-50 text-blue-600"><div className="text-[11px]">&nbsp;</div></Tile>
      </section>

      <div className="rp-cols mb-5">
        <section>
          <H2>📅 ימי התרגול</H2>
          <div className="grid grid-cols-7 gap-1">
            {['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'].map(d => <div key={d} className="text-center text-[10px] font-black text-gray-400">{d}</div>)}
            {Array.from({ length: new Date(`${month}-01T00:00:00Z`).getUTCDay() }, (_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: r.lastDay }, (_, i) => i + 1).map(d => (
              <div key={d} className={`h-7 rounded-md flex items-center justify-center text-[11px] font-black ${r.activeDays.includes(d) ? 'bg-green-400 text-white' : 'bg-gray-100 text-gray-300'}`}>{d}</div>
            ))}
          </div>
          {r.best && r.best.stars > 0 && <p className="text-xs font-bold text-gray-500 mt-2">היום הכי חזק: {Number(r.best.day.slice(8))} בחודש — {r.best.stars} כוכבים</p>}
        </section>

        <section>
          <H2>🧭 איפה אנחנו</H2>
          <div className="rounded-2xl border-2 border-purple-100 p-3 mb-2">
            <div className="font-black text-gray-800">{r.current.emoji} כרגע ב{r.current.he}</div>
            <div className="text-xs font-bold text-gray-500 mb-2">{r.curStars} כוכבים בשלב הזה{r.certNow && <> · תעודת {r.certNow.he} {r.certNow.emoji}</>}</div>
            {r.nextCert ? <>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-l from-purple-400 to-indigo-500 rounded-full" style={{ width: `${certPct}%` }} /></div>
              <div className="text-xs font-bold text-gray-500 mt-1">עוד {r.nextCert.stars - r.curStars} כוכבים לתעודת {r.nextCert.he} {r.nextCert.emoji}</div>
            </> : <div className="text-xs font-black text-yellow-600">כל התעודות בשלב הזה הושגו 🏆</div>}
          </div>
          <div className="flex gap-1">
            {STEPS.map(s => {
              const total = r.perStep[s.id], now = r.monthByStep[s.id]
              return (
                <div key={s.id} className={`flex-1 rounded-lg text-center py-1 ${s.id === r.current.id ? 'bg-purple-100' : total > 0 ? 'bg-gray-50' : 'bg-white border border-dashed border-gray-200'}`}>
                  <div className="text-sm leading-none">{s.emoji}</div>
                  <div className="text-[10px] font-black text-gray-600">{s.title.replace('Step ', 'שלב ')}</div>
                  <div className="text-[10px] font-bold text-purple-700">{total}⭐</div>
                  {now > 0 && <div className="text-[9px] font-black text-green-600" dir="ltr">+{now}</div>}
                </div>
              )
            })}
          </div>
          <p className="text-[10px] font-bold text-gray-400 mt-1">⭐ = סך הכוכבים בכל שלב · ירוק = נוסף החודש</p>
        </section>
      </div>

      <section className="mb-5">
        <H2>📚 מה תרגלנו החודש</H2>
        {shown.length === 0
          ? <p className="text-sm font-bold text-gray-400">{r.monthStars > 0 ? 'התרגול החודש היה בנושאי הלימוד הכלליים.' : 'עוד אין תרגילים בחודש הזה.'}</p>
          : <div className="rp-topics">
              {shown.map(t => (
                <div key={t.path} className="flex items-center gap-2 text-sm">
                  <span className="text-lg leading-none shrink-0">{t.emoji}</span>
                  <span className="flex-1 min-w-0 truncate font-bold text-gray-800">{t.he} <span className="text-gray-400 font-bold text-xs" dir="ltr">{t.en}</span></span>
                  {t.isNew && <span className="shrink-0 text-[10px] font-black bg-green-100 text-green-700 rounded-full px-1.5">חדש</span>}
                  <span className="shrink-0 text-[10px] font-black text-gray-400">שלב {t.step}</span>
                  <span className="shrink-0 w-9 text-left text-xs font-black text-yellow-600">{t.stars}⭐</span>
                </div>
              ))}
            </div>}
        {hidden > 0 && <p className="text-xs font-bold text-gray-400 mt-1.5">ועוד {hidden} נושאים נוספים</p>}
      </section>

      {r.teacher && (r.teacher.homeworkGiven > 0 || r.teacher.homeworkDone > 0 || r.teacher.worksheetsDone > 0) && (
        <section className="mb-5 rounded-2xl border-2 border-amber-100 p-3">
          <H2>👩‍🏫 שיעורי בית מהמורה · {r.teacher.className}</H2>
          <div className="flex gap-x-6 gap-y-1 text-sm font-bold text-gray-700 flex-wrap [&>span]:whitespace-nowrap">
            {r.teacher.homeworkGiven > 0 && <span>📝 {r.teacher.homeworkDone} מתוך {r.teacher.homeworkGiven} משימות הושלמו</span>}
            {r.teacher.homeworkGiven === 0 && r.teacher.homeworkDone > 0 && <span>📝 {r.teacher.homeworkDone} משימות הושלמו</span>}
            {r.teacher.worksheetsDone > 0 && <span>📄 {r.teacher.worksheetsDone} דפי עבודה · ציון ממוצע {r.teacher.worksheetAvg}%</span>}
          </div>
        </section>
      )}

      <section className="bg-blue-50 rounded-2xl p-4">
        <H2>💡 מה אפשר לעשות בבית</H2>
        <ul className="flex flex-col gap-1.5 text-sm font-bold text-blue-900 list-disc pr-5">
          {r.tips.map(t => <li key={t}>{t}</li>)}
        </ul>
      </section>
      {children}
      <p className="text-[11px] font-bold text-gray-300 mt-4 text-center">small-talk.online</p>
    </article>
  )
}
