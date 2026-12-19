import { Link } from 'react-router-dom'
import { experiments } from '../experiments'

export default function IndexPage() {
  return (
    <section>
      <h1>Motion, only where it helps</h1>
      <p className="lede">
        Interactive motion experiments for Ordex. Every animation answers one question:
        what does the user understand or feel more easily because this moves?
      </p>
      <ul className="experiment-list">
        <li>
          {/* The page to show: experiment 1 written up as a case study. */}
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
    </section>
  )
}
