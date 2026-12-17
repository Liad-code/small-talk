/** What the teacher plan includes — one list for /pricing, /teacher and the landing page. */
export interface TeacherFeature { icon: string; titleHe: string; descHe: string }
export const TEACHER_FEATURES: TeacherFeature[] = [
  { icon: '🔑', titleHe: 'קוד אישי לתלמידים', descHe: 'שולחים קישור בוואטסאפ, והתלמיד מופיע אצלכם. מנוי אחד לכל התלמידים' },
  { icon: '📊', titleHe: 'מעקב אחרי כל תלמיד', descHe: 'מה תרגל, כמה ומתי. רואים גם מי לא תרגל השבוע' },
  { icon: '📝', titleHe: 'שיעורי בית בלחיצה', descHe: 'בוחרים תרגולים ותאריך, והמערכת מסמנת לבד מי סיים' },
  { icon: '🎁', titleHe: 'שיעורי הבית פתוחים גם בלי מנוי', descHe: 'כל תלמיד יכול לבצע עד 5 משימות פתוחות, גם אם למשפחה אין מנוי' },
  { icon: '🖨️', titleHe: 'מחולל דפי עבודה', descHe: 'תפזורת, השלמת אותיות, התאמה לתמונה ועוד, מוכנים להדפסה' },
  { icon: '📄', titleHe: 'דוח חודשי להורים', descHe: 'דוח מעוצב לכל תלמיד, עם מילה אישית מכם' },
  { icon: '📒', titleHe: 'יומן שיעורים פרטי', descHe: 'מה לימדתם ומה ממשיכים בשיעור הבא. רק אתם רואים' },
  { icon: '📚', titleHe: 'כל 7 השלבים פתוחים לכם', descHe: 'לתרגול יחד עם התלמיד בזמן השיעור' },
]
