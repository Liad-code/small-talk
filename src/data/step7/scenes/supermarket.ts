import type { SceneBundle, Scene, Story, StoryChoice, StoryLine } from '../types'

/**
 * Scene — "The Supermarket". The child shops with Mr. Brown's help, one
 * category at a time like Mum's list: vegetables, fruits, milk products,
 * sweets (each a "pick several"), a bag, paying. Role swap: the child is
 * Mr. Brown and packs exactly the customer's basket. Story: "Mum's Shopping List".
 */

const ASK_GREET = 'Hello! Can I help you?'
const ASK_ITEM = 'What do you need?'
const ASK_VEG = 'Which vegetables?'
const ASK_WHAT_ELSE = 'What else?'
const ASK_FRUITS = 'Which fruits?'
const ASK_EXTRA = 'Anything else?'
const ASK_DAIRY = 'Which milk products?'
const ASK_LIST = 'Anything else on the list?'
const ASK_SWEETS = 'Which sweets?'
const ASK_BAG = 'Do you need a bag?'
const ASK_PAY = "That's twenty shekels, please."
const ASK_BYE = 'Thank you! Have a nice day!'

const SAY_GREET = "Yes, please. I'm shopping for my mum."
const SAY_VEG = 'Vegetables, please.'
const SAY_FRUITS = 'Fruits, please.'
const SAY_DAIRY = 'Milk products, please.'
const SAY_SWEETS = 'Sweets, please.'
const SAY_NO = 'No, thank you.'
const SAY_YES = 'Yes, please.'
const SAY_PAY = 'Here is the money.'
const SAY_BYE = 'Thank you! You too! Goodbye!'

const SILLY_GREET = { say: 'Yes, I need a dinosaur.', reaction: "A dinosaur? We don't sell dinosaurs! Try again." }
const SILLY_BAG = { say: 'Yes, a sleeping bag, please.', reaction: 'A sleeping bag? Ha ha! Try again.' }
const SILLY_PAY = { say: 'Can I pay with candy?', reaction: 'Candy? No, I need money! Try again.' }
const SILLY_BYE = { say: 'Happy birthday!', reaction: "Happy birthday? It's not my birthday! Try again." }

/** The shopping, by category — the same items in the story and in Order / Build / role swap. */
type Item = [say: string, he: string, icon: string]
const items = (list: Item[]) => list.map(([say, heText, icon]) => ({ say, he: heText, icon, value: say.toLowerCase() }))
const choicesOf = (list: { value: string; icon: string }[]) => list.map(i => ({ value: i.value, icon: i.icon, label: i.value }))
const VEG = items([
  ['Carrots', 'גזר', '🥕'],
  ['Tomatoes', 'עגבניות', '🍅'],
  ['Cucumbers', 'מלפפונים', '🥒'],
  ['Potatoes', 'תפוחי אדמה', '🥔'],
  ['Onions', 'בצל', '🧅'],
  ['Peppers', 'פלפלים', '🫑'],
  ['Broccoli', 'ברוקולי', '🥦'],
  ['Corn', 'תירס', '🌽'],
])
const FRUITS = items([
  ['Apples', 'תפוחים', '🍎'],
  ['Bananas', 'בננות', '🍌'],
  ['Oranges', 'תפוזים', '🍊'],
  ['Grapes', 'ענבים', '🍇'],
  ['Strawberries', 'תותים', '🍓'],
  ['Watermelon', 'אבטיח', '🍉'],
])
const DAIRY = items([
  ['Milk', 'חלב', '🥛'],
  ['Cheese', 'גבינה', '🧀'],
  ['Yogurt', 'יוגורט', '🥣'],
  ['Butter', 'חמאה', '🧈'],
  ['Eggs', 'ביצים', '🥚'],
])
const SWEETS = items([
  ['Chocolate', 'שוקולד', '🍫'],
  ['Candies', 'סוכריות', '🍬'],
  ['Lollipops', 'סוכריות על מקל', '🍭'],
  ['Gummy bears', 'דובוני גומי', '🧸'],
  ['Cookies', 'עוגיות', '🍪'],
])
const PICK_HE = 'בחרו כמה שתרצו — ואז אשרו'

const he = {
  greet: 'שלום! אפשר לעזור לכם?',
  item: 'מה אתם צריכים?',
  veg: 'אילו ירקות?',
  whatElse: 'מה עוד?',
  fruits: 'אילו פירות?',
  extra: 'עוד משהו?',
  dairy: 'אילו מוצרי חלב?',
  list: 'עוד משהו ברשימה?',
  sweets: 'אילו ממתקים?',
  bag: 'אתם צריכים שקית?',
  pay: 'זה עשרים שקלים, בבקשה.',
  bye: 'תודה! שיהיה לכם יום נעים!',
}

const SCENE: Scene = {
  id: 'supermarket',
  title: 'The Supermarket',
  titleHe: 'בסופרמרקט',
  emoji: '🛒',
  character: { speaker: 'mrbrown', name: 'Mr. Brown', nameHe: 'מר בראון', emoji: '👨‍💼' },
  result: 'items',
  ui: {
    gradient: 'from-sky-500 to-indigo-600',
    cardEn: 'Go shopping — then be the cashier!',
    cardHe: 'עושים קניות — ואז הופכים למר בראון הקופאי!',
    subtitleHe: 'בסופרמרקט — קונים באנגלית',
    sign: '🛒 Brown\'s Supermarket',
    stagePlace: 'checkout',
    introHe: {
      order: 'מר בראון שואל — אתם בוחרים מה לענות. אחרי שבוחרים, אמרו את המשפט בקול!',
      build: 'הפעם בונים את התשובה לבד: בחרו מה אתם צריכים והקישו על המילים לפי הסדר.',
      swap: 'מתחלפים! אתם מר בראון — שאלו את הלקוח, זכרו מה הוא צריך וארזו לו בדיוק את הקניות.',
    },
    startEn: "Let's go!", startHe: 'נכנסים לסופרמרקט',
    swapTab: '👨‍💼 Be Mr. Brown',
    hideTabs: ['story', 'swap'],
    orderTab: "🗣️ Let's talk",
    swapStartEn: 'Open the checkout!', swapStartHe: 'פותחים את הקופה',
    swapAskHe: 'מה מר בראון אומר עכשיו?',
    swapSayHe: 'אמרו את המשפט של מר בראון בקול!',
    makeTitleHe: 'ארזו ללקוח בדיוק את מה שביקש:',
    serveEn: 'Here is your shopping!', serveHe: 'תנו ללקוח את הקניות',
    doneEn: 'Your shopping is done!', doneHe: 'עשיתם קניות באנגלית — כל הכבוד!',
    swapDoneEn: 'Great job, Mr. Brown!', swapDoneHe: 'הייתם מר בראון ועזרתם ללקוח באנגלית!',
    customerName: 'Customer',
    learnHe: 'אלה המשפטים של השיחה בסופרמרקט. לחצו על 🔊 כדי לשמוע — ואמרו אותם בקול. אחר כך נסו לקנות לבד!',
  },
  places: {
    checkout: {
      bg: 'linear-gradient(#e0f2fe, #f0f9ff)',
      floor: { bg: 'repeating-conic-gradient(#bfdbfe 0% 25%, #f8fafc 0% 50%) 0 0 / 30px 30px', h: 22, border: '#3b82f6' },
      decor: [
        { e: '🛒', x: 8, y: 34, s: 44 },
        { e: '🥫', x: 34, y: 30, s: 26 },
        { e: '🧃', x: 44, y: 30, s: 26 },
        { e: '🍪', x: 54, y: 30, s: 26 },
        { e: '💡', x: 72, y: 6, s: 24, anim: 'glow' },
      ],
      sign: '🛒 Brown\'s Supermarket',
      counter: { bg: '#60a5fa', border: '#2563eb', item: '🧾' },
    },
    aisle: {
      bg: 'linear-gradient(#f1f5f9, #e2e8f0)',
      floor: { bg: 'linear-gradient(#cbd5e1, #94a3b8)', h: 20, border: '#64748b' },
      decor: [
        { e: '🥛', x: 6, y: 28, s: 26 }, { e: '🥛', x: 14, y: 28, s: 26 },
        { e: '🍞', x: 6, y: 42, s: 26 }, { e: '🧀', x: 14, y: 42, s: 26 },
        { e: '🥚', x: 78, y: 28, s: 26 }, { e: '🥚', x: 86, y: 28, s: 26 },
        { e: '🥫', x: 78, y: 42, s: 26 }, { e: '🧃', x: 86, y: 42, s: 26 },
        { e: '💡', x: 46, y: 4, s: 24, anim: 'glow' },
      ],
      sign: '🥛 Milk · Eggs · Bread',
    },
    fruit: {
      bg: 'linear-gradient(#ecfdf5, #d1fae5)',
      floor: { bg: 'linear-gradient(#a7f3d0, #6ee7b7)', h: 20, border: '#10b981' },
      decor: [
        { e: '🍌', x: 8, y: 32, s: 30 }, { e: '🍊', x: 20, y: 34, s: 28 },
        { e: '🍇', x: 70, y: 32, s: 30 }, { e: '🍍', x: 84, y: 30, s: 32 },
        { e: '🍐', x: 40, y: 44, s: 24 }, { e: '🍋', x: 54, y: 44, s: 24 },
      ],
      sign: '🍎 Fruit',
    },
    home: {
      bg: 'linear-gradient(#fef3c7, #fde68a)',
      floor: { bg: 'repeating-linear-gradient(90deg, #d97706 0 40px, #b45309 40px 42px)', h: 22, border: '#92400e' },
      decor: [
        { e: '🪟', x: 12, y: 18, s: 48 },
        { e: '🖼️', x: 70, y: 20, s: 34 },
        { e: '🪴', x: 84, y: 44, s: 30 },
        { e: '🏠', x: 44, y: 6, s: 24 },
      ],
    },
  },
  steps: [
    {
      id: 'greet',
      ask: ASK_GREET,
      hintHe: 'אמרו למר בראון שאתם קונים בשביל אמא. I\'m shopping for… = אני קונה בשביל…',
      swapHintHe: 'אתם מר בראון! ברכו את הלקוח ושאלו אם אפשר לעזור.',
      options: [
        { say: SAY_GREET, correct: true },
        { say: SILLY_GREET.say, correct: false, reaction: SILLY_GREET.reaction },
      ],
      distractorWord: 'dinosaur',
      swapSilly: { say: 'Can I help you fly?', reaction: "Fly? I'm not a bird!" },
    },
    {
      id: 'need',
      ask: ASK_ITEM,
      hintHe: 'מה כתוב ראשון ברשימה של אמא? vegetables = ירקות',
      swapHintHe: 'שאלו את הלקוח מה הוא צריך.',
      options: [{ say: SAY_VEG, correct: true }],
      distractorWord: 'rocket',
      swapSilly: { say: 'Do you need a pet tiger?', reaction: 'A tiger? No! I need food!' },
    },
    {
      id: 'veg',
      ask: ASK_VEG,
      hintHe: 'בחרו ירקות: carrots = גזר, tomatoes = עגבניות, cucumbers = מלפפונים, potatoes = תפוחי אדמה…',
      swapHintHe: 'שאלו את הלקוח אילו ירקות הוא רוצה.',
      options: [],
      multi: { slot: 'veg', promptHe: PICK_HE, closer: 'please.', options: VEG },
      distractorWord: 'rocket',
      swapSilly: { say: 'Do you want a blue carrot?', reaction: 'A blue carrot? Carrots are orange!' },
    },
    {
      id: 'what-else',
      ask: ASK_WHAT_ELSE,
      hintHe: 'מה הלאה ברשימה? fruits = פירות',
      swapHintHe: 'שאלו את הלקוח מה עוד הוא צריך.',
      options: [{ say: SAY_FRUITS, correct: true }],
      distractorWord: 'cloud',
      swapSilly: { say: 'Do you want a bath too?', reaction: 'A bath? In a supermarket? No!' },
    },
    {
      id: 'fruits',
      ask: ASK_FRUITS,
      hintHe: 'בחרו פירות: apples = תפוחים, bananas = בננות, oranges = תפוזים, grapes = ענבים…',
      swapHintHe: 'שאלו את הלקוח אילו פירות הוא רוצה.',
      options: [],
      multi: { slot: 'fruit', promptHe: PICK_HE, closer: 'please.', options: FRUITS },
      distractorWord: 'rocket',
      swapSilly: { say: 'Do you want a square apple?', reaction: 'A square apple? Ha ha! No!' },
    },
    {
      id: 'anything',
      ask: ASK_EXTRA,
      hintHe: 'עוד משהו? milk products = מוצרי חלב',
      swapHintHe: 'שאלו את הלקוח אם הוא צריך עוד משהו.',
      options: [{ say: SAY_DAIRY, correct: true }],
      distractorWord: 'cloud',
      swapSilly: { say: 'Do you need one hundred?', reaction: 'One hundred? My bag is too small!' },
    },
    {
      id: 'dairy',
      ask: ASK_DAIRY,
      hintHe: 'בחרו מוצרי חלב: milk = חלב, cheese = גבינה, yogurt = יוגורט, butter = חמאה, eggs = ביצים',
      swapHintHe: 'שאלו את הלקוח אילו מוצרי חלב הוא רוצה.',
      options: [],
      multi: { slot: 'dairy', promptHe: PICK_HE, closer: 'please.', options: DAIRY },
      distractorWord: 'rocket',
      swapSilly: { say: 'Do you want hot ice?', reaction: 'Hot ice? There is no hot ice!' },
    },
    {
      id: 'list',
      ask: ASK_LIST,
      hintHe: 'מה כתוב בסוף הרשימה? sweets = ממתקים',
      swapHintHe: 'שאלו את הלקוח אם יש עוד משהו ברשימה.',
      options: [{ say: SAY_SWEETS, correct: true }],
      distractorWord: 'cloud',
      swapSilly: { say: 'Is a dragon on the list?', reaction: 'A dragon? No! Sweets!' },
    },
    {
      id: 'sweets',
      ask: ASK_SWEETS,
      hintHe: 'בחרו ממתקים: chocolate = שוקולד, candies = סוכריות, lollipops = סוכריות על מקל, cookies = עוגיות…',
      swapHintHe: 'שאלו את הלקוח אילו ממתקים הוא רוצה.',
      options: [],
      multi: { slot: 'sweets', promptHe: PICK_HE, closer: 'please.', options: SWEETS },
      distractorWord: 'rocket',
      swapSilly: { say: 'Do you want soap sweets?', reaction: 'Soap? Yuck! No way!' },
    },
    {
      id: 'bag',
      ask: ASK_BAG,
      hintHe: 'צריכים שקית? bag = שקית. Yes, please = כן, בבקשה. No, thank you = לא, תודה',
      swapHintHe: 'שאלו את הלקוח אם הוא צריך שקית.',
      options: [
        { say: SAY_YES, correct: true, icon: '🛍️', label: 'a bag' },
        { say: SAY_NO, correct: true, icon: '🚫', label: 'no bag' },
        { say: SILLY_BAG.say, correct: false, reaction: SILLY_BAG.reaction },
      ],
      distractorWord: 'sleeping',
      swapSilly: { say: 'Do you need a bag for your head?', reaction: 'For my head? Ha ha! No!' },
    },
    {
      id: 'pay',
      ask: ASK_PAY,
      hintHe: 'שלמו למר בראון. Here is the money = הנה הכסף',
      swapHintHe: 'בקשו מהלקוח לשלם.',
      options: [
        { say: SAY_PAY, correct: true },
        { say: SILLY_PAY.say, correct: false, reaction: SILLY_PAY.reaction },
      ],
      distractorWord: 'candy',
      swapSilly: { say: 'Can you pay with buttons?', reaction: 'Buttons? No! I have money!' },
    },
    {
      id: 'goodbye',
      ask: ASK_BYE,
      hintHe: 'הודו למר בראון ואחלו לו יום נעים גם. You too = גם לך',
      swapHintHe: 'הודו ללקוח ואחלו לו יום נעים.',
      options: [
        { say: SAY_BYE, correct: true },
        { say: SILLY_BYE.say, correct: false, reaction: SILLY_BYE.reaction },
      ],
      distractorWord: 'birthday',
      swapSilly: { say: 'Please sleep in the shop!', reaction: 'Sleep here? No! I want to go home!' },
    },
  ],
  makeAfterStep: 'sweets',
  makeSlots: [
    { slot: 'veg', titleHe: 'אילו ירקות? (בדיוק מה שהלקוח ביקש)', multi: true, choices: choicesOf(VEG) },
    { slot: 'fruit', titleHe: 'אילו פירות?', multi: true, choices: choicesOf(FRUITS) },
    { slot: 'dairy', titleHe: 'אילו מוצרי חלב?', multi: true, choices: choicesOf(DAIRY) },
    { slot: 'sweets', titleHe: 'אילו ממתקים?', multi: true, choices: choicesOf(SWEETS) },
  ],
  lines: {
    farewell: 'Goodbye! See you soon!',
    makeRight: "Yes! That's my shopping!",
    makeWrong: "No, that's not my shopping! Try again.",
  },
  phrases: [
    { speaker: 'mrbrown', en: ASK_GREET, he: he.greet },
    { speaker: 'kid', en: SAY_GREET, he: 'כן, בבקשה. אני קונה בשביל אמא שלי.' },
    { speaker: 'mrbrown', en: ASK_ITEM, he: he.item },
    { speaker: 'kid', en: SAY_VEG, he: 'ירקות, בבקשה.' },
    { speaker: 'mrbrown', en: ASK_VEG, he: he.veg },
    { speaker: 'kid', en: 'Carrots, tomatoes and corn, please.', he: 'גזר, עגבניות ותירס, בבקשה.' },
    { speaker: 'mrbrown', en: ASK_WHAT_ELSE, he: he.whatElse },
    { speaker: 'kid', en: SAY_FRUITS, he: 'פירות, בבקשה.' },
    { speaker: 'mrbrown', en: ASK_EXTRA, he: he.extra },
    { speaker: 'kid', en: SAY_DAIRY, he: 'מוצרי חלב, בבקשה.' },
    { speaker: 'mrbrown', en: ASK_LIST, he: he.list },
    { speaker: 'kid', en: SAY_SWEETS, he: 'ממתקים, בבקשה.' },
    { speaker: 'mrbrown', en: ASK_BAG, he: he.bag },
    { speaker: 'kid', en: SAY_YES, he: 'כן, בבקשה.' },
    { speaker: 'mrbrown', en: ASK_PAY, he: he.pay },
    { speaker: 'kid', en: SAY_PAY, he: 'הנה הכסף.' },
    { speaker: 'mrbrown', en: ASK_BYE, he: he.bye },
    { speaker: 'kid', en: SAY_BYE, he: 'תודה! גם לך! להתראות!' },
  ],
}

// ── Story ────────────────────────────────────────────────────────────────

const L = (text: string, heText: string): StoryLine => ({ text, he: heText })

const BYE: StoryChoice = { say: SAY_BYE, he: 'תודה! גם לך! להתראות!', icon: '👋' }
const LIST = { e: '📝', x: 30, y: 62, s: 30 }

const STORY: Story = {
  id: 'supermarket-story',
  title: "Mum's Shopping List",
  titleHe: 'רשימת הקניות של אמא',
  start: 'enter',
  coverPlace: 'aisle',
  introHe: [
    '🗨️ מר בראון מדבר — ואתם בוחרים מה לענות.',
    '🔀 כל בחירה משנה את הסיפור.',
    '🎤 כשאתם שומעים את המשפט שלכם — אמרו אותו בקול!',
  ],
  chapters: [
    { icon: '📝', he: 'הרשימה' },
    { icon: '👋', he: 'שלום' },
    { icon: '🥕', he: 'ירקות' },
    { icon: '🍎', he: 'פירות' },
    { icon: '🥛', he: 'מוצרי חלב' },
    { icon: '🍬', he: 'ממתקים' },
    { icon: '💰', he: 'בקופה' },
    { icon: '⭐', he: 'הסוף' },
  ],
  nodes: [
    {
      id: 'enter', place: 'aisle', chapter: 0, noCharacter: true,
      narrationHe: 'אמא נתנה לכם כסף ורשימת קניות ארוכה: ירקות, פירות, מוצרי חלב… ובסוף, באותיות קטנות — משהו מתוק! אתם נכנסים עם עגלה לסופרמרקט הענק.',
      lines: [],
      props: [LIST, { e: '🛒', x: 60, y: 66, s: 40 }],
      choices: [
        { say: 'Hello! Excuse me!', he: 'שלום! סליחה!', icon: '🙋', next: 'greet' },
        { say: 'Wow! This shop is so big!', he: 'וואו! החנות הזאת ענקית!', icon: '🤩', next: 'greet' },
      ],
    },
    {
      id: 'greet', place: 'aisle', chapter: 1,
      narrationHe: 'איש נחמד עם תג שם ועניבה מגיע אליכם. על התג כתוב: Mr. Brown.',
      lines: [L(ASK_GREET, he.greet)],
      choices: [
        { say: SAY_GREET, he: 'כן, בבקשה. אני קונה בשביל אמא שלי.', icon: '📝', next: 'need' },
      ],
    },
    {
      id: 'need', place: 'aisle', chapter: 2,
      narrationHe: 'אתם מסתכלים ברשימה של אמא. מה כתוב שם ראשון?',
      lines: [L(ASK_ITEM, he.item)],
      props: [LIST],
      choices: [
        { say: SAY_VEG, he: 'ירקות, בבקשה.', icon: '🥕', next: 'veg' },
      ],
    },
    {
      id: 'veg', place: 'fruit', chapter: 2,
      narrationHe: 'מר בראון מוביל אתכם לדוכן הירקות. הכול ירוק, אדום וכתום — וטרי טרי!',
      lines: [L(ASK_VEG, he.veg)],
      props: [{ e: '🥕', x: 36, y: 56, s: 26 }, { e: '🥦', x: 48, y: 56, s: 26 }, { e: '🍅', x: 60, y: 56, s: 26 }],
      pick: {
        key: 'veg', promptHe: PICK_HE, closer: 'please.',
        options: VEG,
        reply: L('Great! Vegetables are good for you!', 'מעולה! ירקות זה בריא!'),
        next: 'what-else',
      },
    },
    {
      id: 'what-else', place: 'fruit', chapter: 3,
      narrationHe: 'העגלה כבר מתמלאת. אתם מסמנים ✓ ברשימה ומסתכלים מה הלאה.',
      lines: [L(ASK_WHAT_ELSE, he.whatElse)],
      props: [LIST],
      choices: [
        { say: SAY_FRUITS, he: 'פירות, בבקשה.', icon: '🍎', next: 'fruits' },
      ],
    },
    {
      id: 'fruits', place: 'fruit', chapter: 3,
      narrationHe: 'ממש ליד הירקות יש הר של פירות צבעוניים. איזה ריח מתוק!',
      lines: [L(ASK_FRUITS, he.fruits)],
      pick: {
        key: 'fruit', promptHe: PICK_HE, closer: 'please.',
        options: FRUITS,
        reply: L('Mmm! Your mum will be happy!', 'ממממ! אמא שלכם תשמח!'),
        next: 'anything',
      },
    },
    {
      id: 'anything', place: 'aisle', chapter: 4,
      narrationHe: 'אתם מגיעים למקרר הגדול. בררר, קר פה!',
      lines: [L(ASK_EXTRA, he.extra)],
      props: [LIST],
      choices: [
        { say: SAY_DAIRY, he: 'מוצרי חלב, בבקשה.', icon: '🥛', next: 'dairy' },
      ],
    },
    {
      id: 'dairy', place: 'aisle', chapter: 4,
      narrationHe: 'מר בראון פותח את דלת המקרר. יש פה חלב, גבינות, יוגורטים ועוד.',
      lines: [L(ASK_DAIRY, he.dairy)],
      pick: {
        key: 'dairy', promptHe: PICK_HE, closer: 'please.',
        options: DAIRY,
        reply: L('Good! Everything is cold and fresh!', 'מצוין! הכול קר וטרי!'),
        next: 'list',
      },
    },
    {
      id: 'list', place: 'aisle', chapter: 5,
      narrationHe: 'אתם בודקים את הרשימה שוב… ובסוף, באותיות קטנות, אמא כתבה: "משהו מתוק!"',
      lines: [L(ASK_LIST, he.list)],
      props: [LIST],
      choices: [
        { say: SAY_SWEETS, he: 'ממתקים, בבקשה.', icon: '🍬', reply: L('Sweets? My favourite shelf!', 'ממתקים? המדף האהוב עליי!'), next: 'sweets' },
      ],
    },
    {
      id: 'sweets', place: 'aisle', chapter: 5,
      narrationHe: 'מדף הממתקים נוצץ בכל הצבעים. קשה לבחור!',
      lines: [L(ASK_SWEETS, he.sweets)],
      props: [{ e: '🍭', x: 40, y: 54, s: 28 }, { e: '🍫', x: 54, y: 54, s: 28 }],
      pick: {
        key: 'sweets', promptHe: PICK_HE, closer: 'please.',
        options: SWEETS,
        reply: L('Mmm! Just a little, okay? Ha ha!', 'ממממ! רק קצת, בסדר? חה חה!'),
        next: 'bag',
      },
    },
    {
      id: 'bag', place: 'checkout', chapter: 6,
      narrationHe: 'הגעתם לקופה. ביפ! ביפ! ביפ! כל הקניות על הדלפק — איזו ערימה!',
      lines: [L(ASK_BAG, he.bag)],
      choices: [
        { say: SAY_YES, he: 'כן, בבקשה.', icon: '🛍️', set: { bag: 'yes' }, next: 'pay' },
        { say: SAY_NO, he: 'לא, תודה.', icon: '🚫', set: { bag: 'no' }, reply: L('No bag? Okay, good luck! Ha ha!', 'בלי שקית? טוב, בהצלחה! חה חה!'), next: 'pay' },
      ],
    },
    {
      id: 'pay', place: 'checkout', chapter: 6,
      narrationHe: 'הגיע הזמן לשלם. אתם מכניסים יד לכיס…',
      lines: [L(ASK_PAY, he.pay)],
      choices: [
        {
          say: SAY_PAY, he: 'הנה הכסף.', icon: '💰', next: 'end-home',
          nextIf: [{ key: 'bag', value: 'no', next: 'end-juggle' }],
        },
        { say: 'Oh no! I forgot my money!', he: 'אוי לא! שכחתי את הכסף!', icon: '😱', next: 'end-helper' },
      ],
    },
    {
      id: 'end-home', place: 'checkout', chapter: 7, ending: 'home',
      narrationHe: 'מר בראון אורז הכול בשקית גדולה. קניתם הכול מהרשימה, בדיוק כמו שאמא ביקשה — היא תהיה כל כך גאה!',
      lines: [L(ASK_BYE, he.bye)],
      props: [{ e: '🛍️', x: 46, y: 54, s: 40 }],
      choices: [BYE],
    },
    {
      id: 'end-juggle', place: 'checkout', chapter: 7, ending: 'juggle',
      narrationHe: 'בלי שקית?! אתם מחזיקים הכול בידיים — גזר בכיס, בננות על הכתף, וביצים מתנדנדות על הראש!',
      lines: [L('Careful with the eggs! Ha ha! Take this box!', 'זהירות עם הביצים! חה חה! קחו את הקופסה הזאת!')],
      props: [{ e: '🥚', x: 44, y: 40, s: 26 }, { e: '🍌', x: 54, y: 52, s: 26 }, { e: '📦', x: 48, y: 66, s: 34 }],
      choices: [{ say: 'Thank you, Mr. Brown!', he: 'תודה, מר בראון!', icon: '📦' }],
    },
    {
      id: 'end-helper', place: 'fruit', chapter: 7, ending: 'helper',
      narrationHe: 'הכיס ריק! מר בראון מחייך ונותן לכם סינר קטן. אמא כבר בדרך לשלם.',
      lines: [L('No problem! You can help me with the apples!', 'אין בעיה! אתם יכולים לעזור לי עם התפוחים!')],
      props: [{ e: '🍎', x: 40, y: 56, s: 26 }, { e: '🍎', x: 48, y: 56, s: 26 }, { e: '🍎', x: 44, y: 48, s: 26 }],
      choices: [{ say: 'Okay! I love apples!', he: 'בסדר! אני אוהב/ת תפוחים!', icon: '🍎' }],
    },
  ],
  endings: [
    { id: 'home', emoji: '📝', title: 'Super Shopper', titleHe: 'קונים מעולים', descHe: 'קניתם בדיוק את מה שהיה ברשימה של אמא — והבאתם הכול הביתה בשקית.', place: 'home', withCharacter: false, props: [{ e: '🛍️', x: 44, y: 60, s: 40 }] },
    { id: 'juggle', emoji: '🤹', title: 'No-Bag Juggler', titleHe: 'להטוטני הקניות', descHe: 'ויתרתם על שקית — וכמעט הפלתם את הביצים! מר בראון הציל אתכם עם קופסה.', place: 'checkout', props: [{ e: '📦', x: 48, y: 66, s: 34 }, { e: '🥚', x: 44, y: 44, s: 26 }] },
    { id: 'helper', emoji: '🍎', title: 'Little Helper', titleHe: 'עוזרים קטנים', descHe: 'שכחתם את הכסף… ועזרתם למר בראון לסדר תפוחים.', place: 'fruit' },
  ],
}

export const BUNDLE: SceneBundle = { scene: SCENE, story: STORY }
