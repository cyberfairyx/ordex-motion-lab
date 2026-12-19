// Choreography for experiment 1 (v2). Every piece animates through a list of segments (full states).
// One keyframe track per piece keeps the sequence deterministic, replayable and easy to slow down.
// The plan layout is computed from the user's choices (tonight, later, skip), so "Change" really works.
import { color, duration as D, ease as E } from '../../tokens'
import type { Easing } from 'motion/react'
import { basePieces, groupOf, notes, now, type Dest, type Piece } from './data'

export type Direction = 'AC' | 'A' | 'B' | 'C'
export type Phase = 'dump' | 'explain' | 'plan'

export interface St {
  y: number
  scale: number
  opacity: number
  color: string
  blur: number
  textX: number
  rawO: number
  titleO: number
  timeO: number
  metaO: number
  annO: number
  tagO: number
  reasonO: number
}

type Ease = readonly number[] | 'linear'
interface Seg { to: Partial<St>; dur: number; ease: Ease }

// Fixed vertical rhythm of the phone screen (px), so travel paths are exact.
export const L = {
  labelY: 146, // "Your note" while writing; low enough to clear the sun's reflection
  labelAfter: 156, // read and review: the label steps down with the rows as they open up
  nowY: 144, // planned: the "Now" row
  dumpY: (i: number) => 174 + i * 38,
  explainY: (i: number) => explainTop(i),
  tonightY: 192, // first planned row: a clear gap under "Now", so the present reads apart from what comes next
  row: 52,
  gap: 44, // height of an open slot: real space, so free time is seen before it is read
  noteY: (i: number) => 558 + i * 15,
  bullet: 22, // note lines are indented past their bullet
  timeCol: 66, // 44px time + 22px gap, as in the Dusk task row
  noteScale: 0.78,
}

/** Read and review rows: one line, or two when Ordex adds a reason. The gap between rows is always the same,
 *  so a row without a reason never leaves a hole. Your own notes always get a reason ("New, no time yet"). */
const EXPLAIN_FIRST = 188 // clear space under "Your note"
const EXPLAIN_GAP = 18
const hasReason = (src: number) => src >= notes.length || basePieces.some((p) => p.src === src && p.reason)
function explainTop(i: number) {
  let y = EXPLAIN_FIRST
  for (let s = 0; s < i; s++) y += (hasReason(s) ? 41 : 21) + EXPLAIN_GAP
  return y
}

/** Read beat: one line every READ_STEP seconds after the rows open up. Short: the delay is not real work. */
export const READ_START = D.base + 0.12
export const READ_STEP = 0.18
export const explainDone = (lines: number) => READ_START + (lines - 1) * READ_STEP + D.fast

/** Sequenced travel (A): when a piece lifts out of the tucked-away note and when it lands, at 1x. */
const TUCK = D.base + 0.24
export const seqA = {
  lift: (seq: number) => TUCK + seq,
  land: (seq: number) => TUCK + seq + D.instant + D.base,
}

const toMin = (t: string) => (t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) : 0)
const fromMin = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export interface Resolved {
  dest: Dest
  time: string
  tag: string
  /** Review annotation: a time, a day, "2 parts" or "Skip". */
  ann: string
  annIsTime: boolean
  y: number
}

export interface Plan {
  pieces: Piece[]
  at: Record<string, Resolved>
  gaps: { y: number; until: string; length: string }[]
  horizonY: number
  lineH: number
  counts: { notes: number; tonight: number; later: number; skipped: number }
  /** Seconds at 1x: the last landing, and when each note leaves the pile. */
  lastLand: number
  lastTonightLand: number
  laterLift: number
}

/** Work out where everything goes for a set of choices. Merged and split pieces follow their group. */
export function computePlan(pieces: Piece[], choices: Record<string, Dest>): Plan {
  const destOf = (p: Piece): Dest => choices[groupOf(p)] ?? p.dest
  const at: Record<string, Resolved> = {}
  const tonight = pieces.filter((p) => destOf(p) === 'tonight' && !p.mergesInto)
    .sort((a, b) => toMin(a.time) - toMin(b.time))
  const later = pieces.filter((p) => destOf(p) === 'later' && !p.mergesInto)
    .sort((a, b) => order(a.laterTag) - order(b.laterTag) || toMin(a.laterTime) - toMin(b.laterTime))

  // Tonight rows, with a quiet "free until" line wherever an hour or more is open (time blindness).
  const gaps: Plan['gaps'] = []
  let y = L.tonightY
  tonight.forEach((p, i) => {
    if (i > 0) {
      const prev = tonight[i - 1]
      const free = toMin(p.time) - (toMin(prev.time) + prev.minutes)
      if (free >= 60) {
        gaps.push({ y, until: p.time, length: `${Math.floor(free / 60)} h ${free % 60 ? `${free % 60} min` : ''}`.trim() })
        y += L.gap
      }
    }
    at[p.id] = { dest: 'tonight', time: p.time, tag: '', ann: p.ann ?? p.time, annIsTime: !p.ann, y }
    y += L.row
  })
  const lastTonightY = tonight.length ? y - L.row : L.tonightY
  const horizonY = (tonight.length ? lastTonightY + 44 : L.tonightY) + 20
  let ly = horizonY + 46
  later.forEach((p) => {
    at[p.id] = { dest: 'later', time: p.laterTime, tag: p.laterTag, ann: p.laterTag, annIsTime: false, y: ly }
    ly += L.row
  })

  pieces.forEach((p) => {
    if (destOf(p) === 'skip') at[p.id] = { dest: 'skip', time: '', tag: '', ann: 'Skip', annIsTime: false, y: L.noteY(p.src) }
    else if (p.mergesInto) at[p.id] = { ...at[p.mergesInto] }
  })

  const live = pieces.filter((p) => destOf(p) !== 'skip')
  const lastLand = live.length ? Math.max(...live.map((p) => seqA.land(p.seq))) + D.fast : D.base
  const lastTonightLand = Math.max(seqA.lift(0), ...live.filter((p) => destOf(p) === 'tonight').map((p) => seqA.land(p.seq)))
  const laterLift = Math.min(lastLand, ...live.filter((p) => destOf(p) === 'later').map((p) => seqA.lift(p.seq)))
  const notes = new Set(pieces.map((p) => p.src))
  const skippedNotes = new Set(pieces.filter((p) => destOf(p) === 'skip').map((p) => p.src))

  return {
    pieces, at, gaps, horizonY,
    lineH: Math.max(lastTonightY + 40 - 160, 0),
    counts: { notes: notes.size, tonight: tonight.length, later: later.length, skipped: skippedNotes.size },
    lastLand, lastTonightLand, laterLift,
  }
}
const order = (tag: string) => (tag === 'Tomorrow' ? 0 : tag === 'To sort' ? 2 : 1)

/** Minutes until the next thing tonight, for the now marker. */
export function nextIn(plan: Plan) {
  const next = plan.pieces.filter((p) => plan.at[p.id]?.dest === 'tonight' && !p.mergesInto)
    .map((p) => toMin(p.time) - now.minutes).filter((m) => m >= 0).sort((a, b) => a - b)[0]
  return next
}
export { fromMin }

export function dumpSt(p: Piece): St {
  return {
    y: L.dumpY(p.src), scale: 1, opacity: p.splitFrom ? 0 : 1, color: color.petal, blur: 0,
    textX: L.bullet, rawO: 1, titleO: 0, timeO: 0, metaO: 0, annO: 0, tagO: 0, reasonO: 0,
  }
}

export function explainSt(p: Piece): St {
  return { ...dumpSt(p), y: L.explainY(p.src), annO: p.splitFrom ? 0 : 1, reasonO: p.reason ? 1 : 0 }
}

export function planSt(p: Piece, plan: Plan): St {
  const r = plan.at[p.id]
  if (r.dest === 'skip') {
    // Skipped: stays behind in your note, then goes quiet with it.
    return { ...dumpSt(p), y: L.noteY(p.src), scale: L.noteScale, color: color.dust, opacity: 0 }
  }
  return {
    y: r.y, scale: 1, opacity: p.mergesInto ? 0 : 1, blur: 0,
    color: r.dest === 'later' ? color.mist : color.petal,
    textX: L.timeCol, rawO: 0, titleO: 1, timeO: r.time ? 1 : 0, metaO: p.meta ? 1 : 0,
    annO: 0, tagO: r.dest === 'later' ? 1 : 0, reasonO: 0,
  }
}

export function stateFor(p: Piece, phase: Phase, plan: Plan): St {
  return phase === 'dump' ? dumpSt(p) : phase === 'explain' ? explainSt(p) : planSt(p, plan)
}

/** Travel part of arriving in the plan: position and size. The text already changed at lift. */
function travelTo(p: Piece, plan: Plan): Partial<St> {
  const s = planSt(p, plan)
  return { y: s.y, scale: 1, textX: s.textX, rawO: 0, titleO: 1, color: s.color, opacity: 1, blur: 0 }
}
/** Settle: the details arrive once the row has landed (and a merged note dissolves into its row). */
function settle(p: Piece, plan: Plan): Partial<St> {
  const s = planSt(p, plan)
  return { timeO: s.timeO, metaO: s.metaO, tagO: s.tagO, opacity: s.opacity }
}

const hold = (dur: number): Seg => ({ to: {}, dur, ease: 'linear' })

function segmentsFor(p: Piece, dir: Direction, from: Phase, to: Phase, plan: Plan): Seg[] {
  const skip = plan.at[p.id].dest === 'skip'

  if (to === 'plan' && (dir === 'A' || dir === 'AC')) {
    // A, "One by one": the note tucks away to the bottom, then each item lifts out of it and travels
    // to its slot in time order. Flights overlap (2 or 3 in the air) so it stays followable but quick.
    // AC starts from the explained note: reasons and days fade while it tucks away.
    const tuck: Seg = { to: { y: L.noteY(p.src), scale: L.noteScale, color: color.dust, annO: 0, reasonO: 0 }, dur: D.base, ease: E.standard }
    if (skip) {
      // Skipped notes never lift; they stay in your note and fade with it at the end.
      return [tuck, hold(plan.lastLand - TUCK), { to: { opacity: 0 }, dur: D.fast, ease: E.exit }]
    }
    // Merge target: its detail line ("About Saturday") appears when the merged note arrives.
    const partner = plan.pieces.find((q) => q.mergesInto === p.id)
    const landSettle: Seg[] = partner
      ? [
          { to: { timeO: 1, tagO: settle(p, plan).tagO }, dur: D.fast, ease: E.enter },
          hold(Math.max(seqA.land(partner.seq) - seqA.land(p.seq) - D.fast, 0)),
          { to: { metaO: 1 }, dur: D.fast, ease: E.enter },
        ]
      : [{ to: settle(p, plan), dur: D.fast, ease: E.enter }]
    return [
      tuck,
      hold(0.24 + p.seq),
      // Lift: lilac tint (the rest of the day; sun stays reserved for "now") and the line is
      // rewritten into its title right here, masked by a slight blur, so it travels as one readable text.
      { to: { color: color.lilac, scale: 0.86, rawO: 0, titleO: 1, blur: 1.5 }, dur: D.instant, ease: E.enter },
      { to: travelTo(p, plan), dur: D.base, ease: E.standard },
      ...landSettle,
    ]
  }

  if (to === 'plan' && dir === 'B') {
    // B (earlier exploration): every note reorders in place at once with a tiny stagger.
    return [
      hold(Math.floor(p.seq * 5) * 0.05),
      { to: travelTo(p, plan), dur: D.base, ease: E.standard },
      { to: settle(p, plan), dur: D.fast, ease: E.enter },
    ]
  }

  if (to === 'explain' && from === 'dump') {
    // Read: rows open up, then Ordex's reading appears line by line.
    return [
      { to: { y: L.explainY(p.src) }, dur: D.base, ease: E.standard },
      hold(0.12 + p.src * READ_STEP),
      { to: { annO: p.splitFrom ? 0 : 1, reasonO: p.reason ? 1 : 0 }, dur: D.fast, ease: E.enter },
    ]
  }

  if (to === 'explain' && from === 'plan') {
    // Undo: the plan flows back into your note, quicker than it came (a reversal, not a new event).
    return [
      { to: { timeO: 0, metaO: 0, tagO: 0, opacity: p.splitFrom ? 0 : 1 }, dur: D.fast, ease: E.exit },
      { to: { y: L.explainY(p.src), scale: 1, textX: L.bullet, rawO: 1, titleO: 0, color: color.petal, blur: 0 }, dur: D.base * 0.8, ease: E.standard },
      { to: { annO: p.splitFrom ? 0 : 1, reasonO: p.reason ? 1 : 0 }, dur: D.fast, ease: E.enter },
    ]
  }

  if (to === 'plan' && from === 'explain') {
    // C (earlier exploration): reasons step back and the notes reorder like B.
    return [
      { to: { annO: 0, reasonO: 0 }, dur: D.fast, ease: E.exit },
      hold(Math.floor(p.seq * 5) * 0.06),
      { to: travelTo(p, plan), dur: D.base, ease: E.standard },
      { to: settle(p, plan), dur: D.fast, ease: E.enter },
    ]
  }
  return []
}

export interface Track {
  frames: St[]
  transition: { duration: number; times?: number[]; ease?: Easing[] }
}

/** Build one keyframe track for a piece. speed 0.5 = half speed. instant = jump to the end state. */
export function track(p: Piece, dir: Direction, from: Phase, to: Phase, plan: Plan, speed: number, instant: boolean): Track {
  const start = stateFor(p, from, plan)
  const segs = instant || from === to ? [] : segmentsFor(p, dir, from, to, plan)
  if (segs.length === 0) return { frames: [stateFor(p, to, plan)], transition: { duration: 0 } }
  const frames: St[] = [start]
  const ends: number[] = [0]
  let t = 0
  for (const s of segs) {
    frames.push({ ...frames[frames.length - 1], ...s.to })
    t += s.dur
    ends.push(t)
  }
  const total = t || 1
  return {
    frames,
    transition: { duration: total / speed, times: ends.map((e) => e / total), ease: segs.map((s) => (s.ease === 'linear' ? 'linear' : ([...s.ease] as [number, number, number, number]))) },
  }
}
