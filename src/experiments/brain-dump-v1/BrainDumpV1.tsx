// ARCHIVED v1 (18 Dec 2026), snapshot before the review in docs/reviews/2026-12-19-brain-dump-v1-review.md.
// Do not edit: it shows the process. Classes are prefixed bdv1- so it never clashes with the current version.
// Experiment 1: brain dump to planned evening. The full flow of the chosen direction (A+C):
// write -> read -> review -> place -> planned. Earlier directions A, B and C stay for comparison.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { duration as D, ease as E, skyAt } from '../../tokens'
import { jottedAt, notes, now, pieces, prefilled, recipe, type Piece } from './data'
import { L, explainDone, seqA, track, type Direction, type Phase } from './choreography'
import './brain-dump-v1.css'

type Mode = 'animated' | 'static' | 'reduced'
type Step = 'write' | 'read' | 'review' | 'place' | 'planned'
interface Run { dir: Direction; from: Phase; to: Phase; speed: number; instant: boolean; n: number }

const phaseOf: Record<Step, Phase> = { write: 'dump', read: 'explain', review: 'explain', place: 'plan', planned: 'plan' }

const steps: { id: Step; name: string; what: string; fn: string }[] = [
  { id: 'write', name: 'Write', what: 'You empty your head into one note, in whatever order things come up. Three notes are from earlier today; the rest get typed now.', fn: 'Feedback: each note drops in from the field' },
  { id: 'read', name: 'Read', what: 'Ordex goes through the note line by line. A soft highlight shows where it is; each line gets a time or a day and one short reason.', fn: 'Orientation: you see what it is looking at' },
  { id: 'review', name: 'Review', what: 'Nothing has moved yet. You check its thinking and either add it to your evening or change something first.', fn: 'Agency: the plan waits for you' },
  { id: 'place', name: 'Place', what: 'The note tucks away in the corner. Each item lifts out and travels to its time, one by one. Two Sam notes become one email; groceries and cooking split.', fn: 'Orientation + transition' },
  { id: 'planned', name: 'Planned', what: 'Your evening, with later things below the horizon. A last line accounts for every note you wrote, with an undo. Tap Cook dinner for the recipe.', fn: 'Feedback: nothing was lost' },
]

// Which steps a direction goes through. Only A+C and C have the read and review beats.
const stepsFor = (dir: Direction): Step[] =>
  dir === 'AC' || dir === 'C' ? ['write', 'read', 'review', 'place', 'planned'] : ['write', 'place', 'planned']

const compare: { id: Direction; label: string; note: string }[] = [
  { id: 'AC', label: 'A+C', note: 'Chosen: reasons first, then one by one.' },
  { id: 'A', label: 'A', note: 'One by one, no reasons.' },
  { id: 'B', label: 'B', note: 'The list reorders in place, no reasons.' },
  { id: 'C', label: 'C', note: 'Reasons first, then reorders in place.' },
]

// Screen titles name where you are, in plain words. No "I": Ordex is a tool, not a character.
const titles: Record<Step, string> = {
  write: 'Empty your head',
  read: 'Making sense of it',
  review: 'A plan for tonight',
  place: 'Your evening',
  planned: 'Your evening',
}

// Read beat timing (1x): rows open up, then one line is read every READ_STEP seconds.
const READ_START = D.base + 0.2
const READ_STEP = 0.3

const sky = skyAt(now.hour)

export default function BrainDumpV1() {
  const prefersReduced = useReducedMotion()
  const [dir, setDir] = useState<Direction>('AC')
  const [mode, setMode] = useState<Mode>(prefersReduced ? 'reduced' : 'animated')
  const [speed, setSpeed] = useState(1)
  const [step, setStep] = useState<Step>('write')
  const [typed, setTyped] = useState(prefilled)
  const [draft, setDraft] = useState('')
  const [run, setRun] = useState<Run>({ dir: 'AC', from: 'dump', to: 'dump', speed: 1, instant: true, n: 0 })
  const [sheet, setSheet] = useState(false)
  const timers = useRef<number[]>([])

  const instant = mode !== 'animated'
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }
  const clearTimers = () => { timers.current.forEach(window.clearTimeout); timers.current = [] }

  /** Move the phone to a step. animate=false jumps there (used by the step list). */
  const goTo = (to: Step, animate: boolean) => {
    clearTimers()
    setSheet(false)
    const toPhase = phaseOf[to]
    // Jumping to an animated step (Read, Place) replays its animation from the step before.
    const replayFrom: Phase | undefined =
      to === 'read' ? 'dump' : to === 'place' ? (stepsFor(dir).includes('read') ? 'explain' : 'dump') : undefined
    setStep(to)
    if (!animate && replayFrom) {
      // Snap everything to the step before, then play this step from there on the next frame.
      animate = true
      setRun((r) => ({ dir, from: replayFrom, to: replayFrom, speed, instant: true, n: r.n + 1 }))
      later(40, () => setRun((r) => ({ dir, from: replayFrom, to: toPhase, speed, instant, n: r.n + 1 })))
    } else {
      setRun((r) => ({ dir, from: animate ? r.to : toPhase, to: toPhase, speed, instant: instant || !animate, n: r.n + 1 }))
    }
    const k = 1000 / speed
    if (to === 'write') {
      setTyped(prefilled)
      setDraft('')
      if (animate) typeRest(k)
    } else {
      setTyped(notes.length)
      setDraft('')
    }
    // Animated beats hand over to the next step by themselves; the user-driven ones wait.
    if (to === 'read') later(animate && !instant ? explainDone * k : 0, () => setStep('review'))
    if (to === 'place') {
      const total = dir === 'AC' || dir === 'A' ? seqA.land(5) + D.fast : 1.2
      later(animate && !instant ? total * k : 0, () => setStep('planned'))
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
  }

  const restart = () => goTo('write', true)
  useEffect(() => { restart() }, [dir, mode]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => clearTimers, [])

  const onPlan = () => goTo(stepsFor(dir).includes('read') ? 'read' : 'place', true)
  const onConfirm = () => goTo('place', true)
  const flow = stepsFor(dir)
  const spec = steps.find((s) => s.id === step)!

  const stage = (
    <Stage run={run} step={step} typed={typed} draft={draft} onPlan={onPlan} onConfirm={onConfirm}
      onUndo={() => goTo('review', false)} onRecipe={() => setSheet(true)} />
  )

  return (
    <div className="bdv1-page">
      <section className="bdv1-intro">
        {/* Archived snapshot: kept unchanged to show the process. */}
        <p className="experiment-number">Experiment 01 · Version 1, 18 Dec 2026 (archived)</p>
        <p className="bdv1-archive">This is the version before the review. <Link to="/experiments/brain-dump">See the current version</Link> or read the review in docs/reviews.</p>
        <h1>Brain dump to planned evening</h1>
        <p className="lede">
          You write a messy note. Ordex reads it, shows its reasoning and waits for you. Only when you agree does
          anything move: the note tucks away and each item travels to its time, so you can see where every line went.
        </p>

        <ol className="bdv1-steps" aria-label="Flow">
          {steps.map((s, i) => {
            const inFlow = flow.includes(s.id)
            const current = s.id === step
            const done = flow.indexOf(step) > flow.indexOf(s.id) && inFlow
            return (
              <li key={s.id}>
                <button type="button" className="bdv1-step" aria-current={current ? 'step' : undefined}
                  data-done={done || undefined} disabled={!inFlow} onClick={() => goTo(s.id, false)}>
                  <span className="bdv1-step-n n">{i + 1}</span>
                  <span>
                    <b>{s.name}</b>
                    {/* The current step opens to say what happens and why it moves. */}
                    <AnimatePresence initial={false}>
                      {current && (
                        <motion.span className="bdv1-step-more" key="more"
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: D.fast, ease: E.standard }}>
                          <small>{s.what}</small>
                          <small className="bdv1-step-fn">{s.fn}</small>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="bdv1-controls">
          <Seg label="Mode" value={mode} onChange={setMode}
            options={[['animated', 'Animated'], ['static', 'Static'], ['reduced', 'Reduced']]} />
          <Seg label="Speed" value={speed} onChange={setSpeed} numeric
            options={[[1, '1x'], [0.5, '0.5x'], [0.25, '0.25x']]} />
          <button type="button" className="bdv1-btn bdv1-outline" onClick={restart}>Start over</button>
        </div>
        <p className="bdv1-hint">Steps 1 and 3 wait for you on the phone. Click a step above to jump to it.</p>

        <div className="bdv1-compare">
          <Seg label="Direction" value={dir} onChange={setDir} options={compare.map((c) => [c.id, c.label])} />
          <p>{compare.find((c) => c.id === dir)!.note} Step {flow.indexOf(step) + 1}: {spec.name}.</p>
        </div>
      </section>

      <div className="bdv1-phone">
        <div className="bdv1-screen" style={{ ['--sky-1' as string]: sky.top, ['--sky-2' as string]: sky.middle, ['--sky-3' as string]: sky.horizon, ['--sky-sun' as string]: sky.sun }}>
          <div className="bdv1-sky">
            <Sun hour={now.hour} />
            <div className="bdv1-sky-text">
              <span className="bdv1-sub">{now.day}, late afternoon</span>
              <AnimatePresence initial={false} mode="popLayout">
                {/* Title crossfade: names the step the screen is in. */}
                <motion.b key={titles[step]} className="bdv1-title"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: D.fast, ease: E.standard }}>
                  {titles[step]}
                </motion.b>
              </AnimatePresence>
            </div>
            <div className="bdv1-horizon" />
          </div>

          {mode === 'reduced' ? (
            // Reduced motion: no travel. The screen crossfades between phases (opacity only, 180ms).
            <AnimatePresence initial={false}>
              <motion.div key={run.to + run.n} className="bdv1-layer"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: 'linear' }}>
                {stage}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="bdv1-layer">{stage}</div>
          )}
          <Dock shown={step === 'place' || step === 'planned'} instant={mode !== 'animated'} speed={speed} />
          <RecipeSheet open={sheet} reduced={mode !== 'animated'} onClose={() => setSheet(false)} />
        </div>
      </div>
    </div>
  )
}

function Stage({ run, step, typed, draft, onPlan, onConfirm, onUndo, onRecipe }: {
  run: Run; step: Step; typed: number; draft: string; onPlan: () => void; onConfirm: () => void
  onUndo: () => void; onRecipe: () => void
}) {
  const { dir, from, to, speed, instant } = run
  const tracks = useMemo(
    () => pieces.map((p) => track(p, dir, from, to, speed, instant)),
    [run], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const t = (sec: number) => (instant ? 0 : sec / speed)
  const plan = to === 'plan'
  const seq = dir === 'A' || dir === 'AC'
  const lineDelay = seq ? seqA.lift(0) : dir === 'B' ? 0.05 : 0.3
  const lineDur = seq ? seqA.land(3) - seqA.lift(0) : D.base
  const horizonDelay = seq ? seqA.lift(4) : dir === 'B' ? 0.2 : 0.45
  const summaryDelay = seq ? seqA.land(5) + D.fast : 1.4
  const writing = step === 'write'
  const reviewing = step === 'review'
  const reading = !instant && from === 'dump' && to === 'explain'

  return (
    <>
      {/* Ruled lines: the note reads as a page in a notebook with room to keep writing. Only while writing. */}
      <motion.div className="bdv1-rules" initial={false} aria-hidden="true"
        animate={{ opacity: writing ? 1 : 0 }} transition={{ duration: t(D.fast) }}>
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ top: L.dumpY(i) + 28 }} />)}
      </motion.div>

      <motion.p className="bdv1-label bdv1-label-note" initial={false}
        animate={plan && seq
          ? { y: [L.labelY, L.noteY(0) - 22, L.noteY(0) - 22], opacity: [1, 1, 0] }
          : { y: L.labelY, opacity: plan ? 0 : 1 }}
        transition={plan && seq
          ? { duration: t(seqA.land(5)), times: [0, D.base / seqA.land(5), 1], ease: [E.standard, 'linear'] }
          : { duration: t(D.fast), ease: E.exit }}>
        <span>Your note</span>
        <span className="bdv1-count"><span className="n">{typed}</span> things</span>
      </motion.p>
      {/* Now marker: where you are in the evening and how long until the next thing (time blindness). */}
      <motion.div className="bdv1-now" initial={false} style={{ y: L.labelY - 4 }}
        animate={{ opacity: plan ? 1 : 0 }}
        transition={{ duration: t(D.fast), delay: plan ? t(lineDelay) : 0, ease: E.enter }}>
        <span className="bdv1-time n">{now.label}</span>
        <i />
        <span><b>Now</b> · next in <span className="n">15</span> min</span>
      </motion.div>

      {/* Reading highlight: steps down the note line by line while reasons appear (orientation:
          you can see what Ordex is looking at). Only during the animated read beat. */}
      {reading && <ReadCursor key={run.n} speed={speed} />}

      {/* Timeline grows as rows land: the evening is built in time order (orientation). */}
      <motion.div className="bdv1-line" initial={false}
        animate={{ scaleY: plan ? 1 : 0 }}
        transition={{ duration: plan ? t(lineDur) : 0, delay: plan ? t(lineDelay) : 0, ease: E.standard }} />

      {/* Horizon: tonight above, later below. Later items sink past it (orientation). */}
      <motion.div className="bdv1-divider" initial={false} style={{ y: L.horizonY }}
        animate={{ opacity: plan ? 1 : 0 }}
        transition={{ duration: t(D.fast), delay: plan ? t(horizonDelay) : 0 }}>
        <span>Later</span>
      </motion.div>

      {pieces.map((p, i) => {
        const shown = p.src < typed
        return (
          // New note drops in from the field (feedback: your note was added). Opacity only when reduced.
          <motion.div key={p.id} className="bdv1-enter" initial={false}
            animate={{ opacity: shown ? 1 : 0, y: shown || instant ? 0 : 24 }}
            transition={{ duration: shown && !instant ? D.fast / speed : 0, ease: E.enter }}>
            <PieceRow p={p} track={tracks[i]} jotted={writing && !p.splitFrom ? jottedAt[p.src] : ''} onOpen={p.recipe && step === 'planned' ? onRecipe : undefined} />
          </motion.div>
        )
      })}

      {/* Receipt: every note is accounted for. Feedback that nothing was lost. */}
      <motion.div className="bdv1-summary" initial={false}
        animate={{ opacity: plan ? 1 : 0 }}
        transition={{ duration: t(D.fast), delay: plan ? t(summaryDelay) : 0 }}
        style={{ pointerEvents: plan ? 'auto' : 'none' }}>
        <span><span className="n">{notes.length}</span> notes in: <span className="n">5</span> tonight, <span className="n">2</span> later</span>
        <button type="button" className="bdv1-btn bdv1-link bdv1-small" onClick={onUndo} tabIndex={plan ? 0 : -1}>Undo</button>
      </motion.div>

      {/* Step 1 input. Leaves quickly once you hand the note over (exit easing, fast). */}
      <motion.div className="bdv1-input" initial={false}
        animate={{ opacity: writing ? 1 : 0, y: writing ? 0 : 8 }}
        transition={{ duration: t(D.fast), ease: E.exit }}
        style={{ pointerEvents: writing ? 'auto' : 'none' }}>
        <div className="bdv1-field" data-typing={draft ? true : undefined}>
          <span className={draft ? 'bdv1-draft' : undefined}>{draft || 'Anything on your mind?'}</span>
          {/* "+" presses when a note is added (feedback). */}
          <motion.i key={typed} initial={{ scale: typed > prefilled && !instant ? 0.86 : 1 }} animate={{ scale: 1 }}
            transition={{ duration: D.instant / speed, ease: E.exit }}>+</motion.i>
        </div>
        <button type="button" className="bdv1-btn bdv1-primary" onClick={onPlan} tabIndex={writing ? 0 : -1}>
          Plan my evening
        </button>
      </motion.div>

      {/* Step 3: the plan waits for you. The button names what will happen. */}
      <motion.div className="bdv1-input bdv1-confirm" initial={false}
        animate={{ opacity: reviewing ? 1 : 0, y: reviewing ? 0 : 8 }}
        transition={{ duration: t(D.fast), ease: reviewing ? E.enter : E.exit }}
        style={{ pointerEvents: reviewing ? 'auto' : 'none' }}>
        <button type="button" className="bdv1-btn bdv1-primary" onClick={onConfirm} tabIndex={reviewing ? 0 : -1}>
          Add to my evening
        </button>
        <button type="button" className="bdv1-btn bdv1-link" tabIndex={reviewing ? 0 : -1}>Change</button>
      </motion.div>
    </>
  )
}

function ReadCursor({ speed }: { speed: number }) {
  // Keyframes: fade in on line 1, hop to each next line just before its reason appears, fade out after the last.
  const ys: number[] = []
  const ops: number[] = []
  const at: number[] = []
  const Y = (i: number) => L.explainY(i) - 8
  const hop = 0.14
  ys.push(Y(0)); ops.push(0); at.push(READ_START - hop)
  ys.push(Y(0)); ops.push(1); at.push(READ_START)
  for (let i = 1; i < notes.length; i++) {
    ys.push(Y(i - 1)); ops.push(1); at.push(READ_START + i * READ_STEP - hop)
    ys.push(Y(i)); ops.push(1); at.push(READ_START + i * READ_STEP)
  }
  const end = READ_START + notes.length * READ_STEP
  ys.push(Y(notes.length - 1)); ops.push(0); at.push(end)
  // Hold invisible until the rows have opened up.
  ys.unshift(Y(0)); ops.unshift(0); at.unshift(0)
  return (
    <motion.div className="bdv1-cursor" initial={{ y: ys[0], opacity: 0 }}
      animate={{ y: ys, opacity: ops }}
      transition={{ duration: end / speed, times: at.map((x) => x / end), ease: 'easeInOut' }} />
  )
}

function PieceRow({ p, track: tr, jotted, onOpen }: {
  p: Piece; track: ReturnType<typeof track>; jotted: string; onOpen?: () => void
}) {
  const f = tr.frames
  const pick = <K extends keyof (typeof f)[number]>(k: K) => (f.length === 1 ? f[0][k] : f.map((s) => s[k]))
  const tn = tr.transition
  return (
    // One row: position, size and colour carry where the note goes (orientation + transition).
    <motion.div className="bdv1-row" initial={false} transition={tn}
      animate={{ y: pick('y'), scale: pick('scale'), opacity: pick('opacity'), color: pick('color') } as never}
      role={onOpen ? 'button' : undefined} tabIndex={onOpen ? 0 : undefined} data-open={onOpen ? true : undefined}
      aria-label={onOpen ? `${p.title}, open recipe` : undefined}
      onClick={onOpen} onKeyDown={onOpen ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen() } } : undefined}>
      <motion.span className="bdv1-time n" initial={false} transition={tn} animate={{ opacity: pick('timeO') } as never}>
        {p.time}
      </motion.span>
      <motion.div className="bdv1-text" initial={false} transition={tn} animate={{ x: pick('textX') } as never}>
        {/* Bullet: a jotted line in a notebook. Fades as the line is rewritten into a planned task. */}
        <motion.i className="bdv1-bullet" initial={false} transition={tn} animate={{ opacity: pick('rawO') } as never} />
        <div className="bdv1-l1">
          <motion.span className="bdv1-raw" initial={false} transition={tn} animate={{ opacity: pick('rawO') } as never}>{p.raw}</motion.span>
          <motion.span className="bdv1-ttl" initial={false} transition={tn} animate={{ opacity: pick('titleO') } as never}>{p.title}</motion.span>
        </div>
        <div className="bdv1-l2">
          <motion.span initial={false} transition={tn} animate={{ opacity: pick('reasonO') } as never}>{p.reason}</motion.span>
          <motion.span initial={false} transition={tn} animate={{ opacity: pick('metaO') } as never}>
            <Meta text={p.meta} />
          </motion.span>
        </div>
      </motion.div>
      {/* When an earlier note was jotted down; only shown on the note page. */}
      <motion.span className="bdv1-jot n" initial={false} animate={{ opacity: jotted ? 1 : 0 }}
        transition={{ duration: D.fast }}>{jottedAt[p.src]}</motion.span>
      {p.recipe && (
        <motion.svg className="bdv1-chev" viewBox="0 0 16 16" aria-hidden="true" initial={false} transition={tn}
          animate={{ opacity: pick('metaO') } as never}>
          <path d="M6 3.5 10.5 8 6 12.5" />
        </motion.svg>
      )}
      {p.ann && (
        <motion.span className={p.annIsTag ? 'bdv1-ann bdv1-tag' : 'bdv1-ann n'} initial={false} transition={tn}
          animate={{ opacity: pick('annO') } as never}>
          {p.ann}
        </motion.span>
      )}
    </motion.div>
  )
}

/** Numbers inside the meta line go in Young Serif (type rule). */
function Meta({ text }: { text: string }) {
  return <>{text.split(/(\d[\d:]*)/).map((s, i) => (/^\d/.test(s) ? <span key={i} className="n">{s}</span> : s))}</>
}

function Seg<T extends string | number>({ label, value, onChange, options, numeric }: {
  label: string; value: T; onChange: (v: T) => void; options: [T, string][]; numeric?: boolean
}) {
  return (
    <div className="bdv1-seg" role="group" aria-label={label}>
      <span className="bdv1-seg-label">{label}</span>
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
function Sun({ hour }: { hour: number }) {
  const W = 342
  const H = 116
  const p = Math.min(Math.max((hour - 7) / (17.6 - 7), 0), 1) // 07:00 rise, about 17:35 set (December)
  const x = W * (0.16 + 0.66 * p)
  const y = H + 6 - Math.sin(p * Math.PI) * (H - 30)
  return (
    <svg className="bdv1-sun" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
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

/** App navigation, so the experiment sits inside Ordex. Stroke icons in the same hand as the ink. */
const navItems: [string, string, string][] = [
  ['Plan', 'plan', 'M3 17.5h18M6.5 17.3c.4-3 2.6-5.4 5.5-5.4s5.1 2.4 5.5 5.4M12 7.6V5M6.4 9.6 4.8 8M17.6 9.6l1.7-1.6'],
  ['Food', 'food', 'M3.5 11.6c2.8.5 14.2.5 17 0-.4 4.7-3.8 7.9-8.5 7.9s-8.1-3.2-8.5-7.9ZM10 8.6c-.9-1.3.9-2-.1-3.8M14 8.6c-.9-1.3.9-2-.1-3.8'],
  ['Move', 'move', 'M9 7.2a3 3 0 1 1 6 0M7.6 9.4h8.8l1.2 8.3c.2 1.4-.8 2.5-2.2 2.5H8.6c-1.4 0-2.4-1.1-2.2-2.5Z'],
  ['Progress', 'prog', 'M3.5 18.5c3.2-.4 4.4-5 7-5.2 2.4-.2 2.9 2.6 5 2.1 2.2-.5 2.8-6.3 5-8.6M17.4 6.6l3.2.2-.3 3.1'],
  ['Health', 'health', 'M3 12.4h4.2l1.6-3.6 3 7.6 2.2-5.4 1.4 1.4H21'],
]
function Dock({ shown, instant, speed }: { shown: boolean; instant: boolean; speed: number }) {
  // Hidden while you plan (focus: nothing else competes). Rises back in when you land on your evening,
  // which says "you're back in the app" (orientation). Reduced: fades only.
  return (
    <motion.nav className="bdv1-dock" aria-label="Ordex" aria-hidden={!shown} data-hidden={!shown || undefined}
      initial={false}
      animate={{ y: shown || instant ? 0 : 68, opacity: shown ? 1 : 0 }}
      transition={{ duration: instant ? 0.18 : (shown ? D.base : D.fast) / speed, ease: shown ? E.enter : E.exit, delay: shown && !instant ? 0.2 / speed : 0 }}>
      {navItems.map(([label, id, d]) => (
        <a key={id} href="#" tabIndex={shown ? 0 : -1} onClick={(e) => e.preventDefault()} aria-current={id === 'plan' ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
          {label}
        </a>
      ))}
    </motion.nav>
  )
}

/** Recipe for tonight's dinner. Rises from the bottom over the plan, so the plan stays in view behind it
 * (orientation: you went one layer deeper, not somewhere else). One nutrition goal only, to keep focus. */
function RecipeSheet({ open, reduced, onClose }: { open: boolean; reduced: boolean; onClose: () => void }) {
  const pr = recipe.protein
  const after = pr.before + pr.meal
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" className="bdv1-scrim" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: D.fast }} />
          <motion.section key="sheet" className="bdv1-sheet" role="dialog" aria-label={recipe.title}
            initial={reduced ? { opacity: 0 } : { y: '100%' }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '100%', transition: { duration: D.fast, ease: E.exit } }}
            transition={reduced ? { duration: 0.18 } : { duration: D.base, ease: E.enter }}>
            <div className="bdv1-sheet-hd" />
            <button type="button" className="bdv1-close" aria-label="Close recipe" onClick={onClose}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
            <span className="bdv1-sub"><span className="n">{recipe.time}</span> · <span className="n">{recipe.minutes}</span> min</span>
            <h3>{recipe.title}</h3>

            <div className="bdv1-protein">
              <p><span className="n">{pr.meal}</span> g protein</p>
              <div className="bdv1-bar" aria-hidden="true">
                <i style={{ width: `${(pr.before / pr.goal) * 100}%` }} />
                <i style={{ width: `${(pr.meal / pr.goal) * 100}%` }} />
              </div>
              <small>Takes you to <span className="n">{after}</span> of <span className="n">{pr.goal}</span> g today</small>
            </div>

            <p className="bdv1-need"><span>You need</span>{recipe.need}</p>
            <ol className="bdv1-steps-r">
              {recipe.steps.map((st, i) => <li key={i}><span className="n">{i + 1}</span>{st}</li>)}
            </ol>
            <button type="button" className="bdv1-btn bdv1-primary bdv1-wide">Start cooking</button>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  )
}
