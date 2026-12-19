# Ordex Motion Lab

## What this project is
A small set of interactive motion experiments for Ordex, an AI-powered life management app (modules: Planner, Nutrition, Workouts, Progress, Health). The lab is a portfolio piece for Zef (Human Centred Designer, ~8 years UX) to show motion design skills in an upcoming job interview and in an "experimental" portfolio section.

This is NOT the production Ordex app. It's a focused showcase: each experiment is one screen or flow, built to demo live in a browser and to record as video.

## The core idea
Motion is only added where it solves a real user problem. Every animation must answer: "what does the user understand or feel more easily because this moves?" If there's no answer, it doesn't move.

The angle: Ordex is ADHD-friendly. Its secondary persona is neurodivergent adults, who struggle with time blindness, context switching, losing track of what changed, and cognitive overload. Motion is good at exactly these problems. The primary persona is goal-oriented (fitness) adults, who benefit from the same clarity.

Motion functions we design for (label every experiment with one or more):
- **Orientation**: where did this come from, where did it go
- **Feedback**: did my action work
- **Transition**: keeping continuity between states so nothing "jumps"
- **Narrative**: a rare, meaningful moment (reward, progress)

## The experiments

### 1. Brain dump to planned day (hero piece)
- **Problem**: users dump a messy list of tasks; the AI turns it into a schedule. Without motion the list just disappears and a schedule appears. Users can't see what happened to their input, which breaks trust in the AI and forces them to re-check everything.
- **Motion**: each item visibly travels from the dump into its slot on the day timeline, in sequence (staggered). Items that got grouped, split or deprioritised show that clearly (e.g. merge, split, settle into a "later" tray).
- **Function**: orientation + transition. Framed as AI explainability: motion makes the AI's decisions traceable.
- **AI is faked**: use a scripted, deterministic result from mock data. No real AI backend.

### 2. Time remaining and task handoff
- **Problem**: time blindness. Users don't feel time passing and get surprised by transitions, which causes stress and abandoned plans.
- **Motion**: a calm, slowly draining visual for the current task (shape or ring, not a ticking number), a gentle "almost done" cue, and a soft handoff animation that brings the next task in so the switch doesn't feel abrupt.
- **Function**: feedback + transition.
- **Note**: must stay calm. No pulsing, flashing or urgency colors by default.

### 3. Self-drawing ink illustration on completion
- **Problem**: completion goes unnoticed, so motivation fades. Generic confetti feels cheap and overstimulating.
- **Motion**: a single-line ink illustration (Ordex style) draws itself when a goal is finished or a streak is hit. Short, quiet, satisfying.
- **Function**: narrative + feedback.
- **Build**: SVG with stroke-dasharray/stroke-dashoffset animation.

### 4. Calm mode / reduced motion (across all experiments)
- **Problem**: motion that helps one user can overwhelm another. Some users need less.
- **Approach**: every experiment has a reduced-motion version. Respect `prefers-reduced-motion` and offer a manual toggle. In reduced mode: replace movement with short opacity/crossfades, remove staggers and travel, keep functional feedback (state still clearly changes).
- Not a separate page: a layer checked on every piece.

## Experiment page shell (control bar)
Every experiment page has a small control bar, used for demos and interviews:
- **Mode**: Animated / Static / Reduced motion (to show *why* motion helps by switching it off)
- **Speed**: 1x / 0.5x / 0.25x slow-mo, so the choreography can be seen
- **Spec overlay**: toggle that shows what moves, duration, easing and the motion function label
- **Replay** button

Each page also has a short text panel (collapsible): problem, why motion, what it does, reduced-motion behavior. This doubles as portfolio case study copy.

The app itself is shown inside a phone frame (mobile-first), centered on a neutral page, so it reads well on screen-share and in recordings.

## Visual direction: Dusk (chosen 2026-12-18)
Not tied to existing Ordex branding. Reference: `docs/proposals/dusk-v4.html`. Reasoning in `docs/design-decisions.md`.
- Dark-first evening palette: plum ground, petal text, one sun/peach accent for "now" and the main action, lilac for the rest of the day. Fine grain on grounds.
- Core concept: the current task is a sky; a sun sets as its time runs out; the sky follows the real time of day (morning to night with a moon). Motion follows this metaphor.
- Type: exactly two families. Young Serif for titles, subtitles and every number or time (units stay sans). Atkinson Hyperlegible Next for everything read in a row. Never numbers in Atkinson, never faux italics, never a third family.
- Corners only where they mean something; no generic app anatomy (default card stacks, five text-label tab bars, progress rings).
- Illustration: hand-drawn line art from Doodle Icons (free set, see `docs/illustration-research.md`), drawn on completion through a contour mask. Subjects come from the real moment. Don't freehand illustrations in code.
- Brand feel: Sage/Caregiver, warm minimalism. Calm, trustworthy, not playful-loud. No pulsing, no red urgency.
- Generous spacing, low visual noise (supports the ADHD-friendly goal)

## Tokens
Live in one place (`src/tokens`), exported as CSS variables and JS for Motion. Values below are a starting point to tune by eye, not final.

- **Files**: `src/tokens/tokens.css` (CSS variables, fonts via Fontsource) and `src/tokens/index.ts` (JS for Motion, plus `skyAt(hour)`). Keep the two in sync.
- **Color, type, spacing, radius**: defined (Dusk v4)
- **Motion tokens** (each with a stated purpose):
  - Durations: `instant` 140ms (press), `fast` 220ms (small changes, exits), `base` 560ms (travel), `slow` 760ms (sun sets, narrative), `ink` 1100ms (line draws), `warm` 900ms (colour only)
  - Easings: `standard` (most movement), `enter` (decelerate, things arriving), `exit` (accelerate, things leaving)
  - Stagger: one stagger step value for sequences (experiment 1)
  - Reduced motion: mapping of each token to its reduced equivalent
- A token page in the lab shows all tokens, with live demos of each duration/easing.

## Stack
- Vite + React + TypeScript
- Motion (motion.dev, formerly Framer Motion) for layout animations and choreography
- Plain SVG for illustrations
- CSS variables for tokens
- No backend, all mock data
- Later: Remotion for a 20-30s promo video built from the same components (covers "marketing motion" in case that's what the job means)

## Order of work
1. Scaffold project + routing (index page listing experiments, token page)
2. Visual tokens + motion tokens + token page
3. Experiment page shell with control bar and text panel
4. Experiment 1: brain dump to planned day
5. Experiment 2: time remaining and handoff
6. Experiment 3: self-drawing illustration
7. Reduced-motion pass on everything
8. Deploy (Vercel or GitHub Pages) for a shareable link
9. Optional: Remotion promo video

Work one step at a time. Show the result in the dev server before moving on.

## Working agreements
- Zef is the designer and makes the design calls. Propose options when a decision is a real design choice; don't silently pick.
- Keep `docs/design-decisions.md` updated with decisions and the reasoning behind them (what, why, alternatives considered). This is the source of truth and feeds the portfolio write-up.
- Keep `docs/open-questions.md` for anything unresolved.
- Every animation in code gets a short comment: what it communicates and which function it serves.
- Communication: casual, concise, Dutch or English. No em dashes. Flag clearly when unsure.
