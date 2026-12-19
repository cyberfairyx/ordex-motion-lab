# Design decisions

Source of truth for decisions and the reasoning behind them. Feeds the portfolio write-up.

## 2026-12-18: Scaffold

- **What**: Vite + React + TypeScript, React Router (BrowserRouter), Motion installed. Routes: `/` (experiment index), `/tokens`, `/experiments/:slug`.
- **Why**: matches the stack in CLAUDE.md. The experiment list lives in one file (`src/experiments.ts`) so the index, routes and later the shell read from the same data, including the motion function labels.
- **Alternatives**: HashRouter (safer on GitHub Pages without a 404 fallback). Kept BrowserRouter for clean URLs; revisit at deploy (step 8).
- **Fonts (planned)**: self-host via Fontsource instead of Google Fonts, so demos work offline in an interview and nothing shifts on load.

## 2026-12-18: Visual directions, round 2

- **What**: dropped the first three directions (Ink / Graphite / Moss, all with brass). Made three new ones that don't use the old Ordex branding: **Dusk** (plum night, peach, lilac; Young Serif + Atkinson Hyperlegible Next), **Index card** (white paper, ballpoint blue, highlighter yellow; Schibsted Grotesk + Inclusive Sans), **Stone** (warm concrete, charcoal, signal orange; Archivo Expanded + Lexend). Proposal: `docs/proposals/visual-directions-v2.html`.
- **Why**: round 1 looked generic (dark + brass + Fraunces is a common AI-generated look). Each new direction picks a clear position on light vs dark, flat vs tactile and serif vs sans, so they're actually different. Each one also has its own motion personality (Dusk slow drawer curve 420ms, Index crisp ease-out 220ms, Stone tactile 260ms with a small settle). Each body font has an accessibility reason, which fits the ADHD-friendly goal.
- **How**: built using the emil-design-eng and make-interfaces-feel-better skills: custom easing curves, press scale 0.97, exits faster than entrances, concentric radii, borders for structure and shadows for elevation, tabular numbers on times, reduced motion becomes a crossfade.
- **Status**: waiting on Zef's pick.

## 2026-12-18: Dusk chosen, second pass

- **What**: Zef picked Dusk but it still read as AI-generated. Rebuilt it around its own concept: the current task is an evening sky and a low sun sets toward the horizon as its time runs out. Proposal: `docs/proposals/dusk-v3.html`.
- **Why it looked generated**: each choice was the most likely one. Default app anatomy (status bar, title, card, list, 5-tab bar), progress ring, serif-display + sans-body formula, uniform 24px radii and pill buttons, flat even tints, geometric clip-art illustration, generic copy ("Your day, planned", "20 min left"), motion with no link to the brand.
- **Changes**: full-bleed sky as the "now" area (no card, no tab bar, brain-dump field at the bottom); setting sun replaces the ring and the horizon warms near the end as the calm "almost done" cue; one serif family (Newsreader, optical size axis) used large for tasks and small italic for times and voice, Atkinson Hyperlegible Next stays for body; corners only where they mean something; sky gradient between neighbouring hues plus fine grain; palette ordered sky to ground; hand-drawn uneven ink line; real end times ("until 12:50") instead of countdowns; motion follows the metaphor (sun sets on done, next task and a new sun rise).
- **Motion tokens (draft)**: press 140ms, exit 220ms, rise 560ms settle curve, set 760ms ease-in-out, ink 1100ms, warm 900ms colour only.
- **Alternatives considered**: keeping Young Serif (too chunky and "display serif" generic); a ring styled as a sun (still a ring).

## 2026-12-18: Dusk v4, type system and components

- **What**: back to two families. Young Serif for titles, subtitles and every number or time (status bar, sky, list, cards, units excluded). Atkinson Hyperlegible Next for everything read in a row. Newsreader dropped. Proposal: `docs/proposals/dusk-v4.html`.
- **Why**: v3 set the same kind of information in three faces (Atkinson in the status bar and "until", Newsreader roman in the list, Newsreader italic on the horizon), which broke consistency. Zef liked Young Serif titles from v2 and disliked Atkinson's numerals, so numbers never use Atkinson now. Young Serif has no italic, so subtitles are small and in mist colour instead of slanted (no faux italics).
- **Sky follows the clock**: the Plan screen's sky colours interpolate through the day (morning lilac, midday lifted, afternoon warm, dusk, night with a moon). Changes too slowly to watch; gives a felt sense of time of day (time blindness).
- **Components defined**: buttons (primary fill, outline, text, round done), task rows (done, now, upcoming, moved), brain-dump input, module chips (colour as dot only), switch (moon thumb becomes sun), segmented control, toast with undo, bottom sheet with real times, meal card, workout sets with self-drawing check, weekly progress as small skies (sun height = how much got done), empty state with ink drawing, nav dock with single-stroke icons and a sun dot for the active module.
- **Navigation**: the v3 removal of the tab bar is reversed in a crafted form: a quiet dock with hand-drawn stroke icons. The app needs module navigation; the old five-text-label bar was the generic part.

## 2026-12-18: Hand-drawn ink in Dusk v4

- **What**: replaced the code-drawn bowl and empty-state drawing with Doodle Icons (Khushmeen Sidhu, free for personal and commercial use). Each task has its own completion drawing: cutlery (cook dinner), flag (evening walk), bookmark (read), moon (lights low). The empty state uses the moon.
- **Why**: freehand drawings in code looked simple and unconsidered. No time to hand-draw or budget for packs on this project; a free hand-drawn set is a clear step up. See `docs/illustration-research.md`.
- **How**: the icons are filled outlines, so they draw through a mask that follows each contour in order (sampled from the outline, inner edges skipped). Reduced motion: drawing appears whole with a short fade.
- **Still code-drawn**: the nav dock icons and the done check.

## 2026-12-18: Experiment 1 explorations (brain dump to planned day)

- **What**: three choreography directions on one page (`/experiments/brain-dump`), all on the same scripted data: Thursday 17:00, seven notes become five rows tonight and two for later, with one merge (two Sam notes become one email) and one split ("groceries + cook dinner" becomes two rows). Code in `src/experiments/brain-dump/`.
  - **A, One by one**: the note tucks away at the bottom, then each item lifts out (short sun tint), travels to its slot in time order and the note empties. Most traceable, slowest (about 3.4s).
  - **B, The list becomes the plan**: nothing leaves; the list reorders in place into time order, words get tidied, times appear, later items sink below a horizon line. Fastest (about 1.1s), least explanatory.
  - **C, Show the reasoning first**: two beats. The AI annotates each note in place (time or day plus one short reason), the user confirms with "Looks right", then the notes reorder like B. Most explainable, adds a step.
- **Why three**: they sit on a spectrum from "see it move" (A) to "read why" (C). The real design choice is how much the AI's work should be watched versus read. That is Zef's call.
- **Shared rules**: only transform, opacity and colour animate. Every note is accounted for in a receipt line ("7 notes in: 5 tonight, 2 later"). Merged and split rows say so in their second line, so Static and Reduced still explain what happened. Later items go below a horizon line (Dusk: tonight above, later below).
- **Reduced motion**: no travel, the screen crossfades between states in 180ms. Static mode jumps, to show the problem.
- **Built ahead of step 3**: the page has a minimal control bar (mode, speed, replay) and spec list so the options can be compared; the shared shell is still step 3.

## 2026-12-18: Experiment 1 direction: A + C, "Reason, then place"

- **What**: Zef combined two options. First C's beat: the AI annotates each note in place with a time or day and one short reason, and the user confirms with "Looks right". Then A's choreography: the note tucks away to the bottom (reasons fade as it goes) and each item lifts out and travels to its slot, one by one, in time order. Now the default on `/experiments/brain-dump`; A, B and C stay on the page for comparison.
- **Why**: the target audience wants to know *why* the AI did something (C), and the confirm step gives them agency to correct it before anything moves. A's tuck-away and one-by-one travel was the most satisfying, traceable movement. Reasons are shown before travel, so during travel the user only has to follow, not read.
- **Alternatives**: C as built (reorder in place after confirming) felt less clear than A's travel; A alone gives no reasons and no chance to correct.
- **Next**: "Change" is still inert. Adjusting a single item before confirming (swap a time, move to later) is a likely follow-up.

## 2026-12-18: Experiment 1 as a full flow, five steps

- **What**: the page now shows the whole A+C flow as five named steps, listed next to the phone and clickable: **Write** (three notes from earlier today, four more get typed into the field and drop into the list), **Read** (a soft lilac highlight steps down the note line by line while each line gets a time or day and a reason), **Review** (nothing moves; "Add to my evening" or "Change something"), **Place** (A's tuck-away and one-by-one travel), **Planned** (the evening, later items below the horizon, a receipt line). Read and Place hand over by themselves; Write and Review wait for the user. Clicking Read or Place in the list replays that animation.
- **Why**: without the input and review steps the motion had no context. Seeing the note being written in random order is what makes the AI's sorting meaningful, and the review step is where the user keeps control.
- **Copy**: the confirm button names the result: "Add to my evening" (not "Confirm" or "Looks good"). The review title "Here's how I'd plan it" with the subtitle "Nothing moves until you say so" says plainly that this is a proposal. Secondary action "Change something" (still inert). Read step title: "Reading your note".
- **Notes order**: as the user thought of them, not grouped (Sam's two notes are far apart, so the merge is meaningful).
- **A, B and C** stay available under "Direction" for comparison.

## 2026-12-18: Experiment 1 as an app screen (header, sun, nav, row details, recipe)

- **Header**: removed the in-app status bar (17:00 / Thursday). The phone already shows the time, and "Thursday, late afternoon" said the same thing a third time. Kept one subtitle (day and part of day) and one title that names the step.
- **Titles**: no "I" voice. Ordex is a calm tool, not a character, and "I would" made the AI sound like a person asking for approval. Write "Empty your head" (Zef's pick), Read "Making sense of it", Review "A plan for tonight", Planned "Your evening". "Nothing moves until you say so" moved from the subtitle to a hint above the review buttons, where it belongs to the decision. Secondary button shortened to "Change".
- **Sun**: replaced the CSS disc with box-shadow rings (hard visible rings) with an SVG: a wide warm scatter in the sky, a soft glow, a disc with a lit centre and a slightly blurred edge, and a glint along the horizon. Its position comes from the hour (rises at 07:00 on the left, sets around 17:35 on the right), so at 17:00 it sits just above the horizon. The screen grain breaks up gradient banding.
- **Bottom navigation**: added the Dusk dock (Plan, Food, Move, Progress, Health, stroke icons, sun dot on the active one) so the experiment reads as a screen inside Ordex, not a floating demo.
- **Row details**: the second line now says what you need to do the thing (what, how long), e.g. "About Saturday · 10 min", "Salmon, rice and greens · 35 min". Removed module names and "2 notes merged": the merge and split are explained in the review step and shown by the motion, so the finished plan doesn't need to repeat it. Module colour is left out of rows for now (less noise).
- **Now marker**: the plan starts with "17:00 · Now · next in 15 min" on the timeline, in the sun accent. Time until the next thing is the most useful fact for time blindness.
- **Undo**: the receipt line ("7 notes in: 5 tonight, 2 later") has an Undo that goes back to the review. Safety net after a big change.
- **Recipe**: Cook dinner has a chevron and opens a bottom sheet (rises over the plan so the plan stays visible behind it). Content: time and duration, title, **one** nutrition fact tied to the user's goal (42 g protein, a bar taking you to 118 of 130 g today), what you need, four short steps, "Start cooking". Full macros (carbs, fibre, etc.) left out on purpose: for the ADHD persona one relevant number keeps focus; the rest belongs on the Food tab. Reduced motion: the sheet fades instead of sliding.
- **Alternatives considered**: macro rings or a full macro table in the sheet (too much at once, and rings are off-style); module dots per row (more colour noise for little gain).

## 2026-12-18: Experiment 1 focus mode and polish pass

- **Navigation only when you're back in the app**: the bottom nav is hidden during Write, Read and Review. Planning is a focus moment; other modules shouldn't compete for attention. When you tap "Add to my evening" the nav rises back in (base 560ms, enter easing, short delay) while the items travel: you've landed on the Plan page again. Reduced motion: it fades.
- **Review buttons stacked**: "Add to my evening" full width, "Change" as a text button below it. Side by side made the two look equal and crowded the main action.
- **Removed "Nothing moves until you say so"**: extra text that added reading load and sounded generated. The button label already says what happens.
- **Polish**:
  - one 24px gutter for everything on the screen (it was 24px in the sky and 20px below it)
  - actions sit at the bottom of the screen in focus steps (thumb reach, more air above them)
  - more space around the "Later" divider
  - the summary and Undo row gets a thin rule above it, so it reads as a footer to the plan
  - the note pile in Place sits clear of the rising nav
  - row text is narrower, so it never runs under the tags
- **Fix**: clicking Place or Read in the step list after the plan was finished now resets the screen to the step before and replays from there.

## 2026-12-18: Notebook details on the note, line indicator in the nav

- **What**: the note now reads as a page in a notebook:
  - each line has a small hollow bullet (bullet-journal style), and the text is indented past it
  - faint ruled lines run under the lines, with two empty ones left over: room to keep writing
  - the three earlier notes show when they were jotted (09:40, 12:15, 13:05, Young Serif, dust); the ones typed now show no time
  - the label row shows a count ("7 things") that goes up as notes are added
  - while each line is rewritten into a planned task, its bullet fades; the ruled lines fade when Ordex starts reading
- **Why**: a bare list looked like placeholder text. Bullets and rules make it feel like something you wrote by hand, which makes the AI's tidying more noticeable. The jotted times show the dump builds up over the day.
- **Alternative**: checkboxes. Rejected: a checkbox promises "tick when done", but these are unsorted thoughts, not tasks yet. The hollow bullet is the notebook mark for "to do, not sorted".
- **Nav indicator**: the sun dot above the active icon became a short 2px sun line on the nav's top edge. Less crowded, same accent.
