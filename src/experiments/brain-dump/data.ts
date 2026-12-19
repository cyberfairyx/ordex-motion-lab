// Scripted "AI" result for experiment 1. Deterministic: same input, same plan, every replay.
// It is Thursday 17:00. Seven notes go in; by default five rows tonight and two for later come out.
// The user can change where each item goes in the review (tonight, later, skip), and add one note of their own.

export type Dest = 'tonight' | 'later' | 'skip'

export interface Piece {
  id: string
  /** Index of the note this piece starts from (note order). */
  src: number
  /** The note as typed: lowercase, messy. */
  raw: string
  /** The tidy title in the plan. */
  title: string
  /** Where Ordex puts it by default. */
  dest: Exclude<Dest, 'skip'>
  /** Time when planned tonight, and its length in minutes (for free time). */
  time: string
  minutes: number
  /** Time and day tag when it goes to later (default for later items, or when the user moves it). */
  laterTime: string
  laterTag: string
  /** Second line in the plan: what you need to know to do it (what, how long). */
  meta: string
  /** Second line in Static and Reduced modes, where no motion shows the merge or split. */
  metaCalm?: string
  /** Review: a short reason, only where Ordex did something you wouldn't expect. */
  reason: string
  /** Review: annotation override (default is the time or the day). */
  ann?: string
  /** Seconds after the first lift that this piece lifts (sequenced travel). Overlaps on purpose. */
  seq: number
  /** Merge: this note travels to another row and joins it. */
  mergesInto?: string
  /** Split: this piece is born from another note and separates from it. */
  splitFrom?: string
  /** Opens the recipe sheet in the plan. */
  recipe?: boolean
  /** Can't go tonight, with why (shown in the change sheet). */
  notTonight?: string
  /** Typed by the user in the demo. */
  custom?: boolean
}

export const now = { hour: 17, minutes: 17 * 60, label: '17:00', day: 'Thursday' }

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
export const jottedAt = ['09:40', '12:15', '13:05', '', '', '', '', '']
/** One note of your own can be added after the demo typing. */
export const maxCustom = 1

export const basePieces: Piece[] = [
  {
    id: 'email', src: 0, raw: notes[0], title: 'Email Sam', dest: 'tonight', time: '17:15', minutes: 10,
    laterTime: '09:15', laterTag: 'Tomorrow',
    meta: 'About Saturday · 10 min', metaCalm: 'From 2 notes · 10 min', reason: '', seq: 0,
  },
  {
    id: 'reply', src: 4, raw: notes[4], title: 'Email Sam', dest: 'tonight', time: '17:15', minutes: 10,
    laterTime: '09:15', laterTag: 'Tomorrow',
    meta: '', reason: 'Same person, so one email', mergesInto: 'email', seq: 0.12,
  },
  {
    id: 'groceries', src: 3, raw: notes[3], title: 'Groceries', dest: 'tonight', time: '17:45', minutes: 20,
    laterTime: '10:00', laterTag: 'Tomorrow',
    meta: 'Salmon, rice, spinach · 20 min', metaCalm: 'Part 1 of 2 · 20 min',
    reason: 'Split in 2: cook at 18:30', seq: 0.18,
  },
  {
    id: 'cook', src: 3, raw: notes[3], title: 'Cook dinner', dest: 'tonight', time: '18:30', minutes: 35,
    laterTime: '18:30', laterTag: 'Tomorrow',
    meta: 'Salmon, rice and greens · 35 min', metaCalm: 'Part 2 of 2 · 35 min',
    reason: '', splitFrom: 'groceries', recipe: true, seq: 0.3,
  },
  {
    id: 'walk', src: 5, raw: notes[5], title: 'Evening walk', dest: 'tonight', time: '19:30', minutes: 20,
    laterTime: '18:00', laterTag: 'Tomorrow',
    meta: 'Around the block · 20 min', reason: '', seq: 0.42,
  },
  {
    id: 'read', src: 6, raw: notes[6], title: 'Read before bed', dest: 'tonight', time: '21:30', minutes: 30,
    laterTime: '22:00', laterTag: 'Tomorrow',
    meta: 'Screens off · 30 min', reason: '', seq: 0.6,
  },
  {
    id: 'dentist', src: 1, raw: notes[1], title: 'Call the dentist', dest: 'later', time: '', minutes: 10,
    laterTime: '09:00', laterTag: 'Tomorrow',
    meta: 'They open at 08:00', reason: 'They close at 17:00', notTonight: 'Closed now', seq: 0.78,
  },
  {
    id: 'gym', src: 2, raw: notes[2], title: 'Gym', dest: 'later', time: '20:00', minutes: 60,
    laterTime: '07:30', laterTag: 'Friday',
    meta: 'After a rest day', reason: 'Rest day, legs were yesterday', seq: 0.96,
  },
]

/** A note the user typed themselves. Ordex can't sort it (the AI is scripted), so it waits under later. */
export function customPiece(text: string, index: number): Piece {
  const src = notes.length + index
  return {
    id: `custom${index}`, src, raw: text, title: text.charAt(0).toUpperCase() + text.slice(1), dest: 'later',
    time: '', minutes: 0, laterTime: '', laterTag: 'To sort',
    meta: 'Added just now', reason: 'New, no time yet', seq: 1.14 + index * 0.18,
    notTonight: 'Needs a time first', custom: true,
  }
}

/** Items you can move as one: a merged note moves with its row, a split note moves as a whole. */
export const groupOf = (p: Piece) => p.mergesInto ?? p.splitFrom ?? p.id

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
