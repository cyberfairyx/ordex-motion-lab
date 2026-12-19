// Experiment 1 (v2): the phone prototype, shared by the lab page and the case study page.
// useBrainDump holds the flow (write -> read -> review -> place -> planned); BrainDumpPhone draws it.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BarbellIcon, ForkKnifeIcon, HeartbeatIcon, SunHorizonIcon, TrendUpIcon, type Icon } from '@phosphor-icons/react'
import { duration as D, ease as E, skyAt } from '../../tokens'
import { SkyHeader } from './SkyHeader'
import {
  basePieces, customPiece, groupOf, jottedAt, maxCustom, notes, now, prefilled, recipe,
  type Dest, type Piece,
} from './data'
import {
  L, READ_START, READ_STEP, computePlan, explainDone, nextIn, seqA, track,
  type Direction, type Phase, type Plan,
} from './choreography'
import './brain-dump.css'

export type Mode = 'animated' | 'static' | 'reduced'
export type Step = 'write' | 'read' | 'review' | 'place' | 'planned'
type Sheet = 'recipe' | 'change' | null
interface Run { dir: Direction; from: Phase; to: Phase; speed: number; instant: boolean; n: number; plan: Plan }

const phaseOf: Record<Step, Phase> = { write: 'dump', read: 'explain', review: 'explain', place: 'plan', planned: 'plan' }

// Spec overlay content: what moves in each step, how long, which curve, and why.
export const spec: Record<Step, [string, string, string][]> = {
  write: [
    ['New line drops in from the field', 'fast 220ms', 'enter'],
    ['"+" press', 'instant 140ms, scale 0.94', 'exit'],
  ],
  read: [
    ['Rows open up', 'base 560ms', 'standard'],
    ['Reading highlight steps down', '180ms a line', 'standard'],
    ['Time or day, and reasons, appear', 'fast 220ms', 'enter'],
  ],
  review: [
    ['Buttons arrive', 'fast 220ms', 'enter'],
    ['Change sheet rises', '480ms', 'enter'],
  ],
  place: [
    ['Note tucks away', 'base 560ms, scale 0.78', 'standard'],
    ['Lift: lilac, title swaps under 1.5px blur', 'instant 140ms', 'enter'],
    ['Travel to slot, 2 or 3 in the air', 'base 560ms, 120 to 180ms apart', 'standard'],
    ['Time and details land', 'fast 220ms', 'enter'],
  ],
  planned: [
    ['Now marker, then nav, then toast', 'fast / base, 150ms apart', 'enter'],
    ['Undo: plan flows back into the note', '450ms', 'standard'],
    ['Recipe sheet rises from the bottom', '480ms', 'enter'],
  ],
}

export const stepsFor = (dir: Direction): Step[] =>
  dir === 'AC' || dir === 'C' ? ['write', 'read', 'review', 'place', 'planned'] : ['write', 'place', 'planned']

// Screen titles name where you are, in plain words. No "I": Ordex is a tool, not a character.
const titles: Record<Step, string> = {
  write: 'Empty your head',
  read: 'Making sense of it',
  review: 'A plan for tonight',
  place: 'Your evening',
  planned: 'Your evening',
}

const sky = skyAt(now.hour)

/** The flow's state and timing. The page decides direction, mode and speed; the phone only plays them. */
export function useBrainDump({ dir, mode, speed }: { dir: Direction; mode: Mode; speed: number }) {
  const [step, setStep] = useState<Step>('write')
  const [typed, setTyped] = useState(prefilled)
  const [draft, setDraft] = useState('')
  const [demoDone, setDemoDone] = useState(false)
  const [customs, setCustoms] = useState<string[]>([])
  const [choices, setChoices] = useState<Record<string, Dest>>({})
  const [sheet, setSheet] = useState<Sheet>(null)
  const timers = useRef<number[]>([])

  const pieces = useMemo(() => [...basePieces, ...customs.map((c, i) => customPiece(c, i))], [customs])
  const plan = useMemo(() => computePlan(pieces, choices), [pieces, choices])
  const [run, setRun] = useState<Run>(() => ({ dir: 'AC', from: 'dump', to: 'dump', speed: 1, instant: true, n: 0, plan: computePlan(basePieces, {}) }))

  const instant = mode !== 'animated'
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }
  const clearTimers = () => { timers.current.forEach(window.clearTimeout); timers.current = [] }

  /** Move the phone to a step. animate=false jumps there (used by the step list and by tap-to-skip). */
  const goTo = (to: Step, animate: boolean, opts: { fresh?: boolean } = {}) => {
    clearTimers()
    setSheet(null)
    const p = opts.fresh ? computePlan(basePieces, {}) : plan
    const toPhase = phaseOf[to]
    const replayFrom: Phase | undefined =
      !animate && to === 'read' ? 'dump' : !animate && to === 'place' ? (stepsFor(dir).includes('read') ? 'explain' : 'dump') : undefined
    if (replayFrom) {
      // Jumping to an animated step replays it: snap to the screen before (so the nav, now marker and
      // toast leave too), then play from there.
      animate = true
      setStep(replayFrom === 'explain' ? 'review' : 'write')
      setRun((r) => ({ dir, from: replayFrom, to: replayFrom, speed, instant: true, n: r.n + 1, plan: p }))
      later(120, () => {
        setStep(to)
        setRun((r) => ({ dir, from: replayFrom, to: toPhase, speed, instant, n: r.n + 1, plan: p }))
      })
    } else {
      setStep(to)
      setRun((r) => ({ dir, from: animate ? r.to : toPhase, to: toPhase, speed, instant: instant || !animate, n: r.n + 1, plan: p }))
    }
    const k = 1000 / speed
    const playing = animate && !instant
    const lead = replayFrom ? 120 : 0
    if (to === 'write') {
      setTyped(prefilled)
      setDraft('')
      setDemoDone(false)
      // The demo typing always plays on Write, also when you jump back to it: it shows someone using the app.
      typeRest(k)
    } else {
      setTyped(notes.length + customs.length)
      setDraft('')
      setDemoDone(true)
    }
    // Animated beats hand over to the next step by themselves; the user-driven ones wait.
    if (to === 'read') later(playing ? lead + explainDone(notes.length + customs.length) * k : 0, () => setStep('review'))
    if (to === 'place') {
      const total = dir === 'AC' || dir === 'A' ? p.lastLand + 0.6 : 1.2
      later(playing ? lead + total * k : 0, () => setStep('planned'))
    }
  }

  /** Demo typing: the remaining notes get typed into the field and added one at a time. */
  const typeRest = (k: number) => {
    let t = 600
    for (let i = prefilled; i < notes.length; i++) {
      const text = notes[i]
      for (let c = 1; c <= text.length; c++) {
        later(t, () => setDraft(text.slice(0, c)))
        t += 0.045 * k
      }
      t += 0.25 * k
      later(t, () => { setDraft(''); setTyped(i + 1) }) // "+" pressed: the note drops into the list
      t += 0.45 * k
    }
    later(t, () => setDemoDone(true))
  }

  const restart = () => {
    setCustoms([])
    setChoices({})
    goTo('write', true, { fresh: true })
  }
  useEffect(() => { restart() }, [dir, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => clearTimers, [])

  const addNote = (text: string) => {
    const t = text.trim().toLowerCase()
    if (!t || customs.length >= maxCustom) return
    setCustoms((c) => [...c, t])
    setTyped((n) => n + 1)
    setDraft('')
  }

  const flow = stepsFor(dir)
  return {
    dir, mode, speed, instant, flow, step, run, plan, pieces, typed, draft, demoDone, customs, sheet,
    goTo, restart, addNote, setDraft, setSheet, setChoices,
  }
}

export type BrainDump = ReturnType<typeof useBrainDump>

/** The phone: Ordex's screen, playing whatever step the flow is in. */
export function BrainDumpPhone({ bd }: { bd: BrainDump }) {
  const { dir, mode, speed, instant, flow, step, run, plan, pieces, typed, draft, demoDone, customs, sheet,
    goTo, addNote, setDraft, setSheet, setChoices } = bd
  const onPlan = () => goTo(flow.includes('read') ? 'read' : 'place', true)

  const stage = (
    <Stage run={run} step={step} plan={plan} pieces={pieces} typed={typed} draft={draft} demoDone={demoDone}
      canAdd={customs.length < maxCustom} calm={instant}
      onDraft={setDraft} onAdd={addNote} onPlan={onPlan}
      onConfirm={() => goTo('place', true)} onChange={() => setSheet('change')}
      onUndo={() => goTo('review', true)} onRecipe={() => setSheet('recipe')}
      onSkip={() => goTo(step === 'read' ? 'review' : 'planned', false)} />
  )

  return (
  <div className="bd-phone">
    <div className="bd-screen" style={{ ['--sky-1' as string]: sky.top, ['--sky-2' as string]: sky.middle, ['--sky-3' as string]: sky.horizon, ['--sky-sun' as string]: sky.sun }}>
      {/* Sky: crisp sun on the hour's arc; while it is low a rippled reflection lies on the ground, at night haze crosses the moon. */}
      <SkyHeader hour={now.hour} variant="reflection">
        <div className="bd-sky-text">
          <span className="bd-sub">{now.day}, late afternoon</span>
          <AnimatePresence initial={false} mode="popLayout">
            {/* Title crossfade: names the step the screen is in. */}
            <motion.b key={titles[step]} className="bd-title"
              initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: D.fast, ease: E.enter } }}
              exit={{ opacity: 0, transition: { duration: D.fast, ease: E.exit } }}>
              {titles[step]}
            </motion.b>
          </AnimatePresence>
        </div>
      </SkyHeader>

      {mode === 'reduced' ? (
        // Reduced motion: no travel. The screen crossfades between phases (opacity only, 180ms).
        <AnimatePresence initial={false}>
          <motion.div key={run.to + run.n} className="bd-layer"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'linear' }}>
            {stage}
          </motion.div>
        </AnimatePresence>
      ) : (
        <div className="bd-layer">{stage}</div>
      )}
      <Dock shown={step === 'place' || step === 'planned'} instant={instant || run.instant} speed={speed}
        delay={dir === 'AC' || dir === 'A' ? run.plan.lastLand + 0.25 : 1} />
      <PhoneSheet open={sheet === 'recipe'} reduced={instant} label={recipe.title} onClose={() => setSheet(null)}>
        <RecipeBody />
      </PhoneSheet>
      <PhoneSheet open={sheet === 'change'} reduced={instant} label="Change the plan" onClose={() => setSheet(null)}>
        <ChangeBody pieces={pieces} plan={plan} onPick={(g, d) => setChoices((c) => ({ ...c, [g]: d }))}
          onDone={() => setSheet(null)} />
      </PhoneSheet>
    </div>
  </div>
  )
}

interface StageProps {
  run: Run; step: Step; plan: Plan; pieces: Piece[]; typed: number; draft: string; demoDone: boolean
  canAdd: boolean; calm: boolean
  onDraft: (t: string) => void; onAdd: (t: string) => void; onPlan: () => void; onConfirm: () => void
  onChange: () => void; onUndo: () => void; onRecipe: () => void; onSkip: () => void
}

function Stage(props: StageProps) {
  const { run, step, plan, pieces, typed, draft, demoDone, canAdd, calm } = props
  const { dir, from, to, speed, instant } = run
  const rp = run.plan
  const tracks = useMemo(
    () => pieces.map((p) => (rp.at[p.id] ? track(p, dir, from, to, rp, speed, instant) : null)),
    [run, pieces], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const t = (sec: number) => (instant ? 0 : sec / speed)
  const isPlan = to === 'plan'
  const seq = dir === 'A' || dir === 'AC'
  const writing = step === 'write'
  const reviewing = step === 'review'
  const playing = !instant && (step === 'read' || step === 'place')
  const reading = !instant && from === 'dump' && to === 'explain'
  // Ending order (sequenced): last item lands, then the now marker, then the nav (in parent), then the toast.
  const T = seq ? rp.lastLand : 1
  const lineDelay = seq ? seqA.lift(0) : dir === 'B' ? 0.05 : 0.3
  const lineDur = seq ? Math.max(rp.lastTonightLand - seqA.lift(0), D.base) : D.base
  const horizonDelay = seq ? rp.laterLift : dir === 'B' ? 0.2 : 0.45
  const next = nextIn(plan)
  const pileLeft = usePileCount(run, rp)

  return (
    <>
      {/* Ruled lines: the note reads as a page in a notebook with room to keep writing. Only while writing. */}
      <motion.div className="bd-rules" initial={false} aria-hidden="true"
        animate={{ opacity: writing ? 1 : 0 }} transition={{ duration: t(D.fast) }}>
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ top: L.dumpY(i) + 28 }} />)}
      </motion.div>

      <motion.p className="bd-label bd-label-note" initial={false}
        animate={isPlan && seq
          ? { y: [L.labelAfter, L.noteY(0) - 22, L.noteY(0) - 22], opacity: [1, 1, 0] }
          : { y: writing ? L.labelY : L.labelAfter, opacity: isPlan ? 0 : 1 }}
        transition={isPlan && seq
          ? { duration: t(T), times: [0, D.base / T, 1], ease: [E.standard, 'linear'] }
          // The label steps down with the rows as they open up for reading (transition: it stays with its list).
          : { duration: t(D.fast), ease: E.exit, y: { duration: t(D.base), ease: E.standard } }}>
        <span>Your note</span>
        {/* While the note empties, the count says how many are still waiting (honest progress). */}
        <span className="bd-count">
          {isPlan && seq && !instant
            ? <><span className="n">{pileLeft}</span> left</>
            : <><span className="n">{typed}</span> things</>}
        </span>
      </motion.p>

      {/* Now marker: arrives once the plan has landed, as the closing beat (time blindness: how long until next). */}
      <motion.div className="bd-now" initial={false} style={{ y: L.nowY }}
        animate={{ opacity: isPlan ? 1 : 0 }}
        transition={{ duration: t(D.fast), delay: isPlan ? t(T + 0.05) : 0, ease: E.enter }}>
        <span className="bd-time n">{now.label}</span>
        <i />
        <span><b>Now</b> · {next === undefined ? 'nothing else tonight' : <>next in <span className="n">{next}</span> min</>}</span>
      </motion.div>

      {/* Reading highlight: steps down the note line by line while times appear (orientation: you can see what
          Ordex is looking at). Only during the animated read beat. */}
      {reading && <ReadCursor key={`cursor${run.n}`} speed={speed} lines={typed} />}

      {/* Timeline grows as rows land: the evening is built in time order (orientation). */}
      <motion.div className="bd-line" initial={false} style={{ height: rp.lineH }}
        animate={{ scaleY: isPlan ? 1 : 0 }}
        transition={{ duration: isPlan ? t(lineDur) : t(D.fast), delay: isPlan ? t(lineDelay) : 0, ease: E.standard }} />

      {/* Free time: only gaps of an hour or more. Seen, not read (time blindness): the timeline turns to dots where
          nothing is planned, and an empty slot takes up real space with how long it lasts. Fades in with "now". */}
      {rp.gaps.map((g) => (
        <motion.div key={g.until} className="bd-gap" initial={false} style={{ y: g.y - 2 }}
          animate={{ opacity: isPlan ? 1 : 0 }}
          transition={{ duration: t(D.fast), delay: isPlan ? t(T + 0.05) : 0, ease: E.enter }}>
          <i className="bd-gap-line" aria-hidden="true" />
          <p className="bd-gap-slot"><span><Meta text={g.length} /> free</span></p>
        </motion.div>
      ))}

      {/* Horizon: tonight above, later below. Later items sink past it (orientation). */}
      <motion.div className="bd-divider" initial={false} style={{ y: rp.horizonY }}
        animate={{ opacity: isPlan && rp.counts.later > 0 ? 1 : 0 }}
        transition={{ duration: t(D.fast), delay: isPlan ? t(horizonDelay) : 0 }}>
        <span>Later</span>
      </motion.div>

      {pieces.map((p, i) => {
        const tr = tracks[i]
        if (!tr) return null
        const shown = p.src < typed
        return (
          // New note drops in from the field (feedback: your note was added). Opacity only when calm.
          // CSS transition (not Motion) so a jump mid-fade always lands on the end state.
          <div key={p.id} className="bd-enter"
            style={{
              opacity: shown ? 1 : 0,
              transform: `translateY(${shown || instant ? 0 : 24}px)`,
              transition: shown && !instant
                ? `opacity ${D.fast / speed}s cubic-bezier(${E.enter.join(',')}), transform ${D.fast / speed}s cubic-bezier(${E.enter.join(',')})`
                : 'none',
            }}>
            <PieceRow p={p} track={tr} r={plan.at[p.id]} calm={calm}
              jotted={writing && !p.splitFrom ? jottedAt[p.src] ?? '' : ''}
              onOpen={p.recipe && step === 'planned' ? props.onRecipe : undefined} />
          </div>
        )
      })}

      {/* Toast: accounts for every note and offers undo. Arrives last. Auto-hides after 8s. */}
      <Toast show={step === 'planned' || (isPlan && !instant)} delay={isPlan ? t(T + 0.4) : 0} key={`toast${run.n}`}>
        <span>
          <span className="n">{rp.counts.notes}</span> in: <span className="n">{rp.counts.tonight}</span> tonight,{' '}
          <span className="n">{rp.counts.later}</span> later{rp.counts.skipped > 0 && <>, <span className="n">{rp.counts.skipped}</span> skipped</>}
        </span>
        <button type="button" className="bd-btn bd-link bd-small" onClick={props.onUndo}>Undo</button>
      </Toast>

      {/* Step 1 input. Real after the demo typing: you can add one note of your own. */}
      <motion.div className="bd-input" initial={false}
        animate={{ opacity: writing ? 1 : 0, y: writing ? 0 : 8 }}
        transition={{ duration: t(D.fast), ease: writing ? E.enter : E.exit }}
        style={{ pointerEvents: writing ? 'auto' : 'none' }}>
        <form className="bd-field" data-typing={draft ? true : undefined}
          onSubmit={(e) => { e.preventDefault(); if (demoDone) props.onAdd(draft) }}>
          {demoDone ? (
            <input aria-label="Add a note" value={draft} disabled={!canAdd}
              tabIndex={writing ? 0 : -1} maxLength={32}
              placeholder={canAdd ? 'Anything on your mind?' : 'Plan these first'}
              onChange={(e) => props.onDraft(e.target.value)} />
          ) : (
            // Demo typing: the text with a sun caret, as if someone is typing right now.
            <span className={draft ? 'bd-draft' : 'bd-placeholder'} aria-hidden="true">{draft || 'Anything on your mind?'}</span>
          )}
          {/* "+" presses when a note is added (feedback). */}
          <motion.button type="submit" aria-label="Add" key={typed} tabIndex={writing ? 0 : -1}
            disabled={demoDone && !canAdd}
            initial={{ scale: typed > prefilled && !instant ? 0.94 : 1 }} animate={{ scale: 1 }}
            transition={{ duration: D.instant / speed, ease: E.exit }}>+</motion.button>
        </form>
        <button type="button" className="bd-btn bd-primary" onClick={props.onPlan} tabIndex={writing ? 0 : -1}>
          Plan my evening
        </button>
      </motion.div>

      {/* Step 3: the plan waits for you. The button names what will happen. */}
      <motion.div className="bd-input bd-confirm" initial={false}
        animate={{ opacity: reviewing ? 1 : 0, y: reviewing ? 0 : 8 }}
        transition={{ duration: t(D.fast), ease: reviewing ? E.enter : E.exit }}
        style={{ pointerEvents: reviewing ? 'auto' : 'none' }}>
        <button type="button" className="bd-btn bd-primary" onClick={props.onConfirm} tabIndex={reviewing ? 0 : -1}>
          Add to my evening
        </button>
        <button type="button" className="bd-btn bd-link" onClick={props.onChange} tabIndex={reviewing ? 0 : -1}>Change</button>
      </motion.div>

      {/* Tap anywhere to finish the beat: the motion explains, it never holds you hostage. */}
      {playing && (
        <button type="button" className="bd-skip" aria-label="Skip to the end" onClick={props.onSkip} />
      )}
    </>
  )
}

/** Counts down as notes lift out of the tucked-away note. Skipped notes stay behind. */
function usePileCount(run: Run, plan: Plan) {
  const [left, setLeft] = useState(0)
  useEffect(() => {
    const srcs = [...new Set(plan.pieces.map((p) => p.src))]
    setLeft(srcs.length)
    if (run.to !== 'plan' || run.instant) return
    const ids = srcs.map((src) => {
      const lifts = plan.pieces.filter((p) => p.src === src && plan.at[p.id]?.dest !== 'skip').map((p) => seqA.lift(p.seq))
      if (!lifts.length) return 0
      return window.setTimeout(() => setLeft((n) => n - 1), (Math.min(...lifts) * 1000) / run.speed)
    })
    return () => ids.forEach((id) => id && window.clearTimeout(id))
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  return left
}

function Toast({ show, delay, children }: { show: boolean; delay: number; children: React.ReactNode }) {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    setGone(false)
    if (!show) return
    const id = window.setTimeout(() => setGone(true), delay * 1000 + 8000)
    return () => window.clearTimeout(id)
  }, [show, delay])
  const on = show && !gone
  return (
    // Toast rises a little and fades in; leaves faster than it came.
    <motion.div className="bd-toast" role="status" initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: on ? 1 : 0, y: on ? 0 : 8 }}
      transition={on ? { duration: D.fast, delay, ease: E.enter } : { duration: D.fast, ease: E.exit }}
      style={{ pointerEvents: on ? 'auto' : 'none' }}>
      {children}
    </motion.div>
  )
}

function ReadCursor({ speed, lines }: { speed: number; lines: number }) {
  // Keyframes: fade in on line 1, hop to each next line just before its time appears, fade out after the last.
  const ys: number[] = []
  const ops: number[] = []
  const at: number[] = []
  const Y = (i: number) => L.explainY(i) - 8
  const hop = 0.1
  ys.push(Y(0)); ops.push(0); at.push(0)
  ys.push(Y(0)); ops.push(0); at.push(READ_START - hop)
  ys.push(Y(0)); ops.push(1); at.push(READ_START)
  for (let i = 1; i < lines; i++) {
    ys.push(Y(i - 1)); ops.push(1); at.push(READ_START + i * READ_STEP - hop)
    ys.push(Y(i)); ops.push(1); at.push(READ_START + i * READ_STEP)
  }
  const end = READ_START + lines * READ_STEP + 0.1
  ys.push(Y(lines - 1)); ops.push(0); at.push(end)
  const curve = [0.65, 0, 0.35, 1] as [number, number, number, number] // standard token
  return (
    <motion.div className="bd-cursor" initial={{ y: ys[0], opacity: 0 }}
      animate={{ y: ys, opacity: ops }}
      transition={{ duration: end / speed, times: at.map((x) => x / end), ease: curve }} />
  )
}

function PieceRow({ p, track: tr, r, calm, jotted, onOpen }: {
  p: Piece; track: ReturnType<typeof track>; r: Plan['at'][string] | undefined; calm: boolean; jotted: string; onOpen?: () => void
}) {
  const f = tr.frames
  const pick = <K extends keyof (typeof f)[number]>(k: K) => (f.length === 1 ? f[0][k] : f.map((s) => s[k]))
  const blur = f.length === 1 ? `blur(${f[0].blur}px)` : f.map((s) => `blur(${s.blur}px)`)
  const tn = tr.transition
  const base = calm && p.metaCalm ? p.metaCalm : p.meta
  // Later rows carry their day in the second line, so no row has anything on its right edge.
  const meta = r?.dest === 'later' && r.tag ? `${r.tag} · ${base}` : base
  return (
    // One row: position, size and colour carry where the note goes (orientation + transition).
    <motion.div className="bd-row" initial={false} transition={tn}
      animate={{ y: pick('y'), scale: pick('scale'), opacity: pick('opacity'), color: pick('color') } as never}
      role={onOpen ? 'button' : undefined} tabIndex={onOpen ? 0 : undefined} data-open={onOpen ? true : undefined}
      aria-label={onOpen ? `${p.title}, open recipe` : undefined}
      onClick={onOpen} onKeyDown={onOpen ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen() } } : undefined}>
      <motion.span className="bd-time n" initial={false} transition={tn} animate={{ opacity: pick('timeO') } as never}>
        {r?.time}
      </motion.span>
      <motion.div className="bd-text" initial={false} transition={tn} animate={{ x: pick('textX'), filter: blur } as never}>
        {/* Bullet: a jotted line in a notebook. Fades as the line is rewritten into a planned task. */}
        <motion.i className="bd-bullet" initial={false} transition={tn} animate={{ opacity: pick('rawO') } as never} />
        <div className="bd-l1">
          <motion.span className="bd-raw" initial={false} transition={tn} animate={{ opacity: pick('rawO') } as never}>{p.raw}</motion.span>
          <motion.span className="bd-ttl" initial={false} transition={tn} animate={{ opacity: pick('titleO') } as never}>{p.title}</motion.span>
        </div>
        <div className="bd-l2">
          <motion.span initial={false} transition={tn} animate={{ opacity: pick('reasonO') } as never}><Meta text={p.reason} /></motion.span>
          <motion.span className="bd-meta" initial={false} transition={tn} animate={{ opacity: pick('metaO') } as never}>
            <Meta text={meta} />
          </motion.span>
        </div>
      </motion.div>
      {/* When an earlier note was jotted down; only shown on the note page. */}
      <motion.span className="bd-jot n" initial={false} animate={{ opacity: jotted ? 1 : 0 }}
        transition={{ duration: D.fast }}>{jottedAt[p.src]}</motion.span>
      {/* Review: one column, one face. Every row says when; colour says which part of your time (lilac tonight, dust later). */}
      {r && !p.splitFrom && (
        <motion.span className={r.annIsTime ? 'bd-ann n' : 'bd-ann n bd-ann-day'} initial={false} transition={tn}
          animate={{ opacity: pick('annO') } as never}>
          {r.ann}
        </motion.span>
      )}
      {/* No arrow on the recipe row: its second line is underlined like every other tappable text. */}
    </motion.div>
  )
}

/** Numbers inside a line go in Young Serif (type rule). */
export function Meta({ text }: { text: string }) {
  return <>{text.split(/(\d[\d:]*)/).map((s, i) => (/^\d/.test(s) ? <span key={i} className="n">{s}</span> : s))}</>
}

export function Seg<T extends string | number>({ label, value, onChange, options, numeric }: {
  label: string; value: T; onChange: (v: T) => void; options: [T, string][]; numeric?: boolean
}) {
  return (
    <div className="bd-seg" role="group" aria-label={label}>
      <span className="bd-seg-label">{label}</span>
      {options.map(([v, text]) => (
        <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          className={numeric ? 'n' : undefined}>
          {text}
        </button>
      ))}
    </div>
  )
}

/** The sun, placed by the hour: it rises on the left and sets on the right, behind the horizon.
 * Soft light instead of hard rings: a wide warm scatter in the sky, a glow, a disc with a lit centre,
 * and a glint along the horizon. The grain over the screen breaks up gradient banding. */
export function Sun({ hour }: { hour: number }) {
  const W = 342
  const H = 116
  const p = Math.min(Math.max((hour - 7) / (17.6 - 7), 0), 1) // 07:00 rise, about 17:35 set (December)
  const x = W * (0.16 + 0.66 * p)
  const y = H + 6 - Math.sin(p * Math.PI) * (H - 30)
  return (
    <svg className="bd-sun" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id="sun-scatter">
          <stop offset="0" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.32 }} />
          <stop offset="0.5" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.08 }} />
          <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="sun-glow">
          <stop offset="0" style={{ stopColor: '#fff1e2', stopOpacity: 0.55 }} />
          <stop offset="0.3" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="sun-disc" cx="0.44" cy="0.4" r="0.62">
          <stop offset="0" stopColor="#fff6ec" />
          <stop offset="0.45" style={{ stopColor: 'var(--sky-sun)' }} />
          <stop offset="1" stopColor="#e2906f" />
        </radialGradient>
        <linearGradient id="sun-glint">
          <stop offset="0" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
          <stop offset="0.5" style={{ stopColor: '#fff1e2', stopOpacity: 0.9 }} />
          <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
        </linearGradient>
        <filter id="sun-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
      </defs>
      <ellipse cx={x} cy={H} rx={230} ry={95} fill="url(#sun-scatter)" />
      <circle cx={x} cy={y} r={64} fill="url(#sun-glow)" />
      <circle cx={x} cy={y} r={19} fill="url(#sun-disc)" filter="url(#sun-soft)" />
      <rect x={x - 130} y={H - 1.5} width={260} height={1.5} fill="url(#sun-glint)" />
    </svg>
  )
}

/** App navigation, so the experiment sits inside Ordex. One icon set (Phosphor, regular) for every module:
 * rounded, calm, 1.5px line at 24px. Plan is a sun on the horizon, the Dusk idea. See /proposals/nav-icons. */
const navItems: [string, string, Icon][] = [
  ['Plan', 'plan', SunHorizonIcon],
  ['Food', 'food', ForkKnifeIcon],
  ['Move', 'move', BarbellIcon],
  ['Progress', 'prog', TrendUpIcon],
  ['Health', 'health', HeartbeatIcon],
]
function Dock({ shown, instant, speed, delay }: { shown: boolean; instant: boolean; speed: number; delay: number }) {
  // Hidden while you plan (focus: nothing else competes). Rises back in after the plan has landed,
  // which says "you're back in the app" (orientation). Reduced: fades only.
  return (
    <motion.nav className="bd-dock" aria-label="Ordex" aria-hidden={!shown} data-hidden={!shown || undefined}
      initial={false}
      animate={{ y: shown || instant ? 0 : 68, opacity: shown ? 1 : 0 }}
      transition={{ duration: instant ? 0.18 : (shown ? D.base : D.fast) / speed, ease: shown ? E.enter : E.exit, delay: shown && !instant ? delay / speed : 0 }}>
      {navItems.map(([label, id, NavIcon]) => (
        <a key={id} href="#" tabIndex={shown ? 0 : -1} onClick={(e) => e.preventDefault()} aria-current={id === 'plan' ? 'page' : undefined}>
          <NavIcon size={24} weight="regular" aria-hidden="true" />
          {label}
        </a>
      ))}
    </motion.nav>
  )
}

/** A sheet that rises from the bottom over the screen, so what's behind stays in view (orientation: one layer
 * deeper, not somewhere else). 480ms in on the drawer curve, 220ms out. Reduced: fades. */
function PhoneSheet({ open, reduced, label, onClose, children }: {
  open: boolean; reduced: boolean; label: string; onClose: () => void; children: React.ReactNode
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" className="bd-scrim" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: D.fast }} />
          <motion.section key="sheet" className="bd-sheet" role="dialog" aria-label={label}
            initial={reduced ? { opacity: 0 } : { y: '100%' }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '100%', transition: { duration: D.fast, ease: E.exit } }}
            transition={reduced ? { duration: 0.18 } : { duration: 0.48, ease: E.enter }}>
            <div className="bd-sheet-hd" />
            <button type="button" className="bd-close" aria-label="Close" onClick={onClose}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
            {children}
          </motion.section>
        </>
      )}
    </AnimatePresence>
  )
}

function RecipeBody() {
  const pr = recipe.protein
  const after = pr.before + pr.meal
  return (
    <>
      <span className="bd-sub"><span className="n">{recipe.time}</span> · <span className="n">{recipe.minutes}</span> min</span>
      <h3>{recipe.title}</h3>
      {/* One nutrition goal only: the number that matters today, with the rest on the Food tab. */}
      <div className="bd-protein">
        <p><span className="n">{pr.meal}</span> g protein</p>
        <div className="bd-bar" aria-hidden="true">
          <i style={{ width: `${(pr.before / pr.goal) * 100}%` }} />
          <i style={{ width: `${(pr.meal / pr.goal) * 100}%` }} />
        </div>
        <small>Takes you to <span className="n">{after}</span> of <span className="n">{pr.goal}</span> g today</small>
      </div>
      <p className="bd-need"><span>You need</span>{recipe.need}</p>
      <ol className="bd-steps-r">
        {recipe.steps.map((st, i) => <li key={i}><span className="n">{i + 1}</span><Meta text={st} /></li>)}
      </ol>
      {/* Secondary until it hands over to experiment 2 (cooking becomes the current sky). */}
      <button type="button" className="bd-btn bd-outline bd-wide">Start cooking</button>
    </>
  )
}

/** Change the plan: one row per item, three choices. Merged and split notes move as one. */
function ChangeBody({ pieces, plan, onPick, onDone }: {
  pieces: Piece[]; plan: Plan; onPick: (group: string, d: Dest) => void; onDone: () => void
}) {
  const items = pieces.filter((p) => !p.mergesInto && !p.splitFrom)
  const subOf = (p: Piece) =>
    p.id === 'email' ? '2 notes' : p.id === 'groceries' ? '+ cook' : ''
  return (
    <>
      <h3 className="bd-h-wide">Change the plan</h3>
      <ul className="bd-change">
        {items.map((p) => {
          const cur = plan.at[p.id]?.dest ?? p.dest
          return (
            <li key={p.id}>
              <span className="bd-change-name">
                <b>{p.title}</b>
                <small>{cur === 'tonight' ? <Meta text={p.time} /> : cur === 'later' ? <>{p.laterTag}{p.laterTime && <> · <Meta text={p.laterTime} /></>}</> : 'Skipped for now'}{subOf(p) && <> · {subOf(p)}</>}</small>
              </span>
              <span className="bd-choice" role="radiogroup" aria-label={`Where ${p.title} goes`}>
                {(['tonight', 'later', 'skip'] as Dest[]).map((d) => {
                  const blocked = d === 'tonight' && !!p.notTonight
                  return (
                    <button key={d} type="button" role="radio" aria-checked={cur === d} disabled={blocked}
                      title={blocked ? p.notTonight : undefined} onClick={() => onPick(groupOf(p), d)}>
                      {d === 'tonight' ? 'Tonight' : d === 'later' ? 'Later' : 'Skip'}
                    </button>
                  )
                })}
              </span>
            </li>
          )
        })}
      </ul>
      <button type="button" className="bd-btn bd-primary bd-wide" onClick={onDone}>Done</button>
    </>
  )
}
