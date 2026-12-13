/* Landing-page copy. Facts only: step outcomes are condensed from the parent guides in
 * src/data/stepGuides.ts ("מה כולל השלב" / "היעד הנדרש"), scenes from the Step 7 hub.
 * Prices and perks are never written here — they come from lib/billing (plans.ts, perks.ts).
 * Text between `backticks` is English and is rendered as an isolated LTR span. */

import { PARENT_TIERS } from '@/lib/billing/plans'

const ils = (agorot: number) => `₪${Math.round(agorot / 100)}`
const SINGLE = PARENT_TIERS[0]
const FAMILY = PARENT_TIERS[1]
const UNLIMITED = PARENT_TIERS[PARENT_TIERS.length - 1]

export interface PathStop {
  id: string          // CATEGORIES id (emoji + gradient come from there)
  name: string
  tags: string[]      // short English samples shown as chips
  outcome: string     // "what the child knows at the end of the step"
}

export const PATH: PathStop[] = [
  {
    id: 'step1',
    name: 'אותיות, צלילים ומילים ראשונות',
    tags: ['A a', 'b · m · t', 'cat'],
    outcome: 'למידה ותרגול של 26 האותיות בצורה ובצליל. הכרת הצלילים הקצרים ואוצר מילים ראשוני.\n**לא צריך לדעת לקרוא! הכול בשמע!**',
  },
  {
    id: 'step2',
    name: 'צירופי צלילים ודקדוק ראשון',
    tags: ['sh · ch · ee', 'I am', 'a / an'],
    outcome: 'למידה ותרגול של צירופי צלילים נוספים, תרגול חוקי הדקדוק הראשונים כגון: `pronoun / to be`.\n**בסוף שלב זה מתרגלים כתיבת משפט באנגלית!**',
  },
  {
    id: 'step3',
    name: 'משפטים ראשונים',
    tags: ['have / has', 'sight words'],
    outcome: 'צירופי צלילים חדשים לקריאה מורכבת יותר, חוקי דקדוק חדשים כגון: `have / has`.\nהעשרת אוצר מילים תוך שילובם במשפטים שלמים.',
  },
  {
    id: 'step4',
    name: 'צלילים מתקדמים והווה',
    tags: ['blends', 'I play', 'I am playing'],
    outcome: 'צירופי צלילים מתקדמים אחרונים ו-`blends`. למידה ותרגול של זמני ההווה: ==present simple==, ==present progressive==.\nהעשרת אוצר מילים תוך שילובם במשפטים שלמים.',
  },
  {
    id: 'step5',
    name: 'עבר ועתיד',
    tags: ['I played', 'I will play'],
    outcome: 'למידה ותרגול של זמני העבר והעתיד: ==past simple, future==.\nהעשרת אוצר מילים תוך שילובם במשפטים שלמים.',
  },
  {
    id: 'step6',
    name: 'מחברים את הכול',
    tags: ['mixed practice'],
    outcome: '++תרגול של כל ארבעת הזמנים ב-`positive, negative, questions`.++',
  },
  {
    id: 'step7',
    name: 'מדברים באנגלית',
    tags: ['Hello!', 'What would you like?'],
    outcome: 'תרגול שיחות קצרות בנושאים מגוונים: `How to order a pizza? How to buy an ice cream? At the doctor...`',
  },
]

export const SCENES = [
  { emoji: '🍕', name: 'פיצרייה' },
  { emoji: '🍦', name: 'גלידרייה' },
  { emoji: '🛒', name: 'סופר' },
  { emoji: '🐶', name: 'חנות חיות' },
  { emoji: '👕', name: 'חנות בגדים' },
  { emoji: '🩺', name: 'אצל הרופא' },
  { emoji: '🎂', name: 'יום הולדת' },
  { emoji: '✈️', name: 'שדה תעופה' },
  { emoji: '👋', name: 'חבר חדש' },
  { emoji: '🗺️', name: 'שואלים את הדרך' },
]

export const PAINS = [
  { icon: '🏫', title: 'בבית הספר', body: 'כיתה מלאה, ומעט מאוד זמן לכל ילד.' },
  { icon: '💸', title: 'שיעור פרטי', body: '`₪100–₪200` לשעה. כל שבוע מחדש.' },
  { icon: '🙊', title: 'והילד?', body: 'מבין קצת, אבל מתבייש לדבר.' },
]

/* ── FAQ ─────────────────────────────────────────────────────────────── */

export const LANDING_FAQ: { q: string; a: string }[] = [
  {
    q: 'הילד צריך לדעת לקרוא?',
    a: 'לא. שלב 1 בנוי כולו על שמיעה: כל אות וכל מילה מוקראות בקול, והילד עונה בגרירה ובלחיצה. הקריאה נבנית בהדרגה, צליל אחרי צליל.',
  },
  {
    q: 'אני לא מדבר/ת אנגלית. זו בעיה?',
    a: 'ממש לא. כל מילה נשמעת בקול, ההנחיות כתובות בעברית, והבדיקה אוטומטית. אתם לא צריכים ללמד, רק לעודד.',
  },
  {
    q: 'לאיזה גיל זה מתאים?',
    a: 'לילדים בגן ובבית הספר היסודי שמתחילים את הדרך באנגלית. שלב 1 מתאים גם למי שעוד לא מכיר אף אות, והשלבים המתקדמים מאתגרים גם ילדים שכבר קוראים.',
  },
  {
    q: 'כמה זמן ביום צריך?',
    a: 'אנחנו ממליצים על `10–15` דקות ביום, בקצב של הילד. עדיף מעט וכל יום מאשר הרבה פעם בשבוע.',
  },
  {
    q: 'יש לי כמה ילדים. איך זה עובד?',
    a: `לכל ילד יש פרופיל משלו, עם כוכבים והתקדמות נפרדים. ${ils(FAMILY.price)} לחודש לכל הילדים בבית (עד ${FAMILY.upTo}), ${ils(UNLIMITED.price)} ללא הגבלה, ו-${ils(SINGLE.price)} אם יש ילד אחד.`,
  },
  {
    q: 'מה מקבלים בחינם?',
    a: 'אחרי התחברות עם חשבון Google מקבלים טעימה חינם מ-4 שלבים: חלק מכל מסלול בשלב 1 (אותיות, צלילים ומילים ראשונות), `have / has` משלב 3, `was / were` משלב 5 והשיחה בפיצרייה של טוני משלב 7. בלי כרטיס אשראי ובלי התחייבות.',
  },
  {
    q: 'איך מבטלים?',
    a: 'בכל רגע, אונליין, מעמוד החבילות באתר. אין חיובים נוספים אחרי הביטול, והגישה נשארת עד סוף החודש ששולם.',
  },
  {
    q: 'באיזה מכשיר זה עובד?',
    a: 'בטלפון, בטאבלט ובמחשב, ישירות מהדפדפן. אין מה להתקין. כדאי להפעיל סאונד, כי הרבה מהתרגולים מבוססים על שמיעה.',
  },
  {
    q: 'זה בטוח לילדים?',
    a: 'אין באתר פרסומות. ההרשמה נעשית עם חשבון Google של ההורה, ולכל ילד אנחנו שומרים רק שם פרופיל ושכבת גיל (אם בחרתם להוסיף).',
  },
]
