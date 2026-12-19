// Portfolio page for motion study 02: disabling a group of devices (client work, anonymised: no client or product names).
// Same structure as the experiment 1 case study, kept short: what a recruiter scans for is the problem, my role,
// the decisions with their reasons, how I researched, and what I'd test next.
// Copy rule: plain words, short sentences, one idea per sentence.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { duration as D, ease as E } from '../tokens'
import { DisableGroupPhone, spec, useDisableGroup, type Mode, type Step } from '../experiments/disable-group/DisableGroupPhone'
import '../tokens/field.css'
import '../experiments/brain-dump/brain-dump.css' // shared case-study layout: step list, buttons, spec table
import './case-study.css'

/** Numbers get the number style. */
function T({ children }: { children: string }) {
  return <>{children.split(/(\d[\d:.]*\d|\d)/).map((s, i) => (/^\d/.test(s) ? <span key={i} className="n">{s}</span> : s))}</>
}

const steps: { id: Step; name: string; what: string; fn: string }[] = [
  { id: 'choose', name: 'Choose', what: 'Pick a group. A small zone strip shows which zones it covers.', fn: 'Orientation: you see what you are about to touch' },
  { id: 'confirm', name: 'Confirm', what: 'The tray grows to show what will happen and when it comes back on. The button turns into a hold.', fn: 'Feedback: the fill shows your hold, letting go early undoes it' },
  { id: 'disabled', name: 'Disabled', what: 'Each device mark flattens and turns amber, like sound going down. A banner stays until it is back on.', fn: 'Feedback + orientation: you see what went quiet, and it stays visible' },
  { id: 'enable', name: 'Turn back on', what: 'One tap, no hold. That is the safe direction.', fn: 'Transition: the same marks rise back' },
]

const decisions: [string, string][] = [
  ['Friction that matches the risk', 'Disabling needs a 1.2 second hold, which replaces the old key code: deliberate, but possible with one hand and gloves. Turning back on is one tap. The safe direction should always be the easy one.'],
  ['Show what goes quiet', 'Instead of a sentence, you watch each device mark flatten, zone by zone. The confirm text says only what is certain.'],
  ['One button that changes its mind', 'The same button goes from "Disable group" to "Hold to disable". "Disable" stays put, only the new words slide in, so you notice the change.'],
  ['The real risk is forgetting', 'A banner never hides while something is disabled, and devices come back on at a time you pick. The big number is the clock time, because that is what the engineer needs to know.'],
]

export default function DisableGroupCaseStudy() {
  const prefersReduced = useReducedMotion()
  const [mode, setMode] = useState<Mode>(prefersReduced ? 'reduced' : 'animated')
  const [showSpec, setShowSpec] = useState(false)
  const fg = useDisableGroup({ mode, speed: showSpec ? 0.5 : 1 })
  const { step, goTo, restart } = fg

  // The Field theme only applies while this page is open.
  useEffect(() => {
    document.documentElement.dataset.theme = 'field'
    return () => { delete document.documentElement.dataset.theme }
  }, [])

  const order: Step[] = ['choose', 'confirm', 'disabled', 'enable']
  return (
    <div className="bd-page cs-page">
      <article className="bd-intro">
        <p className="experiment-number">Motion study <span className="n">02</span> · Client work, anonymised</p>
        <h1>Making a risky switch feel deliberate</h1>
        <p className="cs-sub">Disabling fire alarm devices from a phone</p>
        <p className="cs-role">My role: interaction and motion design · Built in React and Motion · Client and data are anonymised</p>
        <p className="lede">
          Engineers who service fire alarms can now disable devices from the app instead of at the physical panel in the building.
          One tap is too easy for that. Motion makes the moment count.
        </p>

        <ol className="bd-steps" aria-label="The flow, step by step">
          {steps.map((s, i) => {
            const current = s.id === step
            const done = order.indexOf(step) > i
            return (
              <li key={s.id}>
                <button type="button" className="bd-step" aria-current={current ? 'step' : undefined}
                  data-done={done || undefined} onClick={() => goTo(s.id)}>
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
          <button type="button" className="bd-btn bd-outline" aria-pressed={showSpec} onClick={() => setShowSpec((v) => !v)}>Spec</button>
          <button type="button" className="bd-btn bd-outline" aria-pressed={mode === 'static'}
            onClick={() => setMode((m) => (m === 'static' ? 'animated' : 'static'))}>
            Without motion
          </button>
        </div>
        <p className="bd-hint">
          {showSpec ? 'What moves, how long and which curve, at half speed. The hold stays 1.2 seconds: it is your effort, not an animation.'
            : mode === 'static' ? 'Without motion everything flips at once. Did you see what went quiet?'
              : 'Tap any group in the phone, or pick a step.'}
        </p>

        <section className="cs-section">
          <h2>The problem</h2>
          <p>
            While testing a building, engineers disable groups of devices, like sirens, so the whole building
            doesn't go off. That used to mean a walk to the physical panel in the building and a key code. The app removes the walk, and
            with it the friction. A plain "Are you sure?" gets tapped through on autopilot.
          </p>
          <p className="cs-try">
            Motion shows the consequence instead of describing it. Compare it{' '}
            <button type="button" className="cs-link" onClick={() => setMode('static')}>without motion</button>.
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
          <h2>Research</h2>
          <ul className="cs-list">
            <li>
              Adapted two patterns from <a className="cs-link" href="https://benji.org/family-values" target="_blank" rel="noreferrer">Benji Taylor's essay on the Family wallet</a>:
              a tray that changes height per step, and a label that keeps its shared word.
            </li>
            <li>Fire panel manuals confirmed timed disablements exist, so the auto turn-on fits how engineers already work.</li>
            <li>Parking apps set end times with wheels. I chose large buttons instead, because wheels need precise swipes.</li>
          </ul>
        </section>

        <section className="cs-section">
          <h2>Built for the field</h2>
          <ul className="cs-list">
            <li><T>Readable in daylight: near-white on near-black, 56px buttons, and Barlow, a typeface based on road signs.</T></li>
            <li>Amber means disabled, as on fire panels. Red stays for fire.</li>
            <li>
              Works with a keyboard, and with reduced motion: nothing slides, but the hold fill stays.{' '}
              <button type="button" className="cs-link" onClick={() => setMode((m) => (m === 'reduced' ? 'animated' : 'reduced'))}>
                {mode === 'reduced' ? 'Back to full motion' : 'Try reduced motion'}
              </button>
            </li>
          </ul>
        </section>

        <section className="cs-section">
          <h2>What I'd test next</h2>
          <ul className="cs-list">
            <li>Do fire safety rules accept a hold, or is a code still required?</li>
            <li>Does holding work in gloves, on a ladder?</li>
            <li><T>Does 1.2 seconds still feel right the 20th time in a day?</T></li>
          </ul>
        </section>

        <p className="cs-foot">
          Built with React and Motion · Barlow · Phosphor icons · Patterns adapted from Benji Taylor's Family essay
        </p>
      </article>

      <DisableGroupPhone fg={fg} />
    </div>
  )
}
