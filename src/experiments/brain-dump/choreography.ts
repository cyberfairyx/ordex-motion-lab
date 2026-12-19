// Choreography for the three brain-dump explorations.
// Every piece animates through a list of segments (full states). One keyframe track per piece keeps
// the sequence deterministic, replayable and easy to slow down.
import { duration as D, ease as E } from '../../tokens'
import { color } from '../../tokens'
import type { Easing } from 'motion/react'
import type { Piece } from './data'

export type Direction = 'AC' | 'A' | 'B' | 'C'
export type Phase = 'dump' | 'explain' | 'plan'

export interface St {
  y: number
  scale: number
  opacity: number
  color: string
  textX: number
  rawO: number
  titleO: number
  timeO: number
  metaO: number
  annO: number
  reasonO: number
}

type Ease = readonly number[] | 'linear'
interface Seg { to: Partial<St>; dur: number; ease: Ease }

// Layout of the phone screen (px). Fixed, so travel paths are exact.
export const L = {
  labelY: 136,
  dumpY: (i: number) => 164 + i * 38,
  explainY: (i: number) => 158 + i * 54,
  slotY: (later: boolean, i: number) => (later ? 480 : 170) + i * 52,
  noteY: (i: number) => 558 + i * 15,
  bullet: 22, // note lines are indented past their bullet
  timeCol: 66, // 44px time + 22px gap, as in the Dusk task row
  noteScale: 0.78,
  horizonY: 434,
}

/** Sequence step between items in option A. The token stagger (25ms) is for small UI groups and is
 * too short to follow one item at a time; see docs/open-questions.md. */
export const SEQ_STEP = 0.34

export function dumpSt(p: Piece): St {
  return {
    y: L.dumpY(p.src), scale: 1, opacity: p.splitFrom ? 0 : 1, color: color.petal,
    textX: L.bullet, rawO: 1, titleO: 0, timeO: 0, metaO: 0, annO: 0, reasonO: 0,
  }
}

export function explainSt(p: Piece): St {
  return { ...dumpSt(p), y: L.explainY(p.src), annO: p.ann ? 1 : 0, reasonO: p.reason ? 1 : 0 }
}

export function planSt(p: Piece): St {
  return {
    y: L.slotY(p.slot.later, p.slot.index), scale: 1, opacity: p.mergesInto ? 0 : 1,
    color: p.slot.later ? color.mist : color.petal,
    textX: L.timeCol, rawO: 0, titleO: 1, timeO: 1, metaO: p.meta ? 1 : 0,
    annO: p.annIsTag ? 1 : 0, reasonO: 0,
  }
}

export function stateFor(p: Piece, phase: Phase): St {
  return phase === 'dump' ? dumpSt(p) : phase === 'explain' ? explainSt(p) : planSt(p)
}

/** Travel part of arriving in the plan: position, size, text rewrite. Time and meta come after. */
function travelTo(p: Piece): Partial<St> {
  const s = planSt(p)
  return { y: s.y, scale: 1, textX: s.textX, rawO: 0, titleO: 1, color: s.color, opacity: 1 }
}
/** Settle: the details arrive once the row has landed (and a merged note dissolves into its row). */
function settle(p: Piece): Partial<St> {
  const s = planSt(p)
  return { timeO: s.timeO, metaO: s.metaO, annO: s.annO, opacity: s.opacity }
}

function segmentsFor(p: Piece, dir: Direction, from: Phase, to: Phase): Seg[] {
  const hold = (dur: number): Seg => ({ to: {}, dur, ease: 'linear' })

  if (to === 'plan' && (dir === 'A' || dir === 'AC')) {
    // A, "One by one": the note tucks away to the bottom, then each item lifts out of it and
    // travels to its slot in time order. Orientation: you can follow every single note.
    // AC starts from the explained note: reasons and tags fade while it tucks away (they return as row details).
    return [
      { to: { y: L.noteY(p.src), scale: L.noteScale, color: color.dust, annO: 0, reasonO: 0 }, dur: D.base, ease: E.standard },
      hold(0.24 + p.order * SEQ_STEP),
      { to: { color: color.sun, scale: 0.86 }, dur: D.instant, ease: E.enter }, // lift: "this one is next"
      { to: travelTo(p), dur: D.base, ease: E.standard },
      { to: settle(p), dur: D.fast, ease: E.enter },
    ]
  }

  if (to === 'plan' && dir === 'B') {
    // B, "The list becomes the plan": every note reorders in place at once with a tiny stagger.
    // Transition: the list you wrote turns into the plan without anything being replaced.
    return [
      hold(Math.floor(p.order) * 0.05),
      { to: travelTo(p), dur: D.base, ease: E.standard },
      { to: settle(p), dur: D.fast, ease: E.enter },
    ]
  }

  if (to === 'explain') {
    // C, beat 1: rows open up to make room, then the AI's reading appears note by note.
    return [
      { to: { y: L.explainY(p.src) }, dur: D.base, ease: E.standard },
      hold(0.2 + p.src * 0.3),
      { to: { annO: p.ann ? 1 : 0, reasonO: p.reason ? 1 : 0 }, dur: D.fast, ease: E.enter },
    ]
  }

  if (to === 'plan' && from === 'explain') {
    // C, beat 2: after "Looks right", reasons step back and the notes reorder like B.
    return [
      { to: { annO: p.annIsTag ? 1 : 0, reasonO: 0 }, dur: D.fast, ease: E.exit },
      hold(Math.floor(p.order) * 0.06),
      { to: travelTo(p), dur: D.base, ease: E.standard },
      { to: settle(p), dur: D.fast, ease: E.enter },
    ]
  }
  return []
}

export interface Track {
  frames: St[]
  transition: { duration: number; times?: number[]; ease?: Easing[] }
}

/** Build one keyframe track for a piece. speed 0.5 = half speed. instant = jump to the end state. */
export function track(p: Piece, dir: Direction, from: Phase, to: Phase, speed: number, instant: boolean): Track {
  const start = stateFor(p, from)
  const segs = instant || from === to ? [] : segmentsFor(p, dir, from, to)
  if (segs.length === 0) return { frames: [stateFor(p, to)], transition: { duration: 0 } }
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

/** Seconds (at 1x) for timed extras in option A: when a given order lifts and when it lands. */
export const seqA = {
  lift: (order: number) => D.base + 0.24 + order * SEQ_STEP,
  land: (order: number) => D.base + 0.24 + order * SEQ_STEP + D.instant + D.base,
}
export const explainDone = D.base + 0.2 + 6 * 0.3 + D.fast
