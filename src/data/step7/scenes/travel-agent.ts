import type { SceneBundle, Scene, SceneStep, Story, StoryChoice, StoryLine, KidOption } from '../types'

/**
 * Scene — "Planning a trip with a travel agent". The child plans a trip with
 * Nina: season, month, how many days, then big cities or nature. Cities: pick
 * a city, what to do there (up to 3), then real, famous places for each thing
 * chosen (owner, 31.12: the owner's own place lists). Nature: mountains, viewpoints or lakes, then one famous place.
 * The conversation branches with `next`; the place lists are filtered with
 * `when` on the activities the child chose. Role swap is hidden (it walks the
 * steps in a straight line and can't follow the branches).
 * Story: "Nina's Lost Tickets" — a small trip-planning adventure.
 */

// ── Nina's lines ──
const ASK_SEASON = 'Hello! I am Nina. Which season is your trip?'
const ASK_MONTH = 'Which month would you like to go?'
const ASK_DAYS = 'How many days is your trip?'
const ASK_TYPE = 'What would you like to see? Big cities or nature?'
const ASK_CITY = 'Which city would you like to visit?'
const askDo = (city: string) => `What would you like to do in ${city}?`
const ASK_SEE = 'Here are some great places. What would you like to visit?'
const ASK_NATURE = 'What do you like in nature?'
const ASK_MOUNTAIN = 'Which mountain would you like to climb?'
const ASK_VIEW = 'Which view would you like to see?'
const ASK_LAKE = 'Which lake would you like to see?'
const ASK_BOOK = 'Great plan! Shall I book your trip?'
const FAREWELL = 'Here are your tickets. Enjoy your trip!'

// ── the child's lines ──
const SAY_CITIES = 'Big cities, please.'
const SAY_NATURE = 'Nature, please.'
const SAY_YES = 'Yes, please!'
const SAY_BYE = 'Thank you! Goodbye!'

const SEASONS: [v: string, icon: string, he: string][] = [
  ['spring', '🌸', 'אביב'],
  ['summer', '☀️', 'קיץ'],
  ['autumn', '🍂', 'סתיו'],
  ['winter', '❄️', 'חורף'],
]
const MONTHS: [v: string, he: string][] = [
  ['January', 'ינואר'], ['February', 'פברואר'], ['March', 'מרץ'], ['April', 'אפריל'],
  ['May', 'מאי'], ['June', 'יוני'], ['July', 'יולי'], ['August', 'אוגוסט'],
  ['September', 'ספטמבר'], ['October', 'אוקטובר'], ['November', 'נובמבר'], ['December', 'דצמבר'],
]
const DAYS: [v: string, word: string, he: string][] = [
  ['4', 'Four', 'ארבעה'],
  ['7', 'Seven', 'שבעה'],
  ['12', 'Twelve', 'שנים־עשר'],
]
const sayDays = (word: string) => `${word} days, please.`

/** The cities: id, name, icon, Hebrew. */
const CITIES: [id: string, name: string, icon: string, he: string][] = [
  ['paris', 'Paris', '🗼', 'פריז'],
  ['london', 'London', '💂', 'לונדון'],
  ['new-york', 'New York', '🗽', 'ניו יורק'],
  ['athens', 'Athens', '🏛️', 'אתונה'],
]

/** What to do in a city ("pick several", up to 3). */
const ACTS = [
  { say: 'Eat in restaurants', he: 'לאכול במסעדות', icon: '🍽️', value: 'food' },
  { say: 'Visit museums and attractions', he: 'לבקר במוזיאונים ובאטרקציות', icon: '🎡', value: 'museums' },
  { say: 'Go shopping', he: 'לעשות קניות', icon: '🛍️', value: 'shopping' },
]
type Act = 'food' | 'museums' | 'shopping'
/**
 * A "pick several" answer is stored sorted and comma-joined ('food,shopping'), and `when` matches the
 * whole value — so a place for one activity lists every choice that includes it.
 */
const ACT_COMBOS = ['food', 'museums', 'shopping', 'food,museums', 'food,shopping', 'museums,shopping', 'food,museums,shopping']
const withAct = (a: Act) => ({ slot: 'do', values: ACT_COMBOS.filter(c => c.split(',').includes(a)) })

/**
 * Real, famous places per activity (owner, 31.12: the lists the owner chose). "museums" = museums and
 * attractions.
 */
const PLACES: Record<string, [act: Act, say: string, he: string, icon: string, value: string][]> = {
  paris: [
    ['food', 'Café de Flore', 'קפה דה פלור', '☕', 'cafe-de-flore'],
    ['food', 'Ladurée', 'לדורה (מקרונים)', '🧁', 'laduree'],
    ['food', 'La Charrette à Crêpes', 'לה שרט א קרפ (קרפים)', '🥞', 'charrette-crepes'],
    ['museums', 'The Louvre', 'מוזיאון הלובר', '🖼️', 'louvre'],
    ['museums', 'The Eiffel Tower', 'מגדל אייפל', '🗼', 'eiffel-tower'],
    ['museums', 'Disneyland Paris', 'דיסנילנד פריז', '🏰', 'disneyland-paris'],
    ['shopping', 'Galeries Lafayette', 'גלרי לפאייט', '🛍️', 'lafayette'],
    ['shopping', 'The Champs-Élysées', 'שאנז אליזה', '🛣️', 'champs-elysees'],
    ['shopping', 'BHV', 'בי אייץ׳ וי (חנות כלבו)', '🏬', 'bhv'],
  ],
  london: [
    ['food', 'The Rosebery', 'הרוזברי – מעולה לילדים', '🍰', 'rosebery'],
    ['food', 'Miel Bakery', 'מאפיית מיאל', '🥐', 'miel-bakery'],
    ['food', 'Gelupo', "ג'לופו – גלידה", '🍨', 'gelupo'],
    ['museums', 'The Natural History Museum', 'מוזיאון הטבע', '🦕', 'natural-history-london'],
    ['museums', 'Buckingham Palace', 'ארמון בקינגהאם', '👑', 'buckingham-palace'],
    ['museums', 'Madame Tussauds', 'מוזיאון השעווה מדאם טוסו', '🕴️', 'madame-tussauds'],
    ['shopping', 'Harrods', 'הארודס', '🛍️', 'harrods'],
    ['shopping', 'Hamleys toy shop', 'חנות הצעצועים המליס', '🧸', 'hamleys'],
  ],
  'new-york': [
    ['food', "Katz's Deli", 'המעדנייה של כץ', '🥪', 'katz'],
    ['food', 'Chelsea Market', "שוק צ'לסי", '🌮', 'chelsea-market'],
    ['museums', 'The Met Museum', 'מוזיאון המטרופוליטן', '🖼️', 'met'],
    ['museums', 'The Museum of Natural History', 'מוזיאון הטבע', '🦖', 'natural-history-ny'],
    ['museums', 'Times Square', 'טיימס סקוור', '🌃', 'times-square'],
    ['museums', 'The High Line', 'הַיי ליין', '🌿', 'high-line'],
    ['museums', 'Central Park', 'סנטרל פארק', '🌳', 'central-park'],
    ['museums', 'The Statue of Liberty', 'פסל החירות', '🗽', 'statue-of-liberty'],
    ['shopping', 'Fifth Avenue', 'השדרה החמישית', '🛍️', 'fifth-avenue'],
    ['shopping', "Macy's", "מייסיז", '🏬', 'macys'],
  ],
  athens: [
    ['food', 'The tavernas in Plaka', 'הטברנות בפלאקה', '🥙', 'plaka'],
    ['food', 'The Central Market', 'השוק המרכזי', '🫒', 'central-market'],
    ['museums', 'The Acropolis Museum', 'מוזיאון האקרופוליס', '🏛️', 'acropolis-museum'],
    ['museums', 'The National Archaeological Museum', 'המוזיאון הארכאולוגי הלאומי', '🏺', 'archaeological-museum'],
    ['museums', 'The Athens Zoo', 'גן החיות של אתונה', '🦒', 'athens-zoo'],
    ['museums', 'The Athens Planetarium', 'הפלנטריום של אתונה', '🔭', 'athens-planetarium'],
    ['shopping', 'Ermou Street', 'רחוב ארמו', '🛍️', 'ermou'],
    ['shopping', 'Monastiraki Flea Market', 'שוק הפשפשים במונסטירקי', '🧿', 'monastiraki'],
    ['shopping', 'The Mall Athens', 'הקניון של אתונה', '🏬', 'mall-athens'],
  ],
}

/** Nature: what the child likes, then 3 famous places for it. */
const NATURE: [id: string, say: string, icon: string, label: string, he: string][] = [
  ['mountains', 'Mountain climbing, please.', '🧗', 'mountain climbing', 'טיפוס הרים, בבקשה.'],
  ['views', 'Viewpoints, please.', '🔭', 'viewpoints', 'נקודות תצפית, בבקשה.'],
  ['lakes', 'Lakes, please.', '🏞️', 'lakes', 'אגמים, בבקשה.'],
]
const NATURE_PLACES: Record<string, [say: string, icon: string, label: string, value: string][]> = {
  mountains: [
    ['Mount Kilimanjaro, please.', '⛰️', 'Kilimanjaro', 'kilimanjaro'],
    ['Mount Fuji, please.', '🗻', 'Mount Fuji', 'fuji'],
    ['Mount Everest, please.', '🏔️', 'Everest', 'everest'],
  ],
  views: [
    ['The Grand Canyon, please.', '🏜️', 'Grand Canyon', 'grand-canyon'],
    ['Niagara Falls, please.', '💦', 'Niagara Falls', 'niagara'],
    ['Hanging Rock, please.', '🪨', 'Hanging Rock', 'hanging-rock'],
  ],
  lakes: [
    ['Lake Como, please.', '🏞️', 'Lake Como', 'como'],
    ['Lake Louise, please.', '🛶', 'Lake Louise', 'louise'],
    ['Lake Annecy, please.', '⛵', 'Lake Annecy', 'annecy'],
  ],
}

const bookStep = (id: string): SceneStep => ({
  id,
  ask: ASK_BOOK,
  hintHe: 'נינה שואלת אם להזמין לכם את הטיול. Yes, please = כן, בבקשה. book = להזמין',
  swapHintHe: 'שאלו את הלקוח אם להזמין לו את הטיול.',
  options: [{ say: SAY_YES, correct: true, next: 'end' }],
  distractorWord: 'maybe',
  swapSilly: { say: 'Shall I book you a trip to the moon?', reaction: 'The moon? No, thank you!' },
})

/** One city: what to do there, then the places for those things, then booking. */
function cityBranch([id, name, , he]: (typeof CITIES)[number]): SceneStep[] {
  return [
    {
      id: `do-${id}`,
      ask: askDo(name),
      hintHe: `מה תרצו לעשות ב${he}? אפשר לבחור עד 3: eat in restaurants = לאכול במסעדות, visit museums and attractions = לבקר במוזיאונים ובאטרקציות, go shopping = לעשות קניות`,
      swapHintHe: `שאלו את הלקוח מה הוא רוצה לעשות ב${he}.`,
      options: [],
      multi: { slot: 'do', max: 3, promptHe: 'בחרו עד 3 דברים', closer: 'please.', options: ACTS },
      distractorWord: 'swim',
      swapSilly: { say: `Would you like to sleep all day in ${name}?`, reaction: 'Sleep all day? No way!' },
    },
    {
      id: `see-${id}`,
      ask: ASK_SEE,
      hintHe: `אלה מקומות אמיתיים ומפורסמים ב${he}! בחרו לאן תרצו ללכת. visit = לבקר`,
      swapHintHe: 'הציעו ללקוח מקומות מפורסמים ושאלו לאן הוא רוצה ללכת.',
      options: [],
      multi: {
        slot: 'see', promptHe: 'בחרו לאן תרצו ללכת', closer: 'please.',
        options: PLACES[id].map(([act, say, heText, icon, value]) => ({ say, he: heText, icon, value, proper: true, when: withAct(act) })),
      },
      distractorWord: 'moon',
      swapSilly: { say: 'Would you like to visit a bus stop?', reaction: 'A bus stop? Ha ha! No, thank you!' },
    },
    bookStep(`book-${id}`),
  ]
}

function natureStep(id: string, ask: string, hintHe: string): SceneStep {
  return {
    id,
    ask,
    hintHe,
    swapHintHe: 'שאלו את הלקוח לאן הוא רוצה לנסוע בטבע.',
    options: NATURE_PLACES[id].map(([say, icon, label, value]): KidOption => ({ say, correct: true, icon, label, pick: { slot: 'place', value }, next: 'book' })),
    distractorWord: 'moon',
    swapSilly: { say: 'Would you like to see my kitchen?', reaction: 'Your kitchen? Ha ha! No, thank you!' },
  }
}

const SCENE: Scene = {
  id: 'travel-agent',
  title: 'Planning a Trip',
  titleHe: 'מתכננים טיול עם סוכן נסיעות',
  emoji: '✈️',
  character: { speaker: 'nina', name: 'Nina', nameHe: 'נינה', emoji: '👩‍💼' },
  result: 'items',
  ui: {
    gradient: 'from-sky-400 to-blue-500',
    cardEn: 'Plan your dream trip!',
    cardHe: 'מתכננים טיול חלומי — באנגלית!',
    subtitleHe: 'בסוכנות הנסיעות — מתכננים טיול באנגלית',
    sign: "✈️ Nina's Travel",
    stagePlace: 'office',
    introHe: {
      order: 'נינה סוכנת הנסיעות שואלת — אתם בוחרים מה לענות. אחרי שבוחרים, אמרו את המשפט בקול!',
      build: 'הפעם בונים את התשובה לבד: בחרו מה אתם רוצים והקישו על המילים לפי הסדר.',
      swap: 'מתחלפים! אתם נינה — שאלו את הלקוח לאן הוא רוצה לנסוע.',
    },
    startEn: "Let's plan!", startHe: 'נכנסים לסוכנות הנסיעות',
    swapTab: '👩‍💼 Be Nina',
    hideTabs: ['story', 'swap'], // owner, 30.12: no Story tab
    orderTab: "🗣️ Let's talk",
    swapStartEn: 'Open the office!', swapStartHe: 'פותחים את הסוכנות',
    swapAskHe: 'מה נינה אומרת עכשיו?',
    swapSayHe: 'אמרו את המשפט של נינה בקול!',
    makeTitleHe: 'בחרו בדיוק את מה שהלקוח ביקש:',
    serveEn: 'Here are your tickets!', serveHe: 'תנו ללקוח את הכרטיסים',
    doneEn: 'Your trip is ready!', doneHe: 'תכננתם טיול באנגלית — כל הכבוד!',
    swapDoneEn: 'Great job, Nina!', swapDoneHe: 'הייתם נינה ותכננתם ללקוח טיול באנגלית!',
    customerName: 'Traveller',
    learnHe: 'אלה המשפטים של השיחה בסוכנות הנסיעות. לחצו על 🔊 כדי לשמוע — ואמרו אותם בקול. אחר כך נסו לתכנן טיול לבד!',
  },
  places: {
    office: {
      bg: 'linear-gradient(#e0f2fe, #bae6fd)',
      floor: { bg: 'repeating-linear-gradient(90deg, #fcd34d 0 40px, #fbbf24 40px 80px)', h: 22, border: '#d97706' },
      decor: [
        { e: '🗺️', x: 8, y: 28, s: 40 },
        { e: '🌍', x: 80, y: 28, s: 38, anim: 'float' },
        { e: '✈️', x: 40, y: 8, s: 30, anim: 'cloud' },
        { e: '🧳', x: 30, y: 44, s: 26 },
        { e: '🏝️', x: 62, y: 42, s: 28 },
      ],
      sign: "✈️ Nina's Travel",
      counter: { bg: '#38bdf8', border: '#0284c7', item: '🎫' },
    },
    outside: {
      bg: 'linear-gradient(#7dd3fc, #fef9c3)',
      floor: { bg: 'linear-gradient(#e7e5e4, #d6d3d1)', h: 22, border: '#a8a29e' },
      decor: [
        { e: '☀️', x: 78, y: 4, s: 48, anim: 'glow' },
        { e: '🏢', x: 10, y: 26, s: 70 },
        { e: '🌳', x: 62, y: 30, s: 56 },
        { e: '✈️', x: 40, y: 10, s: 28, anim: 'cloud' },
      ],
      sign: "✈️ Nina's Travel",
    },
    city: {
      bg: 'linear-gradient(#fbcfe8, #c4b5fd)',
      floor: { bg: 'linear-gradient(#9ca3af, #6b7280)', h: 22, border: '#4b5563' },
      decor: [
        { e: '🏙️', x: 6, y: 26, s: 66 },
        { e: '🌆', x: 66, y: 28, s: 60 },
        { e: '☁️', x: 40, y: 6, s: 30, anim: 'cloud' },
      ],
    },
    nature: {
      bg: 'linear-gradient(#7dd3fc, #bbf7d0)',
      floor: { bg: 'linear-gradient(#86efac, #4ade80)', h: 24, border: '#16a34a' },
      decor: [
        { e: '🏔️', x: 8, y: 24, s: 70 },
        { e: '🌲', x: 70, y: 34, s: 48 },
        { e: '☀️', x: 80, y: 4, s: 44, anim: 'glow' },
        { e: '🦅', x: 44, y: 12, s: 26, anim: 'float' },
      ],
    },
  },
  steps: [
    {
      id: 'season',
      ask: ASK_SEASON,
      hintHe: 'באיזו עונה הטיול? spring = אביב, summer = קיץ, autumn = סתיו, winter = חורף',
      swapHintHe: 'אתם נינה! שאלו את הלקוח באיזו עונה הטיול.',
      grid: true,
      options: SEASONS.map(([v, icon]): KidOption => ({ say: `In ${v}.`, correct: true, icon, label: v, pick: { slot: 'season', value: v } })),
      distractorWord: 'night',
      swapSilly: { say: 'Which season is your birthday cake?', reaction: 'My cake? Ha ha! I want a trip!' },
    },
    {
      id: 'month',
      ask: ASK_MONTH,
      hintHe: 'באיזה חודש? January = ינואר, April = אפריל, July = יולי, October = אוקטובר…',
      swapHintHe: 'שאלו את הלקוח באיזה חודש הוא רוצה לנסוע.',
      grid: true,
      options: MONTHS.map(([v]): KidOption => ({ say: `In ${v}.`, correct: true, label: v, pick: { slot: 'month', value: v } })),
      distractorWord: 'Monday',
      swapSilly: { say: 'Would you like to go in the bath?', reaction: 'In the bath? No! On a trip!' },
    },
    {
      id: 'days',
      ask: ASK_DAYS,
      hintHe: 'כמה ימים? four = ארבעה, seven = שבעה, twelve = שנים־עשר. days = ימים',
      swapHintHe: 'שאלו את הלקוח כמה ימים יהיה הטיול.',
      grid: true,
      options: DAYS.map(([v, word]): KidOption => ({ say: sayDays(word), correct: true, label: `${v} days`, pick: { slot: 'days', value: v } })),
      distractorWord: 'weeks',
      swapSilly: { say: 'How many socks do you have?', reaction: 'Socks? Ha ha! I want a trip!' },
    },
    {
      id: 'type',
      ask: ASK_TYPE,
      hintHe: 'מה תרצו לראות? big cities = ערים גדולות, nature = טבע',
      swapHintHe: 'שאלו את הלקוח אם הוא רוצה ערים גדולות או טבע.',
      options: [
        { say: SAY_CITIES, correct: true, icon: '🏙️', label: 'big cities', next: 'city' },
        { say: SAY_NATURE, correct: true, icon: '🌳', label: 'nature', next: 'nature' },
      ],
      distractorWord: 'moon',
      swapSilly: { say: 'Would you like to see my cat?', reaction: 'Your cat? Ha ha! I want a trip!' },
    },
    {
      id: 'city',
      ask: ASK_CITY,
      hintHe: 'לאיזו עיר תרצו לנסוע? Paris = פריז, London = לונדון, New York = ניו יורק, Athens = אתונה',
      swapHintHe: 'שאלו את הלקוח לאיזו עיר הוא רוצה לנסוע.',
      options: CITIES.map(([id, name, icon]): KidOption => ({ say: `${name}, please.`, correct: true, icon, label: name, pick: { slot: 'city', value: id }, next: `do-${id}` })),
      distractorWord: 'Tokyo',
      swapSilly: { say: 'Which city is in your pocket?', reaction: 'My pocket? Ha ha! No city there!' },
    },
    ...CITIES.flatMap(cityBranch),
    {
      id: 'nature',
      ask: ASK_NATURE,
      hintHe: 'מה אתם אוהבים בטבע? mountain climbing = טיפוס הרים, viewpoints = נקודות תצפית, lakes = אגמים',
      swapHintHe: 'שאלו את הלקוח מה הוא אוהב בטבע.',
      options: NATURE.map(([id, say, icon, label]): KidOption => ({ say, correct: true, icon, label, next: id })),
      distractorWord: 'shopping',
      swapSilly: { say: 'Do you like the rain in your shoes?', reaction: 'Rain in my shoes? Yuck!' },
    },
    natureStep('mountains', ASK_MOUNTAIN, 'על איזה הר תרצו לטפס? climb = לטפס, mount = הר'),
    natureStep('views', ASK_VIEW, 'איזה נוף תרצו לראות? view = נוף. Grand Canyon = הגרנד קניון (אמריקה), Niagara Falls = מפלי ניאגרה (קנדה), Hanging Rock = הנגינג רוק (אוסטרליה)'),
    natureStep('lakes', ASK_LAKE, 'איזה אגם תרצו לראות? lake = אגם. Lake Como = אגם קומו (איטליה), Lake Louise = אגם לואיז (קנדה), Lake Annecy = אגם אנסי (צרפת)'),
    bookStep('book'),
  ],
  // Role swap is hidden (it can't follow the branches); these slots name the first answers in the result row.
  makeAfterStep: 'days',
  makeSlots: [
    { slot: 'season', titleHe: 'באיזו עונה?', choices: SEASONS.map(([v, icon]) => ({ value: v, icon, label: v })) },
    { slot: 'month', titleHe: 'באיזה חודש?', choices: MONTHS.map(([v]) => ({ value: v, icon: '📅', label: v })) },
    { slot: 'days', titleHe: 'כמה ימים?', choices: DAYS.map(([v]) => ({ value: v, icon: '🗓️', label: `${v} days` })) },
  ],
  lines: {
    farewell: FAREWELL,
    makeRight: "Yes! That's my trip!",
    makeWrong: "No, that's not my trip! Try again.",
  },
  phrases: [
    { speaker: 'nina', en: ASK_SEASON, he: 'שלום! אני נינה. באיזו עונה הטיול שלכם?' },
    { speaker: 'kid', en: 'In summer.', he: 'בקיץ.' },
    { speaker: 'nina', en: ASK_MONTH, he: 'באיזה חודש תרצו לנסוע?' },
    { speaker: 'kid', en: 'In July.', he: 'ביולי.' },
    { speaker: 'nina', en: ASK_DAYS, he: 'כמה ימים הטיול שלכם?' },
    { speaker: 'kid', en: sayDays('Seven'), he: 'שבעה ימים, בבקשה.' },
    { speaker: 'nina', en: ASK_TYPE, he: 'מה תרצו לראות? ערים גדולות או טבע?' },
    { speaker: 'kid', en: SAY_CITIES, he: 'ערים גדולות, בבקשה.' },
    { speaker: 'nina', en: ASK_CITY, he: 'לאיזו עיר תרצו לנסוע?' },
    { speaker: 'kid', en: 'Paris, please.', he: 'פריז, בבקשה.' },
    { speaker: 'nina', en: askDo('Paris'), he: 'מה תרצו לעשות בפריז?' },
    { speaker: 'kid', en: 'Visit museums and attractions and go shopping, please.', he: 'לבקר במוזיאונים ובאטרקציות ולעשות קניות, בבקשה.' },
    { speaker: 'nina', en: ASK_SEE, he: 'הנה כמה מקומות נהדרים. לאן תרצו ללכת?' },
    { speaker: 'nina', en: ASK_NATURE, he: 'מה אתם אוהבים בטבע?' },
    { speaker: 'kid', en: 'Lakes, please.', he: 'אגמים, בבקשה.' },
    { speaker: 'nina', en: ASK_BOOK, he: 'תוכנית מעולה! להזמין לכם את הטיול?' },
    { speaker: 'kid', en: SAY_YES, he: 'כן, בבקשה!' },
    { speaker: 'nina', en: FAREWELL, he: 'הנה הכרטיסים שלכם. טיול מהנה!' },
  ],
}

// ── Story ────────────────────────────────────────────────────────────────

const L = (text: string, heText: string): StoryLine => ({ text, he: heText })

const BYE: StoryChoice = { say: SAY_BYE, he: 'תודה! להתראות!', icon: '👋' }
const COME_IN = L('Hello! Come in! I can plan your trip!', 'שלום! היכנסו! אני יכולה לתכנן לכם טיול!')

const STORY: Story = {
  id: 'travel-agent-story',
  title: "Nina's Lost Tickets",
  titleHe: 'הכרטיסים האבודים של נינה',
  start: 'door',
  coverPlace: 'outside',
  introHe: [
    '🗨️ נינה סוכנת הנסיעות מדברת — ואתם בוחרים מה לענות.',
    '🔀 כל בחירה משנה את הסיפור — ואת המקום שאליו תטוסו!',
    '🎤 כשאתם שומעים את המשפט שלכם — אמרו אותו בקול!',
  ],
  chapters: [
    { icon: '🏢', he: 'הסוכנות' },
    { icon: '🌸', he: 'עונה' },
    { icon: '🗓️', he: 'ימים' },
    { icon: '🗺️', he: 'עיר או טבע' },
    { icon: '📍', he: 'לאן?' },
    { icon: '🎫', he: 'הכרטיסים' },
    { icon: '🧳', he: 'מוכנים' },
    { icon: '⭐', he: 'הסוף' },
  ],
  nodes: [
    {
      id: 'door', place: 'outside', chapter: 0, noCharacter: true,
      narrationHe: 'החופש מתחיל! אתם עומדים מול סוכנות נסיעות קטנה עם מטוס על השלט. בחלון יש מפה ענקית של העולם.',
      lines: [],
      choices: [
        { say: 'Hello! Is anybody here?', he: 'שלום! יש פה מישהו?', icon: '🗣️', reply: COME_IN, next: 'season' },
        { say: 'I would like a trip, please.', he: 'הייתי רוצה טיול, בבקשה.', icon: '✈️', reply: COME_IN, next: 'season' },
      ],
    },
    {
      id: 'season', place: 'office', chapter: 1,
      narrationHe: 'נינה מחייכת מאחורי שולחן מלא במפות, גלויות וכרטיסי טיסה.',
      lines: [L(ASK_SEASON, 'שלום! אני נינה. באיזו עונה הטיול שלכם?')],
      choices: [
        { say: 'In summer.', he: 'בקיץ.', icon: '☀️', next: 'days' },
        { say: 'In winter.', he: 'בחורף.', icon: '❄️', next: 'days' },
        { say: 'In spring.', he: 'באביב.', icon: '🌸', next: 'days' },
      ],
    },
    {
      id: 'days', place: 'office', chapter: 2,
      narrationHe: 'נינה פותחת לוח שנה גדול. כמה ימים תהיו בטיול?',
      lines: [L(ASK_DAYS, 'כמה ימים הטיול שלכם?')],
      props: [{ e: '🗓️', x: 46, y: 44, s: 34 }],
      choices: [
        { say: sayDays('Four'), he: 'ארבעה ימים, בבקשה.', icon: '4️⃣', next: 'type' },
        { say: sayDays('Seven'), he: 'שבעה ימים, בבקשה.', icon: '7️⃣', next: 'type' },
        {
          say: 'One hundred days, please!', he: 'מאה ימים, בבקשה!', icon: '💯',
          silly: L("One hundred days? That's too long! Try again.", 'מאה ימים? זה ארוך מדי! נסו שוב.'),
        },
      ],
    },
    {
      id: 'type', place: 'office', chapter: 3,
      narrationHe: 'נינה מסובבת גלובוס גדול. הוא מסתובב, מסתובב… לאן תטוסו?',
      lines: [L(ASK_TYPE, 'מה תרצו לראות? ערים גדולות או טבע?')],
      props: [{ e: '🌍', x: 46, y: 42, s: 40 }],
      choices: [
        { say: SAY_CITIES, he: 'ערים גדולות, בבקשה.', icon: '🏙️', next: 'city' },
        { say: SAY_NATURE, he: 'טבע, בבקשה.', icon: '🌳', next: 'nature' },
        {
          say: 'The moon, please!', he: 'לירח, בבקשה!', icon: '🌙',
          silly: L("The moon? I can't send you to the moon! Try again.", 'לירח? אני לא יכולה לשלוח אתכם לירח! נסו שוב.'),
        },
      ],
    },
    {
      id: 'city', place: 'office', chapter: 4,
      narrationHe: 'נינה מראה לכם תמונות: מגדל אייפל בפריז, והאוטובוסים האדומים של לונדון.',
      lines: [L(ASK_CITY, 'לאיזו עיר תרצו לנסוע?')],
      props: [{ e: '🗼', x: 34, y: 42, s: 32 }, { e: '🚌', x: 58, y: 46, s: 30 }],
      choices: [
        { say: 'Paris, please.', he: 'פריז, בבקשה.', icon: '🗼', set: { dest: 'paris' }, reply: L('Paris! Ooh la la!', 'פריז! או-לה-לה!'), next: 'tickets' },
        { say: 'London, please.', he: 'לונדון, בבקשה.', icon: '💂', set: { dest: 'london' }, reply: L('London! Lovely!', 'לונדון! נהדר!'), next: 'tickets' },
      ],
    },
    {
      id: 'nature', place: 'office', chapter: 4,
      narrationHe: 'נינה מראה לכם תמונות: אגם כחול ושקט, והר גבוה עם שלג על הפסגה.',
      lines: [L(ASK_NATURE, 'מה אתם אוהבים בטבע?')],
      props: [{ e: '🏞️', x: 34, y: 42, s: 32 }, { e: '🏔️', x: 58, y: 42, s: 32 }],
      choices: [
        { say: 'Lakes, please.', he: 'אגמים, בבקשה.', icon: '🏞️', set: { dest: 'lake' }, reply: L('A lake! So blue and quiet!', 'אגם! כל כך כחול ושקט!'), next: 'tickets' },
        { say: 'Mountain climbing, please.', he: 'טיפוס הרים, בבקשה.', icon: '🧗', set: { dest: 'mountain' }, reply: L('Mountains! So high!', 'הרים! כל כך גבוה!'), next: 'tickets' },
      ],
    },
    {
      id: 'tickets', place: 'office', chapter: 5,
      narrationHe: 'נינה מדפיסה את הכרטיסים — ופתאום רוח חזקה נכנסת מהחלון! הכרטיסים עפים לכל עבר!',
      lines: [L('Oh no! The wind! My tickets are flying! Please help me!', 'אוי לא! הרוח! הכרטיסים שלי עפים! בבקשה תעזרו לי!')],
      event: {
        kind: 'find', target: '🎫', count: 3,
        decoys: ['🗺️', '📷', '🧳', '🕶️', '🧢', '📘', '✏️', '🌂'],
        promptHe: 'מצאו את 3 הכרטיסים שעפו!',
        doneLine: L('My tickets! Thank you! You are a great helper!', 'הכרטיסים שלי! תודה! אתם עוזרים מצוינים!'),
      },
      next: 'ready',
    },
    {
      id: 'ready', place: 'office', chapter: 6,
      narrationHe: 'הכרטיסים בידיים שלכם, המזוודה ארוזה. הגיע הזמן לטוס!',
      lines: [L(FAREWELL, 'הנה הכרטיסים שלכם. טיול מהנה!')],
      props: [{ e: '🎫', x: 40, y: 46, s: 30 }, { e: '🧳', x: 56, y: 48, s: 32 }],
      choices: [
        {
          say: 'Thank you, Nina!', he: 'תודה, נינה!', icon: '😊', next: 'end-paris',
          nextIf: [
            { key: 'dest', value: 'london', next: 'end-london' },
            { key: 'dest', value: 'lake', next: 'end-lake' },
            { key: 'dest', value: 'mountain', next: 'end-mountain' },
          ],
        },
      ],
    },
    {
      id: 'end-paris', place: 'city', chapter: 7, ending: 'paris',
      narrationHe: 'נחתתם בפריז! אתם עומדים מול מגדל אייפל ואוכלים קרואסון חם.',
      lines: [L('Look! The Eiffel Tower! Have fun in Paris!', 'תראו! מגדל אייפל! תהנו בפריז!')],
      props: [{ e: '🗼', x: 46, y: 30, s: 56 }, { e: '🥐', x: 30, y: 56, s: 26 }],
      choices: [BYE],
    },
    {
      id: 'end-london', place: 'city', chapter: 7, ending: 'london',
      narrationHe: 'נחתתם בלונדון! אוטובוס אדום עובר לידכם, והשעון הגדול ביג בן מצלצל.',
      lines: [L('Look! A red bus! Have fun in London!', 'תראו! אוטובוס אדום! תהנו בלונדון!')],
      props: [{ e: '🚌', x: 40, y: 50, s: 40 }, { e: '🕰️', x: 60, y: 30, s: 36 }],
      choices: [BYE],
    },
    {
      id: 'end-lake', place: 'nature', chapter: 7, ending: 'lake',
      narrationHe: 'אתם בסירה קטנה על אגם כחול. ברווזים שוחים לידכם, והמים נוצצים בשמש.',
      lines: [L('Look! Ducks on the lake! Have a lovely time!', 'תראו! ברווזים על האגם! שיהיה לכם זמן נהדר!')],
      props: [{ e: '🛶', x: 44, y: 50, s: 40 }, { e: '🦆', x: 64, y: 54, s: 26 }],
      choices: [BYE],
    },
    {
      id: 'end-mountain', place: 'nature', chapter: 7, ending: 'mountain',
      narrationHe: 'טיפסתם עד לפסגה! מכאן רואים את כל העולם — העננים מתחתיכם.',
      lines: [L('You are at the top! Well done!', 'הגעתם לפסגה! כל הכבוד!')],
      props: [{ e: '🚩', x: 30, y: 26, s: 30 }, { e: '☁️', x: 56, y: 40, s: 34 }],
      choices: [{ say: 'Wow! I can see everything!', he: 'וואו! אני רואה הכול!', icon: '🤩' }],
    },
  ],
  endings: [
    { id: 'paris', emoji: '🗼', title: 'Hello, Paris!', titleHe: 'שלום, פריז!', descHe: 'טסתם לפריז וראיתם את מגדל אייפל.', place: 'city', withCharacter: false, props: [{ e: '🗼', x: 46, y: 30, s: 56 }] },
    { id: 'london', emoji: '💂', title: 'Hello, London!', titleHe: 'שלום, לונדון!', descHe: 'טסתם ללונדון ונסעתם באוטובוס אדום.', place: 'city', withCharacter: false, props: [{ e: '🚌', x: 40, y: 50, s: 40 }] },
    { id: 'lake', emoji: '🛶', title: 'The Blue Lake', titleHe: 'האגם הכחול', descHe: 'שטתם בסירה על אגם כחול עם ברווזים.', place: 'nature', withCharacter: false, props: [{ e: '🛶', x: 44, y: 50, s: 40 }] },
    { id: 'mountain', emoji: '🏔️', title: 'On Top of the World', titleHe: 'על פסגת העולם', descHe: 'טיפסתם עד לפסגת ההר הגבוה.', place: 'nature', withCharacter: false, props: [{ e: '🚩', x: 30, y: 26, s: 30 }] },
  ],
}

export const BUNDLE: SceneBundle = { scene: SCENE, story: STORY }
