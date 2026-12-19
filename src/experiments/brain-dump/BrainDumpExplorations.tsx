// Experiment 1 (v2), lab page: brain dump to planned evening, with every control for demos and recordings.
// v2 follows docs/reviews/2026-12-19-brain-dump-v1-review.md. v1 is archived at /experiments/brain-dump/v1.
// The portfolio version of this page is /work/brain-dump (src/pages/BrainDumpCaseStudy.tsx).
import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { duration as D, ease as E } from '../../tokens'
import type { Direction } from './choreography'
import { BrainDumpPhone, Seg, spec, useBrainDump, type Mode, type Step } from './BrainDumpPhone'

const steps: { id: Step; name: string; what: string; fn: string }[] = [
  { id: 'write', name: 'Write', what: 'You empty your head into one note, in whatever order things come up. Three notes are from earlier today; four more get typed now. After that you can add one of your own.', fn: 'Feedback: each note drops in from the field' },
  { id: 'read', name: 'Read', what: 'Ordex goes through the note line by line and gives each a time or a day. Only the surprising decisions get a reason. Tap to skip.', fn: 'Orientation: you see what it is looking at' },
  { id: 'review', name: 'Review', what: 'Nothing has moved yet. Check the decisions, change any of them (tonight, later or skip), then add it to your evening.', fn: 'Agency: the plan waits for you' },
  { id: 'place', name: 'Place', what: 'The note tucks away. Items lift out and travel to their time, a few in the air at once. The second Sam note joins the email; cooking peels off groceries. Tap to skip.', fn: 'Orientation + transition' },
  { id: 'planned', name: 'Planned', what: 'Last item lands, then "now", then the app comes back. A toast accounts for every note, with undo. Tap Cook dinner for the recipe.', fn: 'Feedback: nothing was lost' },
]

const compare: { id: Direction; label: string; note: string }[] = [
  { id: 'AC', label: 'A+C', note: 'Chosen: reasons first, then one by one.' },
  { id: 'A', label: 'A', note: 'One by one, no reasons.' },
  { id: 'B', label: 'B', note: 'The list reorders in place, no reasons.' },
  { id: 'C', label: 'C', note: 'Reasons first, then reorders in place.' },
]

export default function BrainDumpExplorations() {
  const prefersReduced = useReducedMotion()
  const [dir, setDir] = useState<Direction>('AC')
  const [mode, setMode] = useState<Mode>(prefersReduced ? 'reduced' : 'animated')
  const [speed, setSpeed] = useState(1)
  const [showSpec, setShowSpec] = useState(false)
  const bd = useBrainDump({ dir, mode, speed })
  const { flow, step, goTo, restart } = bd

  return (
    <div className="bd-page">
      <section className="bd-intro">
        <p className="experiment-number">Experiment 01 · Version 2</p>
        <h1>Brain dump to planned evening</h1>
        <p className="lede">
          You write a messy note. Ordex reads it, shows only the decisions worth questioning and waits for you.
          When you agree, the note tucks away and each item travels to its time, so you can see where every line went.
        </p>

        <ol className="bd-steps" aria-label="Flow">
          {steps.map((s, i) => {
            const inFlow = flow.includes(s.id)
            const current = s.id === step
            const done = flow.indexOf(step) > flow.indexOf(s.id) && inFlow
            return (
              <li key={s.id}>
                <button type="button" className="bd-step" aria-current={current ? 'step' : undefined}
                  data-done={done || undefined} disabled={!inFlow} onClick={() => goTo(s.id, false)}>
                  <span className="bd-step-n n">{i + 1}</span>
                  <span>
                    <b>{s.name}</b>
                    {/* The current step opens to say what happens and why it moves. */}
                    <AnimatePresence initial={false}>
                      {current && (
                        <motion.span className="bd-step-more" key="more"
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0, transition: { duration: D.fast, ease: E.exit } }}
                          transition={{ duration: D.fast, ease: E.enter }}>
                          <small>{s.what}</small>
                          <small className="bd-step-fn">{s.fn}</small>
                          {showSpec && (
                            <span className="bd-spec-table">
                              {spec[s.id].map(([what, dur, ease]) => (
                                <span key={what}><span>{what}</span><span>{dur}</span><span>{ease}</span></span>
                              ))}
                            </span>
                          )}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="bd-controls">
          <Seg label="Mode" value={mode} onChange={setMode}
            options={[['animated', 'Animated'], ['static', 'Static'], ['reduced', 'Reduced']]} />
          <Seg label="Speed" value={speed} onChange={setSpeed} numeric
            options={[[1, '1x'], [0.5, '0.5x'], [0.25, '0.25x']]} />
          <button type="button" className="bd-btn bd-outline" aria-pressed={showSpec} onClick={() => setShowSpec((v) => !v)}>
            Spec
          </button>
          <button type="button" className="bd-btn bd-outline" onClick={restart}>Start over</button>
        </div>
        <p className="bd-hint">Write and Review wait for you on the phone. Click a step to jump to it.</p>

        <details className="bd-details">
          <summary>Case study</summary>
          <dl>
            <dt>Problem</dt>
            <dd>Users dump a messy list and an AI turns it into a schedule. Without motion the list disappears and a schedule appears: nobody can see what happened to their input, so they don't trust it and re-check everything.</dd>
            <dt>Why motion</dt>
            <dd>Each line visibly travels from your note to its time. Merges, splits and things moved to later are shown, not hidden. The motion is the explanation.</dd>
            <dt>For this audience</dt>
            <dd>ADHD-friendly: focus mode while planning (no navigation), only the surprising decisions get a reason, every beat can be skipped with a tap, and nothing moves until you say so.</dd>
            <dt>Reduced motion</dt>
            <dd>No travel. Screens crossfade in 180ms, and merged or split rows say so in words ("From 2 notes").</dd>
          </dl>
        </details>

        <details className="bd-details">
          <summary>Process</summary>
          <ul className="bd-process">
            <li><span className="n">18</span> Dec · three directions (A, B, C) explored, A+C chosen. Try them below.</li>
            <li><span className="n">18</span> Dec · <Link to="/experiments/brain-dump/v1">Version 1</Link>: full flow, app shell, notebook details.</li>
            <li><span className="n">19</span> Dec · Critical review (docs/reviews), then this version 2.</li>
          </ul>
          <div className="bd-compare">
            <Seg label="Direction" value={dir} onChange={setDir} options={compare.map((c) => [c.id, c.label])} />
            <p>{compare.find((c) => c.id === dir)!.note}</p>
          </div>
        </details>
      </section>

      <BrainDumpPhone bd={bd} />
    </div>
  )
}
