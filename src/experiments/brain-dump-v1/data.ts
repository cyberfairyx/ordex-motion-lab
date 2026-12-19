// Scripted "AI" result for experiment 1. Deterministic: same input, same plan, every replay.
// It is Thursday 17:00. Seven notes go in; five rows tonight and two for later come out.

export interface Piece {
  id: string
  /** Index of the note this piece starts from (dump order). */
  src: number
  /** The note as typed: lowercase, messy. */
  raw: string
  /** The tidy title in the plan. */
  title: string
  /** Time in the plan (Young Serif). */
  time: string
  /** Second line in the plan: what you need to know to do it (what, how long). */
  meta: string
  /** Where it lands. */
  slot: { later: boolean; index: number }
  /** Right-side note while the AI explains (option C), and the tag on later rows. */
  ann: string
  annIsTag?: boolean
  /** Why the AI did this (option C). */
  reason: string
  /** Order in sequenced travel (option A). Halves let a piece follow its partner closely. */
  order: number
  /** Merge: this note travels to another row and joins it. */
  mergesInto?: string
  /** Split: this piece is born from another note and separates from it. */
  splitFrom?: string
  /** Opens the recipe sheet in the plan. */
  recipe?: boolean
}

export const now = { hour: 17, label: '17:00', day: 'Thursday' }

// In the order the user thought of them. The first three were added earlier today;
// the rest get typed in the demo.
export const notes = [
  'email Sam',
  'call the dentist',
  'gym',
  'groceries + cook dinner',
  'reply Sam about saturday',
  'evening walk?',
  'read before bed',
]
export const prefilled = 3
/** When each note was jotted down. Only the earlier ones show a time; new ones are "now" by definition. */
export const jottedAt = ['09:40', '12:15', '13:05', '', '', '', '']

export const pieces: Piece[] = [
  {
    id: 'email', src: 0, raw: notes[0], title: 'Email Sam', time: '17:15',
    meta: 'About Saturday · 10 min', slot: { later: false, index: 0 },
    ann: '17:15', reason: 'Quick one, do it first', order: 0,
  },
  {
    id: 'reply', src: 4, raw: notes[4], title: 'Email Sam', time: '17:15',
    meta: '', slot: { later: false, index: 0 }, mergesInto: 'email',
    ann: '17:15', reason: 'Same person, one email', order: 0.5,
  },
  {
    id: 'groceries', src: 3, raw: notes[3], title: 'Groceries', time: '17:45',
    meta: 'Salmon, rice, spinach · 20 min', slot: { later: false, index: 1 },
    ann: '17:45, 18:30', reason: 'Two steps: shop, then cook', order: 1,
  },
  {
    id: 'cook', src: 3, raw: notes[3], title: 'Cook dinner', time: '18:30',
    meta: 'Salmon, rice and greens · 35 min', slot: { later: false, index: 2 }, splitFrom: 'groceries', recipe: true,
    ann: '', reason: '', order: 1.4,
  },
  {
    id: 'walk', src: 5, raw: notes[5], title: 'Evening walk', time: '19:30',
    meta: 'Around the block · 20 min', slot: { later: false, index: 3 },
    ann: '19:30', reason: 'After dinner, 20 minutes', order: 2,
  },
  {
    id: 'read', src: 6, raw: notes[6], title: 'Read before bed', time: '21:30',
    meta: 'Screens off · 30 min', slot: { later: false, index: 4 },
    ann: '21:30', reason: 'Winding down', order: 3,
  },
  {
    id: 'dentist', src: 1, raw: notes[1], title: 'Call the dentist', time: '09:00',
    meta: 'They open at 08:00', slot: { later: true, index: 0 },
    ann: 'Tomorrow', annIsTag: true, reason: 'They close at 17:00', order: 4,
  },
  {
    id: 'gym', src: 2, raw: notes[2], title: 'Gym', time: '07:30',
    meta: 'Legs were yesterday, rest today', slot: { later: true, index: 1 },
    ann: 'Friday', annIsTag: true, reason: 'Rest day, legs were yesterday', order: 5,
  },
]

/** Recipe behind "Cook dinner". Nutrition shows one goal only (protein), the rest is one tap away. */
export const recipe = {
  title: 'Salmon, rice and greens',
  time: '18:30',
  minutes: 35,
  protein: { meal: 42, before: 76, goal: 130 },
  need: 'Salmon fillet, rice, spinach, lemon',
  steps: [
    'Rinse the rice and put it on, 20 minutes.',
    'Salt the salmon, skin side down in a hot pan, 4 minutes.',
    'Flip it, add the spinach around it, 3 more minutes.',
    'Lemon over everything. Done.',
  ],
}
