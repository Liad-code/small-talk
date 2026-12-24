/** What the teacher plan includes — one list for /pricing, /teacher and the landing page. */
export interface TeacherFeature { icon: string; titleHe: string; descHe: string }
export const TEACHER_FEATURES: TeacherFeature[] = [
  { icon: '🔑', titleHe: 'קישור אישי לכל תלמיד', descHe: 'שולחים בוואטסאפ, הקישור עובד פעם אחת, ואתם מאשרים כל הצטרפות' },
  { icon: '📊', titleHe: 'מעקב אחרי כל תלמיד', descHe: 'מה תרגל, כמה ומתי. רואים גם מי לא תרגל השבוע' },
  { icon: '📝', titleHe: 'שיעורי בית בלחיצה', descHe: 'בוחרים תרגולים ותאריך, והמערכת מסמנת לבד מי סיים' },
  { icon: '🖨️', titleHe: 'דפי עבודה לפי שלב', descHe: 'מדפיסים, או שולחים לתלמיד שפותר על המסך, ואתם רואים את הציון' },
  { icon: '📲', titleHe: 'דוח חודשי בוואטסאפ', descHe: 'סיכום חודשי בוואטסאפ לתלמיד או להורה: כוכבים ונושאים' },
  { icon: '📒', titleHe: 'יומן שיעורים פרטי', descHe: 'מה לימדתם ומה ממשיכים בשיעור הבא. רק אתם רואים' },
  { icon: '📚', titleHe: 'כל 7 השלבים פתוחים לכם', descHe: 'לתרגול יחד עם התלמיד בזמן השיעור' },
]
