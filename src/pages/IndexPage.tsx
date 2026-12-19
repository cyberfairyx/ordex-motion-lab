import { Link } from 'react-router-dom'
import { experiments } from '../experiments'

// The lab holds several projects. Each one is a section with its own case studies and experiments.
// Client work is anonymised: describe the product and the problem, never the client's name.
export default function IndexPage() {
  return (
    <section>
      <h1>Motion, only where it helps</h1>
      <p className="lede">
        Interactive motion studies across different products. Every animation answers one question:
        what does the user understand or feel more easily because this moves?
      </p>

      <div className="project">
        <h2 className="project-title">Ordex</h2>
        <p className="project-sub">Own concept · An ADHD-friendly planner for your day, food and workouts</p>
        <ul className="experiment-list">
          <li>
            <Link to="/work/brain-dump" className="experiment-card">
              <span className="experiment-number">Case study</span>
              <h2>Making an AI's plan traceable</h2>
              <p>Brain dump to planned evening: the experiment 1 prototype with the problem, the decisions and the process.</p>
              <span className="experiment-functions">Orientation + Transition</span>
            </Link>
          </li>
          {experiments.map((e) => (
            <li key={e.slug}>
              <Link to={`/experiments/${e.slug}`} className="experiment-card">
                <span className="experiment-number">0{e.number}</span>
                <h2>{e.title}</h2>
                <p>{e.problem}</p>
                <span className="experiment-functions">{e.functions.join(' + ')}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link to="/tokens" className="experiment-card">
              <span className="experiment-number">--</span>
              <h2>Tokens</h2>
              <p>Color, type, spacing and motion tokens, with live duration and easing demos.</p>
            </Link>
          </li>
        </ul>
      </div>

      <div className="project">
        <h2 className="project-title">Fire alarm maintenance</h2>
        <p className="project-sub">Client work, anonymised · A field app for engineers who test and service fire alarm systems</p>
        <ul className="experiment-list">
          <li>
            <Link to="/work/disable-group" className="experiment-card">
              <span className="experiment-number">Case study</span>
              <h2>Making a risky switch feel deliberate</h2>
              <p>Disabling a group of sirens from a phone, without making it too easy.</p>
              <span className="experiment-functions">Feedback + Orientation</span>
            </Link>
          </li>
        </ul>
      </div>

      <div className="project">
        <h2 className="project-title">AI scribe for GPs</h2>
        <p className="project-sub">Own concept · AI that listens to a consult and writes the doctor’s note</p>
        <ul className="experiment-list">
          <li>
            <Link to="/work/ai-scribe" className="experiment-card">
              <span className="experiment-number">Case study</span>
              <h2>Showing where an AI note came from</h2>
              <p>Every line of the note travels from where it was said. What the AI concluded on its own looks different.</p>
              <span className="experiment-functions">Orientation + Feedback</span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}
