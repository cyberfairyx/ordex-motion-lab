import { Link, useParams } from 'react-router-dom'
import { experiments } from '../experiments'

export default function ExperimentPlaceholder() {
  const { slug } = useParams()
  const exp = experiments.find((e) => e.slug === slug)
  if (!exp) return <p>Unknown experiment. <Link to="/">Back</Link></p>
  return (
    <section>
      <p className="experiment-number">Experiment 0{exp.number}</p>
      <h1>{exp.title}</h1>
      <p className="lede">{exp.problem}</p>
      <p>Not built yet (step {exp.number + 3}).</p>
    </section>
  )
}
