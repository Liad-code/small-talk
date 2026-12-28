import type { Gap } from '@/data/teacher/worksheetTopics'
import { PR_EX5 } from '@/data/step2/grammar'

/**
 * Hand-written worksheet sentences for the grammar topics (owner's list, "שינויים 28.12"):
 * simple English for the grade the topic is taught in, and only the answer choices the owner asked for.
 * g(sentence, answer, ...wrong) = choose the word; f(sentence, answer, hint, ...alsoAccepted) = write the verb.
 */
function g(sentence: string, answer: string, ...wrong: string[]): Gap {
  const [before, after] = sentence.split('___').map(s => s.trim())
  return { before, after, answer, options: [answer, ...wrong] }
}
function f(sentence: string, answer: string, hint: string, ...accept: string[]): Gap {
  const [before, after] = sentence.split('___').map(s => s.trim())
  return { before, after, answer, options: [], hint, free: true, accept }
}

export const BANKS: Record<string, { gaps?: Gap[]; sentences?: string[]; gapTask?: { en: string; he: string } }> = {
  // ── Step 2 ──
  's2-pronouns': {
    // like Grammar → Pronouns → Ex 5: the underlined words become a pronoun
    gaps: PR_EX5.flat().map(q => ({
      before: q.sentence.slice(0, q.sentence.indexOf(q.underlined)).trim(),
      after: q.sentence.slice(q.sentence.indexOf(q.underlined) + q.underlined.length).trim(),
      answer: q.answer, options: q.options, lead: q.sentence, mark: q.underlined,
    })),
    gapTask: { en: 'Choose the pronoun for the underlined words', he: 'בחרו את שם הגוף שמחליף את המילים המסומנות' },
    sentences: [],
  },
  's2-to-be': {
    gaps: [
      g('I ___ happy.', 'am', 'is', 'are'),
      g('She ___ my sister.', 'is', 'am', 'are'),
      g('They ___ at school.', 'are', 'is', 'am'),
      g('We ___ good friends.', 'are', 'is', 'am'),
      g('He ___ tall.', 'is', 'are', 'am'),
      g('It ___ a big dog.', 'is', 'are', 'am'),
      g('You ___ my best friend.', 'are', 'is', 'am'),
      g('The cats ___ black.', 'are', 'is', 'am'),
      g('My mom ___ a teacher.', 'is', 'are', 'am'),
      g('I ___ ten years old.', 'am', 'is', 'are'),
      g('The book ___ on the table.', 'is', 'are', 'am'),
      g('Dan and Noa ___ in the park.', 'are', 'is', 'am'),
    ],
  },
  's2-a-an': {
    gaps: [
      g('I have ___ apple.', 'an', 'a'), g('She has ___ dog.', 'a', 'an'), g('This is ___ egg.', 'an', 'a'),
      g('He is ___ boy.', 'a', 'an'), g('I see ___ elephant.', 'an', 'a'), g('It is ___ cat.', 'a', 'an'),
      g('We have ___ orange.', 'an', 'a'), g('She eats ___ banana.', 'a', 'an'), g('I have ___ umbrella.', 'an', 'a'),
      g('This is ___ ball.', 'a', 'an'), g('I see ___ owl.', 'an', 'a'), g('It is ___ big house.', 'a', 'an'),
      g('He has ___ ice cream.', 'an', 'a'), g('My dad has ___ car.', 'a', 'an'),
    ],
    sentences: [
      'I have a red ball.', 'She has an apple.', 'This is an egg.', 'He has a big dog.', 'I see an elephant.',
      'We have a new car.', 'It is an orange.', 'She is a good girl.', 'I want an ice cream.', 'He reads a book.',
    ],
  },
  // ── Step 3 ──
  's3-have-has': {
    gaps: [
      g('I ___ a new bike.', 'have', 'has'), g('She ___ two brothers.', 'has', 'have'), g('We ___ a big garden.', 'have', 'has'),
      g('My dad ___ a red car.', 'has', 'have'), g('They ___ many books.', 'have', 'has'), g('The dog ___ a long tail.', 'has', 'have'),
      g("I ___ a pet.", "don't have", "doesn't have"), g("He ___ a phone.", "doesn't have", "don't have"),
      g("We ___ a car.", "don't have", "doesn't have"), g("My sister ___ long hair.", "doesn't have", "don't have"),
      g("They ___ homework today.", "don't have", "doesn't have"),
      g('___ you have a pencil?', 'Do', 'Does'), g('___ she have a cat?', 'Does', 'Do'), g('___ they have a ball?', 'Do', 'Does'),
      g('___ your brother have a bike?', 'Does', 'Do'), g('___ we have English today?', 'Do', 'Does'),
    ],
    sentences: [
      'I have a big family.', 'She has a white cat.', "We don't have a dog.", "He doesn't have a bike.", 'Do you have a pen?',
      'Does she have a sister?', 'They have two balls.', 'My mom has a blue car.', "I don't have a phone.", 'Does your dad have a car?',
    ],
  },
  's3-possessive': {
    gaps: [],
    sentences: [
      'This is my red bag.', 'His name is Tom.', 'Her dog is very small.', 'Their house is big.', 'Our teacher is nice.',
      'The cat is eating its food.', 'Is this your pencil?', 'My brother has a new ball.', 'Her eyes are blue.',
      'We love our school.', 'Their car is white.', 'Your shoes are under the bed.',
    ],
  },
  's3-plural': {
    gaps: [
      g('I have two ___.', 'apples', 'apple'), g('You see a ___ near your school.', 'cat', 'cats'),
      g('There are three ___ on the table.', 'boxes', 'box'), g('She has one ___.', 'brother', 'brothers'),
      g('We have five new ___.', 'books', 'book'), g('My little sister has ten ___.', 'toys', 'toy'),
      g('I eat an ___ every morning.', 'apple', 'apples'), g('The ___ are playing in the park.', 'children', 'child'),
      g('He has a big ___.', 'dog', 'dogs'), g('Two ___ are sitting on the bus.', 'women', 'woman'),
      g('I can see many ___ in the sky.', 'birds', 'bird'), g('My mom bought a new ___.', 'dress', 'dresses'),
      g('Brush your ___ every night.', 'teeth', 'tooth'), g('A ___ has four legs.', 'horse', 'horses'),
    ],
    gapTask: { en: 'Choose the singular or the plural form', he: 'בחרו את צורת היחיד או צורת הרבים לפי המשפט' },
    sentences: [
      'I have two black cats.', 'She has a new bike.', 'The children are in the park.', 'There are three boxes on the table.',
      'My brother has many toys.', 'I see a bird in the tree.', 'We have two big dogs.', 'The women are at the shop.',
      'He eats an apple every day.', 'My teeth are white.',
    ],
  },
  's3-there-is': {
    gaps: [
      g('___ a cat on the bed.', 'There is', 'There are'), g('___ two books on the table.', 'There are', 'There is'),
      g('___ a park near my house.', 'There is', 'There are'), g('___ many children in the class.', 'There are', 'There is'),
      g('___ three cats on the sofa.', 'There are', 'There is'),
      g('___ a dog in the garden?', 'Is there', 'Are there'), g('___ any apples in the bag?', 'Are there', 'Is there'),
      g('___ a teacher in the room?', 'Is there', 'Are there'),
      g("___ any cookies in the box.", "There aren't", "There isn't"), g("___ a cinema in my town.", "There isn't", "There aren't"),
      g("___ any chairs in the room.", "There aren't", "There isn't"), g("___ a pen in my bag.", "There isn't", "There aren't"),
    ],
    sentences: [
      'There is a cat on the bed.', 'There are two books on the table.', 'Is there a park near your house?',
      'Are there any apples in the bag?', "There isn't a dog in the garden.", "There aren't any chairs in the room.",
      'There is a big tree in my garden.', 'There are many children in the park.', 'Is there a pen in your bag?',
      "There aren't any cookies in the box.",
    ],
  },
  // ── Step 4 ──
  's4-present-simple': {
    gaps: [
      g('We ___ football every day.', 'play', 'plays'), g('She ___ milk every morning.', 'drinks', 'drink'),
      g('They ___ to school by bus.', 'go', 'goes'), g('My dad ___ in an office.', 'works', 'work'),
      g('I ___ my teeth every night.', 'brush', 'brushes'), g('Tom ___ TV in the evening.', 'watches', 'watch'),
      g('___ you like pizza?', 'Do', 'Does'), g('___ she play the piano?', 'Does', 'Do'),
      g('___ they live in Tel Aviv?', 'Do', 'Does'), g('___ your brother read books?', 'Does', 'Do'),
      g("You ___ books every day.", "don't read", "doesn't read"), g("She ___ coffee.", "doesn't drink", "don't drink"),
      g("We ___ to school on Saturday.", "don't go", "doesn't go"), g("My cat ___ fish.", "doesn't like", "don't like"),
    ],
  },
  's4-present-progressive': {
    gaps: [
      g('He ___ a book now.', 'is reading', 'are reading'), g('They ___ in the park now.', 'are playing', 'is playing'),
      g('I ___ my homework now.', 'am doing', 'is doing'), g('She ___ a song now.', 'is singing', 'are singing'),
      g('We ___ lunch now.', 'are eating', 'is eating'), g('The dog ___ in the garden now.', 'is running', 'are running'),
      g("She ___ TV now.", "isn't watching", "aren't watching"), g("They ___ to music now.", "aren't listening", "isn't listening"),
      g("I ___ a picture now.", "am not drawing", "isn't drawing"),
      g('___ he playing football now?', 'Is', 'Are'), g('___ they sleeping now?', 'Are', 'Is'),
      g('___ your mom cooking now?', 'Is', 'Are'), g('___ you reading now?', 'Are', 'Is'),
    ],
  },
  's4-simple-vs-progressive': {
    gaps: [
      g('She ___ a book every week.', 'reads', 'is reading'), g('She ___ a book now.', 'is reading', 'reads'),
      g('We ___ football every Friday.', 'play', 'are playing'), g('Look! The baby ___ now.', 'is sleeping', 'sleeps'),
      g('My dad ___ to work every day.', 'goes', 'is going'), g('Listen! Dana ___ a song.', 'is singing', 'sings'),
      g('I usually ___ breakfast at seven.', 'eat', 'am eating'), g('They ___ TV right now.', 'are watching', 'watch'),
      g('He ___ his teeth every morning.', 'brushes', 'is brushing'), g('Be quiet! I ___ my homework.', 'am doing', 'do'),
    ],
    sentences: [
      'She reads a book every week.', 'I am eating lunch now.', 'We play football every Friday.', "He doesn't like milk.",
      'Are they playing in the park?', 'Does your sister go to school?', 'My mom is cooking dinner now.',
      "They aren't watching TV now.", 'Do you like ice cream?', 'The baby is sleeping now.',
    ],
  },
  // ── Step 5 ──
  's5-was-were': {
    gaps: [
      g('I ___ at home yesterday.', 'was', 'were'), g('They ___ in the park last week.', 'were', 'was'),
      g('She ___ happy yesterday.', 'was', 'were'), g('We ___ at school on Monday.', 'were', 'was'),
      g('The dogs ___ hungry.', 'were', 'was'),
      g('___ you at the party last night?', 'Were', 'Was'), g('___ he sick yesterday?', 'Was', 'Were'),
      g('___ the children in the garden?', 'Were', 'Was'),
      g("He ___ at school yesterday.", "wasn't", "weren't"), g("They ___ at home last night.", "weren't", "wasn't"),
      g("I ___ tired yesterday.", "wasn't", "weren't"), g("We ___ late for school.", "weren't", "wasn't"),
    ],
  },
  's5-past-simple': {
    gaps: [
      f('I ___ to school yesterday.', 'walked', 'walk'), f('She ___ TV last night.', 'watched', 'watch'),
      f('We ___ football yesterday.', 'played', 'play'), f('He ___ a cake last week.', 'made', 'make'),
      f('They ___ to the beach last summer.', 'went', 'go'), f('My mom ___ me a book yesterday.', 'bought', 'buy'),
      f('I ___ an apple this morning.', 'ate', 'eat'),
      f('I ___ to school yesterday.', "didn't walk", 'not + walk', 'did not walk'),
      f('She ___ her homework last night.', "didn't do", 'not + do', 'did not do'),
      f('We ___ TV yesterday.', "didn't watch", 'not + watch', 'did not watch'),
      f('He ___ to the park last week.', "didn't go", 'not + go', 'did not go'),
    ],
    gapTask: { en: 'Write the verb in the past', he: 'כתבו את הפועל שבסוגריים בזמן עבר' },
  },
  's5-will': {
    gaps: [
      f('I ___ to school next week.', 'will walk', 'walk'), f('She ___ her grandma tomorrow.', 'will visit', 'visit'),
      f('We ___ football next Friday.', 'will play', 'play'), f('They ___ a new car next year.', 'will buy', 'buy'),
      f('It ___ tomorrow.', 'will rain', 'rain'), f('He ___ you later.', 'will call', 'call'),
      f('I ___ to school next week.', "won't walk", 'not + walk', 'will not walk'),
      f('She ___ TV tomorrow.', "won't watch", 'not + watch', 'will not watch'),
      f('We ___ late.', "won't be", 'not + be', 'will not be'),
      f('They ___ pizza tonight.', "won't eat", 'not + eat', 'will not eat'),
    ],
    gapTask: { en: 'Write the verb in the future (will)', he: 'כתבו את הפועל שבסוגריים בזמן עתיד (will)' },
  },
}

/** A written answer is right if it matches the answer (or an accepted spelling), ignoring case, spaces and ’. */
export function freeAnswerOk(g: Gap, typed: string): boolean {
  const n = (s: string) => s.toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim()
  return [g.answer, ...(g.accept ?? [])].some(a => n(a) === n(typed))
}
