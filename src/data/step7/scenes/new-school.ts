import type { SceneBundle, Scene, SceneStep, KidOption } from '../types'

/**
 * Scene — "Starting a new school" (owner, 30.12). The child meets Mrs. Green, the principal. She asks how
 * the child feels (owner, 31.12: replaces the typed name), then about their grade, favourite subjects,
 * break time, hobbies and wishes, offers special subjects, and says goodbye. No Story tab and no role swap.
 */

// ── Mrs. Green's lines ──
const ASK_FEEL = 'Hello! I am Mrs. Green, the principal. How are you feeling today?'
const ASK_GRADE = 'Welcome to our school! Which grade are you in?'
const ASK_LIKE = 'Which subjects do you like to learn at school?'
const ASK_BEST = 'Which subject are you best at?'
const ASK_IMPROVE = 'Which subject would you like to get better at?'
const ASK_BREAK = 'What do you like to do at break time?'
const ASK_HOBBIES = 'What are your hobbies after school?'
const ASK_WISH = 'What would you like to have at your new school?'
const ASK_SPECIAL = 'We have special subjects at our school. What would you like to learn?'
const ASK_BYE = 'It was very nice to meet you! We will be happy to see you at our school.'
const FAREWELL = 'See you next year!'

// ── the child's lines ──
const SAY_THANKS = 'Thank you very much.'

type Opt = { say: string; he: string; icon: string; value: string; proper?: boolean }

const SUBJECTS: Opt[] = [
  { say: 'Math', he: 'מתמטיקה', icon: '🔢', value: 'math' },
  { say: 'English', he: 'אנגלית', icon: '🇬🇧', value: 'english', proper: true },
  { say: 'Sports', he: 'ספורט', icon: '⚽', value: 'sports' },
  { say: 'Art', he: 'אומנות', icon: '🎨', value: 'art' },
  { say: 'Music', he: 'מוסיקה', icon: '🎵', value: 'music' },
  { say: 'Science', he: 'מדעים', icon: '🔬', value: 'science' },
  { say: 'Hebrew', he: 'עברית', icon: '📖', value: 'hebrew', proper: true },
]
const BREAK: Opt[] = [
  { say: 'Play basketball', he: 'לשחק כדורסל', icon: '🏀', value: 'basketball' },
  { say: 'Play football', he: 'לשחק כדורגל', icon: '⚽', value: 'football' },
  { say: 'Dance', he: 'לרקוד', icon: '💃', value: 'dance' },
  { say: 'Talk with friends', he: 'לדבר עם חברים', icon: '💬', value: 'talk' },
  { say: 'Play board games', he: 'לשחק משחקי קופסה', icon: '🎲', value: 'board-games' },
  { say: 'Play cards', he: 'לשחק בקלפים', icon: '🃏', value: 'cards' },
  { say: 'Read a book', he: 'לקרוא ספר', icon: '📚', value: 'read' },
]
const HOBBIES: Opt[] = [
  { say: 'Judo', he: "ג'ודו", icon: '🥋', value: 'judo' },
  { say: 'Basketball', he: 'כדורסל', icon: '🏀', value: 'basketball' },
  { say: 'Football', he: 'כדורגל', icon: '⚽', value: 'football' },
  { say: 'Chess', he: 'שחמט', icon: '♟️', value: 'chess' },
  { say: 'Dancing', he: 'ריקודים', icon: '💃', value: 'dancing' },
  { say: 'Reading books', he: 'לקרוא ספרים', icon: '📚', value: 'reading' },
  { say: 'Meeting friends', he: 'להיפגש עם חברים', icon: '👫', value: 'friends' },
  { say: 'Swimming', he: 'שחייה', icon: '🏊', value: 'swimming' },
  { say: 'Scouts', he: 'צופים', icon: '⛺', value: 'scouts' },
  { say: 'Playing the guitar', he: 'לנגן בגיטרה', icon: '🎸', value: 'guitar' },
  { say: 'Playing the piano', he: 'לנגן בפסנתר', icon: '🎹', value: 'piano' },
  { say: 'Playing the drums', he: 'לנגן בתופים', icon: '🥁', value: 'drums' },
]
const WISHES: Opt[] = [
  { say: 'New friends', he: 'חברים חדשים', icon: '👫', value: 'friends' },
  { say: 'Help with my studies', he: 'עזרה בלימודים', icon: '📝', value: 'help' },
  { say: 'Lots of school trips', he: 'הרבה טיולים', icon: '🚌', value: 'trips' },
  { say: 'Special subjects', he: 'מקצועות מיוחדים', icon: '⭐', value: 'special' },
]
const SPECIAL: Opt[] = [
  { say: 'Chess', he: 'שחמט', icon: '♟️', value: 'chess' },
  { say: 'Space', he: 'חלל', icon: '🚀', value: 'space' },
  { say: 'Robotics', he: 'רובוטיקה', icon: '🤖', value: 'robotics' },
  { say: 'Farming', he: 'חקלאות – לגדל ירקות', icon: '🥕', value: 'farming' },
  { say: 'Dog training', he: 'אילוף כלבים', icon: '🐕', value: 'dog-training' },
  { say: 'Baking', he: 'אפייה', icon: '🧁', value: 'baking' },
  { say: 'Fashion design', he: 'עיצוב בגדים', icon: '👗', value: 'fashion' },
  { say: 'Carpentry', he: 'נגרות', icon: '🪚', value: 'carpentry' },
]

/** A "pick several" step whose answer starts with `lead`: "I like math, English and art." */
function pickStep(id: string, ask: string, slot: string, lead: string, options: Opt[], hintHe: string, promptHe: string, distractorWord: string): SceneStep {
  return {
    id,
    ask,
    hintHe,
    swapHintHe: 'אתם המנהלת!',
    options: [],
    multi: { slot, lead, closer: '', promptHe, options },
    distractorWord,
    swapSilly: { say: 'Do you like to eat your homework?', reaction: 'Eat my homework? Ha ha! No!' },
  }
}

/** One subject from the list ("I am best at math."). */
function subjectStep(id: string, ask: string, slot: string, sentence: (s: string) => string, hintHe: string, distractorWord: string): SceneStep {
  return {
    id,
    ask,
    hintHe,
    swapHintHe: 'אתם המנהלת!',
    grid: true,
    options: SUBJECTS.map((s): KidOption => {
      const word = s.proper ? s.say : s.say.toLowerCase()
      return { say: sentence(word), correct: true, icon: s.icon, label: word, pick: { slot, value: s.value } }
    }),
    distractorWord,
    swapSilly: { say: 'Are you best at sleeping?', reaction: 'Sleeping? Ha ha! No!' },
  }
}

const SCENE: Scene = {
  id: 'new-school',
  title: 'My New School',
  titleHe: 'מתחילים בית ספר חדש',
  emoji: '🏫',
  character: { speaker: 'green', name: 'Mrs. Green', nameHe: 'גברת גרין', emoji: '👩‍🏫' },
  result: 'items',
  ui: {
    gradient: 'from-emerald-400 to-teal-500',
    cardEn: 'Meet the principal of your new school!',
    cardHe: 'שיחת היכרות עם המנהלת — באנגלית!',
    subtitleHe: 'בבית הספר החדש — שיחת היכרות עם המנהלת',
    sign: '🏫 Green Hill School',
    stagePlace: 'principal',
    introHe: {
      order: 'גברת גרין, המנהלת, שואלת — אתם בוחרים מה לענות. אחרי שבוחרים, אמרו את המשפט בקול!',
      build: 'הפעם בונים את התשובה לבד: בחרו מה אתם רוצים והקישו על המילים לפי הסדר.',
      swap: 'מתחלפים! אתם המנהלת.',
    },
    startEn: 'Knock, knock!', startHe: 'נכנסים לחדר המנהלת',
    swapTab: '👩‍🏫 Be Mrs. Green',
    hideTabs: ['story', 'swap'],
    orderTab: "🗣️ Let's talk",
    swapStartEn: 'Open the school!', swapStartHe: 'פותחים את בית הספר',
    swapAskHe: 'מה המנהלת אומרת עכשיו?',
    swapSayHe: 'אמרו את המשפט של המנהלת בקול!',
    makeTitleHe: 'בחרו בדיוק את מה שהתלמיד סיפר:',
    serveEn: 'Welcome!', serveHe: 'קבלו את התלמיד',
    doneEn: 'Welcome to your new school!', doneHe: 'הצגתם את עצמכם באנגלית — כל הכבוד!',
    swapDoneEn: 'Great job, Mrs. Green!', swapDoneHe: 'הייתם המנהלת!',
    customerName: 'New student',
    learnHe: 'אלה המשפטים של שיחת ההיכרות עם המנהלת. לחצו על 🔊 כדי לשמוע — ואמרו אותם בקול. אחר כך נסו לבד!',
  },
  places: {
    principal: {
      bg: 'linear-gradient(#ecfccb, #d9f99d)',
      floor: { bg: 'repeating-linear-gradient(90deg, #d6d3d1 0 40px, #e7e5e4 40px 80px)', h: 22, border: '#a8a29e' },
      decor: [
        { e: '🏆', x: 8, y: 30, s: 34 },
        { e: '📚', x: 18, y: 44, s: 28 },
        { e: '🕰️', x: 44, y: 6, s: 30 },
        { e: '🌍', x: 74, y: 30, s: 34, anim: 'float' },
        { e: '🪴', x: 86, y: 52, s: 36 },
      ],
      sign: '🏫 Green Hill School',
      counter: { bg: '#a16207', border: '#713f12', item: '📝' },
    },
  },
  steps: [
    {
      id: 'feel',
      ask: ASK_FEEL,
      hintHe: 'המנהלת שואלת איך אתם מרגישים. I feel great = אני מרגיש/ה מצוין, I am excited to be here = אני מתרגש/ת להיות פה, I am fine = אני בסדר',
      swapHintHe: 'אתם המנהלת! שאלו את התלמיד איך הוא מרגיש.',
      options: [
        { say: 'I feel great!', correct: true, icon: '😄', label: 'great', pick: { slot: 'feel', value: 'great' } },
        { say: 'I am excited to be here!', correct: true, icon: '🤩', label: 'excited', pick: { slot: 'feel', value: 'excited' } },
        { say: 'I am fine.', correct: true, icon: '🙂', label: 'fine', pick: { slot: 'feel', value: 'fine' } },
      ],
      distractorWord: 'sad',
      swapSilly: { say: 'Are you feeling like a banana?', reaction: 'A banana? Ha ha! No!' },
    },
    {
      id: 'grade',
      ask: ASK_GRADE,
      hintHe: 'באיזו כיתה אתם? grade = כיתה. I am in grade 5 = אני בכיתה ה׳',
      swapHintHe: 'שאלו את התלמיד באיזו כיתה הוא.',
      grid: true,
      options: ['4', '5', '6', '7'].map((g): KidOption => ({ say: `I am in grade ${g}.`, correct: true, label: `grade ${g}`, pick: { slot: 'grade', value: g } })),
      distractorWord: 'class',
      swapSilly: { say: 'Are you in grade 100?', reaction: 'Grade 100? Ha ha! No!' },
    },
    pickStep('like', ASK_LIKE, 'like', 'I like', SUBJECTS,
      'אילו מקצועות אתם אוהבים ללמוד? אפשר לבחור כמה שרוצים. subjects = מקצועות. I like = אני אוהב/ת',
      'בחרו מקצועות שאתם אוהבים (כמה שרוצים)', 'hate'),
    subjectStep('best', ASK_BEST, 'best', w => `I am best at ${w}.`,
      'באיזה מקצוע אתם הכי טובים? I am best at… = אני הכי טוב/ה ב…', 'worst'),
    subjectStep('improve', ASK_IMPROVE, 'improve', w => `I want to get better at ${w}.`,
      'באיזה מקצוע תרצו להשתפר? get better at = להשתפר ב…', 'worse'),
    pickStep('break', ASK_BREAK, 'break', 'I like to', BREAK,
      'מה אתם אוהבים לעשות בהפסקות? break time = הפסקה. אפשר לבחור כמה שרוצים.',
      'בחרו מה אתם אוהבים לעשות (כמה שרוצים)', 'sleep'),
    pickStep('hobbies', ASK_HOBBIES, 'hobbies', 'I like', HOBBIES,
      'מה התחביבים שלכם אחרי בית הספר? hobbies = תחביבים. אפשר לבחור כמה שרוצים.',
      'בחרו תחביבים (כמה שרוצים)', 'homework'),
    pickStep('wish', ASK_WISH, 'wish', 'I would like', WISHES,
      'מה הייתם רוצים לקבל בבית הספר החדש? I would like = הייתי רוצה. אפשר לבחור כמה שרוצים.',
      'בחרו מה הייתם רוצים (כמה שרוצים)', 'tests'),
    pickStep('special', ASK_SPECIAL, 'special', 'I would like to learn', SPECIAL,
      'יש בבית הספר מקצועות מיוחדים! מה תרצו ללמוד? אפשר לבחור כמה שרוצים.',
      'בחרו מקצועות מיוחדים (כמה שרוצים)', 'cooking'),
    {
      id: 'bye',
      ask: ASK_BYE,
      hintHe: 'המנהלת שמחה להכיר אתכם! הודו לה. Thank you very much = תודה רבה',
      swapHintHe: 'אמרו לתלמיד שהיה נחמד להכיר אותו.',
      options: [{ say: SAY_THANKS, correct: true, next: 'end' }],
      distractorWord: 'please',
      swapSilly: { say: 'Please go home now!', reaction: 'Go home? But I just came!' },
    },
  ],
  // Role swap is hidden; the result row shows what the child told the principal.
  makeAfterStep: 'grade',
  makeSlots: [],
  lines: {
    farewell: FAREWELL,
    makeRight: "Yes! That's me!",
    makeWrong: "No, that's not what I said! Try again.",
  },
  phrases: [
    { speaker: 'green', en: ASK_FEEL, he: 'שלום! אני גברת גרין, המנהלת. איך את/ה מרגיש/ה היום?' },
    { speaker: 'kid', en: 'I am excited to be here!', he: 'אני מתרגש/ת להיות פה!' },
    { speaker: 'green', en: ASK_GRADE, he: 'ברוכים הבאים לבית הספר שלנו! באיזו כיתה את/ה?' },
    { speaker: 'kid', en: 'I am in grade 5.', he: 'אני בכיתה ה׳.' },
    { speaker: 'green', en: ASK_LIKE, he: 'אילו מקצועות את/ה אוהב/ת ללמוד בבית הספר?' },
    { speaker: 'kid', en: 'I like math, English and art.', he: 'אני אוהב/ת מתמטיקה, אנגלית ואומנות.' },
    { speaker: 'green', en: ASK_BEST, he: 'באיזה מקצוע את/ה הכי טוב/ה?' },
    { speaker: 'kid', en: 'I am best at science.', he: 'אני הכי טוב/ה במדעים.' },
    { speaker: 'green', en: ASK_IMPROVE, he: 'באיזה מקצוע היית רוצה להשתפר?' },
    { speaker: 'kid', en: 'I want to get better at English.', he: 'אני רוצה להשתפר באנגלית.' },
    { speaker: 'green', en: ASK_BREAK, he: 'מה את/ה אוהב/ת לעשות בהפסקה?' },
    { speaker: 'kid', en: 'I like to play football and talk with friends.', he: 'אני אוהב/ת לשחק כדורגל ולדבר עם חברים.' },
    { speaker: 'green', en: ASK_HOBBIES, he: 'מה התחביבים שלך אחרי בית הספר?' },
    { speaker: 'kid', en: 'I like swimming and playing the piano.', he: 'אני אוהב/ת שחייה ולנגן בפסנתר.' },
    { speaker: 'green', en: ASK_WISH, he: 'מה היית רוצה לקבל בבית הספר החדש?' },
    { speaker: 'kid', en: 'I would like new friends.', he: 'הייתי רוצה חברים חדשים.' },
    { speaker: 'green', en: ASK_SPECIAL, he: 'יש לנו מקצועות מיוחדים בבית הספר. מה תרצה ללמוד?' },
    { speaker: 'kid', en: 'I would like to learn robotics.', he: 'הייתי רוצה ללמוד רובוטיקה.' },
    { speaker: 'green', en: ASK_BYE, he: 'היה נחמד מאוד להכיר אותך! נשמח לראות אותך בבית הספר שלנו.' },
    { speaker: 'kid', en: SAY_THANKS, he: 'תודה רבה.' },
    { speaker: 'green', en: FAREWELL, he: 'נתראה בשנה הבאה!' },
  ],
}

export const BUNDLE: SceneBundle = { scene: SCENE }
