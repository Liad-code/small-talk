import type { SceneBundle, Scene, SceneStep, KidOption } from '../types'

/**
 * Scene — "Eating at a restaurant" (owner, 30.12). Leo the waiter seats the child, brings the menu, takes the
 * order (main courses and sides: pick any number; one drink), repeats the whole order back, serves the food,
 * asks how it was and offers dessert. "No" → straight to the bill; "Yes" → desserts (any number), then the
 * bill. Either way it ends with paying and a receipt with every item and the total, like Tony's pizzeria.
 * No Story tab and no role swap.
 */

// ── Leo's lines ──
const ASK_SEAT = 'Hello, welcome to our restaurant! Where would you like to sit?'
const REPLY_SEAT = 'Great, please follow me.'
const ASK_MENU = 'Would you like a menu?'
const REPLY_MENU = 'Here is the menu.'
const ASK_MAIN = 'What would you like for your main course?'
const ASK_SIDE = 'What would you like on the side?'
const ASK_DRINK = 'What would you like to drink?'
const ASK_RECAP = 'Let me repeat your order.'
const RECAP_OUTRO = 'Is that right?'
const ASK_FOOD = 'Here is your food. Enjoy your meal!'
const ASK_HOW = 'How was the food?'
const REPLY_HOW = 'I am happy you liked it!'
const ASK_DESSERT = 'Would you like dessert?'
const ASK_WHICH_DESSERT = 'What would you like?'
const ASK_DESSERT_HERE = 'Here you are. Enjoy!'
const ASK_BILL = 'Would you like the bill?'
const ASK_PAY = 'Here is your bill.'
const FAREWELL = 'Thank you! Have a nice day!'

// ── the child's lines ──
const SAY_YES = 'Yes, please.'
const SAY_NO = 'No, thank you.'
const SAY_RIGHT = "Yes, that's right."
const SAY_THANKS = 'Thank you very much.'
const SAY_MONEY = 'Here is the money.'

type Item = { say: string; he: string; icon: string; value: string; price: number }

const MAINS: Item[] = [
  { say: 'Roast chicken', he: 'עוף צלוי', icon: '🍗', value: 'roast-chicken', price: 58 },
  { say: 'Roast beef', he: 'רוסטביף', icon: '🥩', value: 'roast-beef', price: 72 },
  { say: 'Grilled fish', he: 'דג על הגריל', icon: '🐟', value: 'grilled-fish', price: 68 },
  { say: 'Green salad', he: 'סלט ירוק', icon: '🥗', value: 'green-salad', price: 42 },
  { say: 'Tomato salad', he: 'סלט עגבניות', icon: '🍅', value: 'tomato-salad', price: 38 },
  { say: 'Pasta with tomato sauce', he: 'פסטה ברוטב עגבניות', icon: '🍝', value: 'pasta-tomato', price: 48 },
  { say: 'Pasta with cream sauce', he: 'פסטה ברוטב שמנת', icon: '🍜', value: 'pasta-cream', price: 52 },
]
const SIDES: Item[] = [
  { say: 'Chips', he: "צ'יפס", icon: '🍟', value: 'chips', price: 18 },
  { say: 'Baked potato', he: 'תפוח אדמה אפוי', icon: '🥔', value: 'baked-potato', price: 18 },
  { say: 'Baked sweet potato', he: 'בטטה אפויה', icon: '🍠', value: 'sweet-potato', price: 20 },
  { say: 'Green salad', he: 'סלט ירוק', icon: '🥗', value: 'side-salad', price: 16 },
  { say: 'Rice', he: 'אורז', icon: '🍚', value: 'rice', price: 14 },
]
const DRINKS: [value: string, icon: string, he: string, price: number][] = [
  ['water', '💧', 'מים', 8],
  ['apple juice', '🍏', 'מיץ תפוחים', 12],
  ['orange juice', '🧃', 'מיץ תפוזים', 12],
  ['cola', '🥤', 'קולה', 12],
]
const DESSERTS: Item[] = [
  { say: 'Chocolate cake', he: 'עוגת שוקולד', icon: '🍫', value: 'chocolate-cake', price: 32 },
  { say: 'Fruit salad', he: 'סלט פירות', icon: '🍓', value: 'fruit-salad', price: 26 },
  { say: 'Ice cream', he: 'גלידה', icon: '🍨', value: 'ice-cream', price: 24 },
  { say: 'Cheesecake', he: 'עוגת גבינה', icon: '🍰', value: 'cheesecake', price: 32 },
  { say: 'Apple pie', he: 'עוגת תפוחים', icon: '🥧', value: 'apple-pie', price: 30 },
]

const multiOptions = (items: Item[]) => items.map(({ say, he, icon, value }) => ({ say, he, icon, value }))

/** A one-answer step ("Yes, please." / "Thank you very much."). */
function oneLine(id: string, ask: string, say: string, hintHe: string, distractorWord: string, extra: Partial<KidOption> = {}): SceneStep {
  return {
    id,
    ask,
    hintHe,
    swapHintHe: 'אתם המלצר!',
    options: [{ say, correct: true, ...extra }],
    distractorWord,
    swapSilly: { say: 'Would you like a shoe?', reaction: 'A shoe? Ha ha! No, thank you!' },
  }
}

const SCENE: Scene = {
  id: 'restaurant',
  title: 'At the Restaurant',
  titleHe: 'אוכלים במסעדה',
  emoji: '🍽️',
  character: { speaker: 'leo', name: 'Leo', nameHe: 'ליאו', emoji: '🤵' },
  result: 'items',
  ui: {
    gradient: 'from-rose-400 to-amber-500',
    cardEn: 'Order a meal at a restaurant!',
    cardHe: 'מזמינים ארוחה במסעדה — באנגלית!',
    subtitleHe: 'במסעדה — מזמינים ארוחה באנגלית',
    sign: "🍽️ Leo's Restaurant",
    stagePlace: 'restaurant',
    introHe: {
      order: 'ליאו המלצר שואל — אתם בוחרים מה לענות. אחרי שבוחרים, אמרו את המשפט בקול!',
      build: 'הפעם בונים את התשובה לבד: בחרו מה אתם רוצים והקישו על המילים לפי הסדר.',
      swap: 'מתחלפים! אתם ליאו המלצר.',
    },
    startEn: "Let's eat!", startHe: 'נכנסים למסעדה',
    swapTab: '🤵 Be Leo',
    hideTabs: ['story', 'swap'],
    orderTab: "🗣️ Let's talk",
    swapStartEn: 'Open the restaurant!', swapStartHe: 'פותחים את המסעדה',
    swapAskHe: 'מה ליאו אומר עכשיו?',
    swapSayHe: 'אמרו את המשפט של ליאו בקול!',
    makeTitleHe: 'הגישו ללקוח בדיוק את מה שהזמין:',
    serveEn: 'Here you go!', serveHe: 'הגישו ללקוח',
    doneEn: 'What a great meal!', doneHe: 'הזמנתם ארוחה במסעדה באנגלית — כל הכבוד!',
    swapDoneEn: 'Great job, Leo!', swapDoneHe: 'הייתם ליאו המלצר!',
    customerName: 'Guest',
    learnHe: 'אלה המשפטים של השיחה במסעדה. לחצו על 🔊 כדי לשמוע — ואמרו אותם בקול. אחר כך נסו להזמין לבד!',
  },
  places: {
    restaurant: {
      bg: 'linear-gradient(#fde7c8, #fbcfa0)',
      floor: { bg: 'repeating-linear-gradient(90deg, #b45309 0 36px, #92400e 36px 72px)', h: 22, border: '#78350f' },
      decor: [
        { e: '🖼️', x: 8, y: 14, s: 34 },
        { e: '🪴', x: 4, y: 52, s: 40 },
        { e: '🕯️', x: 46, y: 50, s: 24, anim: 'flicker' },
        { e: '🍷', x: 56, y: 52, s: 22 },
        { e: '💡', x: 40, y: 2, s: 26, anim: 'glow' },
        { e: '🪟', x: 76, y: 14, s: 40 },
      ],
      sign: "🍽️ Leo's Restaurant",
    },
  },
  steps: [
    {
      id: 'seat',
      ask: ASK_SEAT,
      hintHe: 'איפה תרצו לשבת? inside = בפנים, outside on the balcony = בחוץ, במרפסת',
      swapHintHe: 'קבלו את האורח ושאלו איפה הוא רוצה לשבת.',
      options: [
        { say: 'Inside, please.', correct: true, icon: '🏠', label: 'inside', pick: { slot: 'seat', value: 'inside' }, reply: REPLY_SEAT },
        { say: 'Outside on the balcony, please.', correct: true, icon: '🌿', label: 'on the balcony', pick: { slot: 'seat', value: 'balcony' }, reply: REPLY_SEAT },
      ],
      distractorWord: 'kitchen',
      swapSilly: { say: 'Would you like to sit on the roof?', reaction: 'On the roof? Ha ha! No, thank you!' },
    },
    oneLine('menu', ASK_MENU, SAY_YES, 'רוצים תפריט? menu = תפריט. Yes, please = כן, בבקשה', 'no', { reply: REPLY_MENU }),
    {
      id: 'main',
      ask: ASK_MAIN,
      hintHe: 'מה תרצו למנה עיקרית? אפשר לבחור כמה שרוצים. main course = מנה עיקרית',
      swapHintHe: 'שאלו את האורח מה הוא רוצה למנה עיקרית.',
      options: [],
      multi: { slot: 'main', promptHe: 'בחרו מנות עיקריות (כמה שרוצים)', closer: 'please.', options: multiOptions(MAINS) },
      distractorWord: 'socks',
      swapSilly: { say: 'Would you like a plate of socks?', reaction: 'Socks? Yuck! No way!' },
    },
    {
      id: 'side',
      ask: ASK_SIDE,
      hintHe: 'מה תרצו לתוספת? אפשר לבחור כמה שרוצים. on the side = בתור תוספת',
      swapHintHe: 'שאלו את האורח איזו תוספת הוא רוצה.',
      options: [],
      multi: { slot: 'side', promptHe: 'בחרו תוספות (כמה שרוצים)', closer: 'please.', options: multiOptions(SIDES) },
      distractorWord: 'stones',
      swapSilly: { say: 'Would you like stones on the side?', reaction: 'Stones? Ha ha! No, thank you!' },
    },
    {
      id: 'drink',
      ask: ASK_DRINK,
      hintHe: 'מה תרצו לשתות? water = מים, apple juice = מיץ תפוחים, orange juice = מיץ תפוזים, cola = קולה',
      swapHintHe: 'שאלו את האורח מה הוא רוצה לשתות.',
      grid: true,
      options: DRINKS.map(([v, icon]): KidOption => ({ say: `${v.charAt(0).toUpperCase() + v.slice(1)}, please.`, correct: true, icon, label: v, pick: { slot: 'drink', value: v } })),
      distractorWord: 'soup',
      swapSilly: { say: 'Would you like a glass of sand?', reaction: 'Sand? Yuck! No way!' },
    },
    {
      id: 'recap',
      ask: ASK_RECAP,
      recap: { slots: ['main', 'side', 'drink'], outro: RECAP_OUTRO },
      hintHe: 'ליאו חוזר על ההזמנה שלכם. זה נכון? that\'s right = זה נכון',
      swapHintHe: 'חזרו על ההזמנה של האורח.',
      options: [{ say: SAY_RIGHT, correct: true }],
      distractorWord: 'wrong',
      swapSilly: { say: 'You ordered a cat, right?', reaction: 'A cat? No! Ha ha!' },
    },
    oneLine('food', ASK_FOOD, SAY_THANKS, 'הנה האוכל! הודו לליאו. Thank you very much = תודה רבה', 'please'),
    {
      id: 'how',
      ask: ASK_HOW,
      hintHe: 'איך היה האוכל? good = טוב, excellent = מצוין, very tasty = טעים מאוד',
      swapHintHe: 'שאלו את האורח איך היה האוכל.',
      options: [
        { say: 'Good, thank you.', correct: true, reply: REPLY_HOW },
        { say: 'Excellent, thank you.', correct: true, reply: REPLY_HOW },
        { say: 'Very tasty, thank you.', correct: true, reply: REPLY_HOW },
      ].map((o, i) => ({ ...o, icon: ['🙂', '🤩', '😋'][i], label: ['good', 'excellent', 'very tasty'][i] })),
      distractorWord: 'cold',
      swapSilly: { say: 'Was the food blue?', reaction: 'Blue? Ha ha! No, it was good!' },
    },
    {
      id: 'dessert',
      ask: ASK_DESSERT,
      hintHe: 'רוצים קינוח? dessert = קינוח. Yes, please = כן, בבקשה. No, thank you = לא, תודה',
      swapHintHe: 'שאלו את האורח אם הוא רוצה קינוח.',
      options: [
        { say: SAY_YES, correct: true, icon: '🍰', label: 'yes', next: 'dessert-pick' },
        { say: SAY_NO, correct: true, icon: '🙅', label: 'no', next: 'pay' },
      ],
      distractorWord: 'maybe',
      swapSilly: { say: 'Would you like a dessert made of shoes?', reaction: 'Shoes? Yuck! No way!' },
    },
    {
      id: 'dessert-pick',
      ask: ASK_WHICH_DESSERT,
      hintHe: 'איזה קינוח תרצו? אפשר לבחור כמה שרוצים.',
      swapHintHe: 'שאלו את האורח איזה קינוח הוא רוצה.',
      options: [],
      multi: { slot: 'dessert', promptHe: 'בחרו קינוחים (כמה שרוצים)', closer: 'please.', options: multiOptions(DESSERTS) },
      distractorWord: 'pizza',
      swapSilly: { say: 'Would you like onion cake?', reaction: 'Onion cake? Yuck!' },
    },
    oneLine('dessert-here', ASK_DESSERT_HERE, SAY_THANKS, 'הנה הקינוח! הודו לליאו. Thank you very much = תודה רבה', 'please'),
    oneLine('bill', ASK_BILL, SAY_YES, 'ליאו שואל אם תרצו את החשבון. the bill = החשבון', 'no'),
    { ...oneLine('pay', ASK_PAY, SAY_MONEY, 'הנה החשבון! שלמו לליאו. Here is the money = הנה הכסף', 'banana', { next: 'end' }), showBill: true },
  ],
  bill: {
    title: "LEO'S RESTAURANT",
    slots: ['main', 'side', 'drink', 'dessert'],
    prices: Object.fromEntries([
      ...[...MAINS, ...SIDES, ...DESSERTS].map(i => [i.value, i.price] as const),
      ...DRINKS.map(([v, , , price]) => [v, price] as const),
    ]),
  },
  // Role swap is hidden; the result row shows everything that was ordered.
  makeAfterStep: 'drink',
  makeSlots: [],
  lines: {
    farewell: FAREWELL,
    makeRight: "Yes! That's my order!",
    makeWrong: "No, that's not my order! Try again.",
  },
  phrases: [
    { speaker: 'leo', en: ASK_SEAT, he: 'שלום, ברוכים הבאים למסעדה שלנו! איפה תרצו לשבת?' },
    { speaker: 'kid', en: 'Outside on the balcony, please.', he: 'בחוץ במרפסת, בבקשה.' },
    { speaker: 'leo', en: ASK_MENU, he: 'תרצו תפריט?' },
    { speaker: 'kid', en: SAY_YES, he: 'כן, בבקשה.' },
    { speaker: 'leo', en: ASK_MAIN, he: 'מה תרצו למנה עיקרית?' },
    { speaker: 'kid', en: 'Roast chicken, please.', he: 'עוף צלוי, בבקשה.' },
    { speaker: 'leo', en: ASK_SIDE, he: 'מה תרצו לתוספת?' },
    { speaker: 'kid', en: 'Chips and rice, please.', he: "צ'יפס ואורז, בבקשה." },
    { speaker: 'leo', en: ASK_DRINK, he: 'מה תרצו לשתות?' },
    { speaker: 'kid', en: 'Orange juice, please.', he: 'מיץ תפוזים, בבקשה.' },
    { speaker: 'leo', en: ASK_RECAP, he: 'אני אחזור על ההזמנה שלכם.' },
    { speaker: 'leo', en: RECAP_OUTRO, he: 'זה נכון?' },
    { speaker: 'kid', en: SAY_RIGHT, he: 'כן, זה נכון.' },
    { speaker: 'leo', en: ASK_HOW, he: 'איך היה האוכל?' },
    { speaker: 'kid', en: 'Very tasty, thank you.', he: 'טעים מאוד, תודה.' },
    { speaker: 'leo', en: ASK_DESSERT, he: 'תרצו קינוח?' },
    { speaker: 'leo', en: ASK_BILL, he: 'תרצו את החשבון?' },
    { speaker: 'leo', en: ASK_PAY, he: 'הנה החשבון שלכם.' },
    { speaker: 'kid', en: SAY_MONEY, he: 'הנה הכסף.' },
    { speaker: 'leo', en: FAREWELL, he: 'תודה! שיהיה לכם יום נעים!' },
  ],
}

export const BUNDLE: SceneBundle = { scene: SCENE }
