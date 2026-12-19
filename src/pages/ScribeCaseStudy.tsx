// Portfolio page for motion study 03: an AI scribe for GP consults (own concept).
// Same structure as studies 01 and 02, kept short: what a recruiter scans for is the problem, my role,
// the decisions with their reasons, how I got there, and what I'd test next.
// The prototype is desktop-sized, so it sits full width under the intro instead of beside it.
// Copy rule: plain words, short sentences, one idea per sentence.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { duration as D, ease as E } from '../tokens'
import { ScribeDesktop, spec, useScribe, type Mode, type Step } from '../experiments/scribe/ScribeDesktop'
import '../tokens/clinic.css'
import '../experiments/brain-dump/brain-dump.css' // shared case-study layout: buttons, spec table
import './case-study.css'

/** Numbers get the number face. */
function T({ children }: { children: string }) {
  return <>{children.split(/(\d[\d:.]*\d|\d)/).map((s, i) => (/^\d/.test(s) ? <span key={i} className="n">{s}</span> : s))}</>
}

const steps: { id: Step; name: string; what: string; fn: string }[] = [
  { id: 'consult', name: 'Consult', what: 'The screen stays quiet while you talk. A softly breathing dot shows it is listening.', fn: 'Feedback: it’s on, without asking for attention' },
  { id: 'write', name: 'Write', what: 'Each sentence that was said travels from the transcript into its place in the note.', fn: 'Orientation: every line has a visible source' },
  { id: 'check', name: 'Check', what: 'Lines nobody said arrive dashed and don’t travel. Sign waits until you’ve checked them.', fn: 'Feedback: what the AI concluded looks different from what it heard' },
  { id: 'sign', name: 'Sign', what: 'The note shrinks into its new entry in the patient record.', fn: 'Transition: it was filed, not gone' },
]

const decisions: [string, string][] = [
  ['Show the source, not a confidence score', 'Each heard line travels from the transcript into the note. Afterwards, click any line to jump back to the moment it was said. A drawn connecting line was tried too, but it crossed through text.'],
  ['What the AI concluded looks different', 'Lines nobody said don’t travel. They fade in slower, with a dashed edge, and say what they’re based on. "Good." is not a neurological exam.'],
  ['Friction where the risk is', 'Sign stays disabled until those lines are checked. No counter in the button: the marked lines themselves are the to-do list.'],
  ['Quiet during the consult', 'The transcript stays hidden while you talk, and the note is written afterwards. Eyes stay on the patient.'],
]

export default function ScribeCaseStudy() {
  const prefersReduced = useReducedMotion()
  const [mode, setMode] = useState<Mode>(prefersReduced ? 'reduced' : 'animated')
  const [showSpec, setShowSpec] = useState(false)
  const sc = useScribe({ mode, speed: showSpec ? 0.5 : 1 })
  const { step, goTo, restart } = sc

  // The Clinic theme only applies while this page is open.
  useEffect(() => {
    document.documentElement.dataset.theme = 'clinic'
    return () => { delete document.documentElement.dataset.theme }
  }, [])

  const order: Step[] = ['consult', 'write', 'check', 'sign']
  const current = steps.find((s) => s.id === step)!
  return (
    <div className="cs-page sc-page">
      <article className="bd-intro">
        <p className="experiment-number">Motion study <span className="n">03</span> · Own concept</p>
        <h1>Showing where an AI note came from</h1>
        <p className="cs-sub">An AI scribe for GP consults</p>
        <p className="cs-role">My role: concept, interaction and motion design · Built in React · Patient and consult are fictional</p>
        <p className="lede">
          AI scribes listen to a consult and write the note. The doctor signs it, but can’t see which sentence was said
          and which one the AI concluded on its own. Motion links every line to its source.
        </p>
      </article>

      <div className="sc-steps" role="list" aria-label="The flow, step by step">
        {steps.map((s, i) => (
          <button key={s.id} type="button" role="listitem" className="sc-stepbtn" aria-current={s.id === step ? 'step' : undefined}
            data-done={order.indexOf(step) > i || undefined} onClick={() => goTo(s.id)}>
            <span className="bd-step-n n">{i + 1}</span><b>{s.name}</b>
          </button>
        ))}
        <span className="sc-steps-sp" />
        <button type="button" className="bd-btn bd-outline" onClick={restart}>Replay</button>
        <button type="button" className="bd-btn bd-outline" aria-pressed={showSpec} onClick={() => setShowSpec((v) => !v)}>Spec</button>
        <button type="button" className="bd-btn bd-outline" aria-pressed={mode === 'static'}
          onClick={() => setMode((m) => (m === 'static' ? 'animated' : 'static'))}>
          Without motion
        </button>
      </div>

      {/* The current step says what happens and why it moves (orientation for the reader). */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step + String(showSpec)} className="sc-now"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: D.fast, ease: E.exit } }}
          transition={{ duration: D.fast, ease: E.enter }}>
          <p><T>{current.what}</T> <span className="bd-step-fn">{current.fn}</span></p>
          {showSpec && (
            <span className="bd-spec-table">
              {spec[step].map(([what, dur, ease]) => (
                <span key={what}><span><T>{what}</T></span><span><T>{dur}</T></span><span>{ease}</span></span>
              ))}
            </span>
          )}
        </motion.div>
      </AnimatePresence>

      <ScribeDesktop sc={sc} />
      <p className="bd-hint sc-hint-under">
        {showSpec ? 'Half speed, with what moves, how long and which curve.'
          : mode === 'static' ? 'Without motion the note just appears. Can you tell which lines were said?'
            : step === 'consult' ? 'Press End consult in the prototype, or pick a step.'
              : step === 'write' ? 'Watch where each line comes from.'
                : 'Click any line in the note, or any highlighted words in the transcript.'}
      </p>

      <article className="bd-intro">
        <section className="cs-section">
          <h2>The problem</h2>
          <p>
            AI scribes save doctors a lot of typing. But the doctor is responsible for what they sign. If they can’t see where a
            sentence came from, they either re-check the whole note, and the time saving is gone, or they trust it blindly.
          </p>
          <p className="cs-try">
            Motion makes the source visible without an extra screen. Compare it{' '}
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
          <h2>How I got here</h2>
          <ul className="cs-list">
            <li>Sketched four healthcare ideas side by side and picked the one where motion has the clearest job.</li>
            <li>Followed SOEP, the note format Dutch GPs use, so lines travel into the section they belong to.</li>
            <li>Tested two ways to link words to lines in a working prototype, and kept the one that never covers text.</li>
          </ul>
        </section>

        <section className="cs-section">
          <h2>Built for the desk</h2>
          <ul className="cs-list">
            <li>Desktop, side by side: GPs review and sign at their desk, next to the patient record.</li>
            <li>Calm colour: teal for actions, amber only for what needs checking, no red.</li>
            <li>
              Every line works with a keyboard. Reduced motion swaps travel for a crossfade.{' '}
              <button type="button" className="cs-link" onClick={() => setMode((m) => (m === 'reduced' ? 'animated' : 'reduced'))}>
                {mode === 'reduced' ? 'Back to full motion' : 'Try reduced motion'}
              </button>
            </li>
          </ul>
        </section>

        <section className="cs-section">
          <h2>What I’d test next</h2>
          <ul className="cs-list">
            <li>Do GPs trust the note more, or only check it faster?</li>
            <li>Which lines should count as "concluded"? That needs a GP’s eye.</li>
            <li>Is the writing sequence too long on the 30th consult of the day?</li>
          </ul>
        </section>

        <p className="cs-foot">Built with React and the Web Animations API · Lucide icons · Fictional patient, scripted AI</p>
      </article>
    </div>
  )
}
