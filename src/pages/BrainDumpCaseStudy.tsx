// Portfolio page for experiment 1: the same phone prototype as the lab page, framed for a hiring manager.
// What the page answers, in order: the problem, what I did and my role, how I decided, how I got here.
// Copy rule: plain words, short sentences, one idea per sentence.
// Lab tooling (direction picker on top, speed, three modes) stays on /experiments/brain-dump.
import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { duration as D, ease as E } from '../tokens'
import type { Direction } from '../experiments/brain-dump/choreography'
import { BrainDumpPhone, Seg, spec, useBrainDump, type Mode, type Step } from '../experiments/brain-dump/BrainDumpPhone'
import './case-study.css'

/** Numbers in Young Serif (type rule), also decimals like 2.5. */
function T({ children }: { children: string }) {
  return <>{children.split(/(\d[\d:.]*\d|\d)/).map((s, i) => (/^\d/.test(s) ? <span key={i} className="n">{s}</span> : s))}</>
}

const steps: { id: Step; name: string; what: string; fn: string }[] = [
  { id: 'write', name: 'Write', what: 'You type everything on your mind into one note, in any order.', fn: 'Feedback: each line drops in, so you know it is saved' },
  { id: 'read', name: 'Read', what: 'Ordex gives each line a time or a day. Only unexpected choices get a short reason.', fn: 'Orientation: you see what it is looking at' },
  { id: 'review', name: 'Review', what: 'Nothing moves yet. You can change anything first.', fn: 'Control: the plan waits for you' },
  { id: 'place', name: 'Place', what: 'Each line moves to its time. Two notes about Sam become one email. "Groceries + cook dinner" splits in two.', fn: 'Orientation: you can follow every line' },
  { id: 'planned', name: 'Planned', what: 'Your evening is ready. A message confirms every note made it, with undo.', fn: 'Feedback: nothing got lost' },
]

const decisions: [string, string][] = [
  ['Explain first, then move', 'You can\'t read and watch at the same time. So Ordex explains, you confirm, and then things move. I also tried reordering the list in place: faster, but harder to follow.'],
  ['Fewer reasons', 'Version 1 explained all 7 lines. Now only the 4 surprising ones get a reason. That is half the reading.'],
  ['Fast, and you can skip it', 'Placing went from 4 to 2.5 seconds, and a tap skips it. Motion should never make you wait.'],
  ['The sky shows the time', 'The header follows the real time of day, so the sun sets as your evening goes on. You feel time passing without reading a number.'],
]

const process: { title: string; text: string }[] = [
  { title: 'Tried three directions', text: 'Watch it move (A), reorder in place (B), or explain first (C). I combined A and C. Try them:' },
  { title: 'Built a real screen', text: 'Version 1 put the flow inside a real Ordex screen, so the motion has context.' },
  { title: 'Reviewed my own work', text: 'I played it slowed down and checked it against motion principles and ADHD needs. I found 5 problems, like too slow, too much text and buttons that did nothing.' },
  { title: 'Fixed and polished', text: 'Version 2 fixes all 5. Then I polished the details: the sky, icons, spacing and type.' },
]

const directions: { id: Direction; label: string; note: string }[] = [
  { id: 'AC', label: 'A+C', note: 'Chosen: explain first, then one by one.' },
  { id: 'A', label: 'A', note: 'One by one, no reasons.' },
  { id: 'B', label: 'B', note: 'The list reorders in place, no reasons.' },
  { id: 'C', label: 'C', note: 'Explain first, then reorder in place.' },
]

export default function BrainDumpCaseStudy() {
  const prefersReduced = useReducedMotion()
  const [dir, setDir] = useState<Direction>('AC')
  const [mode, setMode] = useState<Mode>(prefersReduced ? 'reduced' : 'animated')
  const [showSpec, setShowSpec] = useState(false)
  // Spec doubles as "look closely": half speed, so the choreography can be followed while reading the values.
  const bd = useBrainDump({ dir, mode, speed: showSpec ? 0.5 : 1 })
  const { flow, step, goTo, restart } = bd

  return (
    <div className="bd-page cs-page">
      <article className="bd-intro">
        <p className="experiment-number">Motion study <span className="n">01</span> · Ordex</p>
        <h1>Making an AI's plan traceable</h1>
        <p className="cs-sub">Brain dump to planned evening</p>
        <p className="cs-role">My role: concept, interaction and motion design · Built in React and Motion · The AI is faked</p>
        <p className="lede">
          An AI turns your messy list into a plan. Usually the list just disappears, so you can't tell what
          happened to it. Here you watch every line move to its place.
        </p>

        <ol className="bd-steps" aria-label="The flow, step by step">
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
                    {/* The current step opens to say what happens and why it moves (orientation for the reader). */}
                    <AnimatePresence initial={false}>
                      {current && (
                        <motion.span className="bd-step-more" key="more"
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0, transition: { duration: D.fast, ease: E.exit } }}
                          transition={{ duration: D.fast, ease: E.enter }}>
                          <small><T>{s.what}</T></small>
                          <small className="bd-step-fn">{s.fn}</small>
                          {showSpec && (
                            <span className="bd-spec-table">
                              {spec[s.id].map(([what, dur, ease]) => (
                                <span key={what}><span><T>{what}</T></span><span><T>{dur}</T></span><span>{ease}</span></span>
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
          <button type="button" className="bd-btn bd-outline" onClick={restart}>Replay</button>
          <button type="button" className="bd-btn bd-outline" aria-pressed={showSpec} onClick={() => setShowSpec((v) => !v)}>
            Spec
          </button>
          <button type="button" className="bd-btn bd-outline" aria-pressed={mode === 'static'}
            onClick={() => setMode((m) => (m === 'static' ? 'animated' : 'static'))}>
            Without motion
          </button>
        </div>
        <p className="bd-hint">
          {showSpec ? 'Shows what moves, how long and which curve. Plays at half speed.'
            : mode === 'static' ? 'Without motion the plan just appears. Can you tell where each note went?'
              : 'Click through the phone, or pick a step.'}
        </p>

        <section className="cs-section">
          <h2>The problem</h2>
          <p>
            Ordex is a planner designed with ADHD in mind. People with ADHD often "brain dump": write everything
            down first, sort it later. An AI can do the sorting. But when your list suddenly turns into a plan, you
            don't know what happened. Did it drop something? Why is the gym on Friday? So you check it all again.
          </p>
        </section>

        <section className="cs-section">
          <h2>Why motion</h2>
          <p>
            Movement shows what happened without extra text. When each line moves to its time, you see what was
            merged, split or moved to later. I only animate something if it makes the screen easier to understand.
          </p>
          <p className="cs-try">
            Turn on <button type="button" className="cs-link" onClick={() => setMode('static')}>Without motion</button> to
            compare.
          </p>
        </section>

        <section className="cs-section">
          <h2>Key decisions</h2>
          <dl className="cs-decisions">
            {decisions.map(([d, why]) => (
              <div key={d}><dt>{d}</dt><dd><T>{why}</T></dd></div>
            ))}
          </dl>
        </section>

        <section className="cs-section">
          <h2>Made for ADHD, calm for everyone</h2>
          <ul className="cs-list">
            <li>No menus while you plan, so nothing pulls your attention away.</li>
            <li>Nothing moves until you say so, and you can skip any animation.</li>
            <li>Free time shows as an empty slot, so you see it at a glance, without reading. It is easy to lose track of time.</li>
            <li>
              With reduced motion on, nothing moves, screens just fade. Rows say in words what changed
              ("From <span className="n">2</span> notes").{' '}
              <button type="button" className="cs-link" onClick={() => setMode((m) => (m === 'reduced' ? 'animated' : 'reduced'))}>
                {mode === 'reduced' ? 'Back to full motion' : 'Try it'}
              </button>
            </li>
          </ul>
        </section>

        <section className="cs-section">
          <h2>How I got here</h2>
          <ol className="cs-process">
            {process.map((p, i) => (
              <li key={p.title}>
                <span className="cs-process-n n">{i + 1}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p><T>{p.text}</T></p>
                  {i === 0 && (
                    <div className="cs-dirs">
                      <Seg label="Direction" value={dir} onChange={setDir} options={directions.map((d) => [d.id, d.label])} />
                      <small>{directions.find((d) => d.id === dir)!.note}</small>
                    </div>
                  )}
                  {i === 1 && <p className="cs-try"><Link to="/experiments/brain-dump/v1">Open version 1</Link></p>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="cs-section">
          <h2>What I'd test next</h2>
          <p>The AI is faked and I haven't tested this with users yet. I'd want to know:</p>
          <ul className="cs-list">
            <li>Do people still double-check the plan?</li>
            <li>How quickly do they confirm, and do they change things?</li>
            <li><T>Does the motion still help on day 10, or should it get shorter?</T></li>
          </ul>
        </section>

        <p className="cs-foot">
          Built with React, Motion and SVG · Young Serif and Atkinson Hyperlegible Next · Phosphor icons ·{' '}
          <Link to="/experiments/brain-dump">Lab version with all controls</Link>
        </p>
      </article>

      <BrainDumpPhone bd={bd} />
    </div>
  )
}
