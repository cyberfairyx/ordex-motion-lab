// Single source for the experiment list, used by the index page and routes.
export type MotionFunction = 'Orientation' | 'Feedback' | 'Transition' | 'Narrative'

export interface Experiment {
  slug: string
  number: number
  title: string
  problem: string
  functions: MotionFunction[]
}

export const experiments: Experiment[] = [
  {
    slug: 'brain-dump',
    number: 1,
    title: 'Brain dump to planned day',
    problem: 'The AI turns a messy list into a schedule, but users cannot see what happened to their input.',
    functions: ['Orientation', 'Transition'],
  },
  {
    slug: 'time-remaining',
    number: 2,
    title: 'Time remaining and task handoff',
    problem: 'Time blindness: users do not feel time passing and get surprised by transitions.',
    functions: ['Feedback', 'Transition'],
  },
  {
    slug: 'ink-completion',
    number: 3,
    title: 'Self-drawing ink on completion',
    problem: 'Completion goes unnoticed, and confetti feels cheap and overstimulating.',
    functions: ['Narrative', 'Feedback'],
  },
]
