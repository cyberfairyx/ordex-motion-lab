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

## 2026-12-19: Version 1 kept, version 2 from the review

- **Keeping v1**: the version before the review stays viewable at `/experiments/brain-dump/v1` (its own copy in `src/experiments/brain-dump-v1`, styles prefixed `bdv1-`, never edited). It is also committed on branch `experiment-1` and tagged `brain-dump-v1`. The current page links to it under "Process", together with the explorations (A, B, C). Why: the interview story is the process (explore, choose, build, critique, improve), so each stage stays visible.
- **v2 applies every finding in `docs/reviews/2026-12-19-brain-dump-v1-review.md`**. In short:
  - **Pace**: tap anywhere on the screen to finish the Read or Place beat. Flights overlap (120 to 180ms apart, two or three in the air), so Place takes about 2.5s instead of about 4s. Read steps every 180ms instead of 300ms. Why: the motion explains, it should never make you wait.
  - **Fewer reasons**: only the decisions you wouldn't expect get a reason (one email for Sam, groceries in two parts, dentist closed, gym rest day). Plain items show only their time. Why: seven reasons is a wall of text; the exceptions are what you need to check.
  - **One destination language in review**: a time in lilac serif, a day in dust, "2 parts" for the split. No pills in review; the day pill only appears once an item has landed under Later.
  - **Readable travel**: the line is rewritten into its title at lift-off under a 1.5px blur (140ms), so it travels as one readable line instead of two overlapping texts.
  - **Lift in lilac, not sun**: sun is reserved for "now" and the main action. Lilac is the rest of the day.
  - **Merge and split causality**: "About Saturday" appears on Email Sam only when the second Sam note arrives; Cook dinner peels off groceries 120ms after it.
  - **Ending order**: last item lands, then the now marker, then the nav rises, then the toast. Each beat says one thing.
  - **The note empties**: the count counts down ("4 left") as items lift out.
  - **Change works**: a sheet with one row per item and three choices (Tonight, Later, Skip). Merged and split notes move as one. Things that can't happen tonight are disabled (dentist is closed). The plan, the free time and the toast follow the choices.
  - **Free time**: a quiet "Free until 21:30" line where an hour or more is open. Why: time blindness, empty time is invisible on a list. Only big gaps, so it doesn't add noise.
  - **Undo plays in reverse**: the plan flows back into the note (a bit quicker than it came), back to review.
  - **Your own note**: after the demo typing the field is real; you can add one note. Ordex can't sort it (the AI is scripted), so it lands under Later as "To sort".
  - **Toast instead of footer**: "8 in: 3 tonight, 4 later, 1 skipped" with Undo (44px target), auto-hides after 8s.
  - **Calm modes keep the cues**: in Static and Reduced the second lines say what motion would have shown ("From 2 notes", "Part 1 of 2").
  - **Values**: press scale 0.94, sheets 480ms in / 220ms out, read cursor on the standard curve, second lines 14px.
  - **Page**: Spec toggle shows what moves per step (duration, curve). Case study and Process are collapsible. A, B, C moved into Process.
  - **Start cooking** demoted to a secondary button until it links to experiment 2.

## 2026-12-19: Typing back, quieter Later rows, one icon set

- **Demo typing**: the Write step always plays the typing again, also when you jump back to it from the step list, with the sun caret from v1. Why: watching someone type is what sells the brain dump; v2 had made the field a plain input and lost the caret. After the typing the field is real, so you can still add your own note.
- **Later rows**: the day pills ("Tomorrow", "Friday") are gone from Planned. The day is now the start of the second line ("Tomorrow · They open at 08:00"). Why: the pills sat on the right edge next to the text and looked cluttered. Now no row has anything on its right, so every row has the same shape. Gym's line became "After a rest day" so it fits.
- **Recipe row**: no arrow. Its second line is underlined like every other tappable text on the screen (Change, Undo). Why: the arrow broke the row shape and its spacing never sat right. Alternatives: a small recipe icon (adds a second visual language) or "Recipe" in the line (loses what's for dinner).
- **Nav icons**: one set, Phosphor regular (MIT), confirmed by Zef 2026-12-19: sun on the horizon (Plan), fork and knife (Food), barbell (Move), trend up (Progress), heartbeat (Health). Why: soft rounded drawing, 1.5px line that matches Atkinson's weight, a sun-on-the-horizon icon that is the Dusk idea, and a big library so future modules stay consistent. Compared at `/proposals/nav-icons` with Phosphor light (too faint on plum), Lucide (reads "default app", tilted dumbbell) and Tabler (close second, a bit technical).
- **Fix**: a note that was still dropping in could stay invisible when you jumped ahead; the drop-in is now a CSS transition that always lands.

## 2026-12-19: Sky header polish (proposal, not applied yet)
- **What**: a polished sky header next to the current one at `/proposals/sky`, with an hour slider. Code in `src/experiments/brain-dump/SkyHeader.tsx`, same size and text as the current header so it can drop in.
- **Why**: the header is the eye-catcher, and it looked soft. Causes: a blurred sun disc, a white glow drawn over the disc's edge, a full-width light line that read as a card border, a gradient that went grey in the middle, and the sun clipped by the box instead of setting.
- **Changes**: crisp disc with the glow behind it, a glint of light only near the sun, a faint warm spill on the ground under the horizon, the gradient blended in oklab plus a warm horizon band that grows as the sun gets low, and the sun keeps sinking after sunset.
- **Also found**: at midday the current sun sits behind the subtitle. The new arc stays in the right part of the sky.
- **Kept**: the horizon stays a hard edge. It is the one place a hard edge is physically true, and the spill makes it read as land.
- **Alternatives considered**: AI-generated sky (Higgsfield): rejected, it gives a fixed clip that can't follow `skyAt(hour)` or the timer, gets compressed, and the free plan has almost no credits. Shader sky: kept as a next step if this isn't enough. Stars and moon at night: a possible next step.
- **Round 2, more craft (same day)**: Zef found the clean sun too plain ("a circle with a glow"). Three options on top of the clean pass, each one crafted detail, all on `/proposals/sky` with a 2x close-up:
  - **Haze**: three soft, uneven cloud strata cross the low sun, each lit along its lower edge. Gradients only, no drawn clouds (keeps the "don't freehand illustrations" rule).
  - **Print**: risograph-like ink specks shade the side of the disc away from the light. Links the sun to the hand-drawn line illustrations.
  - **Reflection**: the low sun breaks into short, uneven lines on the ground, like still water. Only while the sun is low.
  - **Shared by all**: the low sun flattens slightly near the horizon (refraction), a crescent moon with faint earthshine takes the same arc at night, and the arc is narrowed to the right part of the sky so neither sun nor moon touches the title.
  - Options can be combined. Waiting for Zef's pick.
- **Round 3, reflection chosen direction (same day)**: Zef liked Reflection, with two changes. (1) Only near the horizon: it now fades in over the last 12px before the sun's lower edge touches the horizon (about 16:15 to 17:00 in December), stays through sunset and fades with the afterglow. Hidden while the sun is high. Same at sunrise. (2) Less like ruled lines: it is now a mirror image of the sun, slightly squashed, shifted sideways by flat noise (water wobble) and cut into slivers of uneven length by a second noise, over a soft column of light, fading downwards. Not applied to the experiment yet.
- **Round 4, night haze (same day)**: Zef liked the haze at night. The Reflection version (and Haze) now gets three soft strata across the moon, each lit faintly on the edge that faces it, kept clear of the title. So the chosen sky is: reflection on the ground while the sun is low, haze around the moon at night.
- **Applied (same day)**: Zef chose the Reflection sky (with night haze) and it is now the header of experiment 1 (`SkyHeader variant="reflection"`). The reflection was shortened to 24px so it ends above the first row of content ("N things" on Write). The old `Sun` stays exported only so `/proposals/sky` can show "Current" as a before; v1 archive is unchanged.
- **Spacing for the reflection (same day)**: on Read, Review and Planned the content starts 12px lower (label 136 to 148, rows 158 to 170, tonight 170 to 182), so the reflection has room. Write keeps its spacing; the "Your note" label steps down with the rows as they open up for reading.
- **Spacing, round 2**: Write content 10px lower too (label 146, notes from 174), Read/Review label 156 and rows from 178. Planned: "Now" stays at 144, the first planned row moves to 192, so the present has a clear gap from what comes next. Everything still fits above the nav.

### Review list: even rhythm and one "when" column (2026-12-19)
- **Space under "Your note"**: the first row starts at 188 (was 178), a 30px clear gap under the label.
- **Even gaps**: rows used to sit on a fixed 54px grid, so a one-line row (no reason) left a 33px hole and a two-line row only 13px. Now every row is as tall as its content (21px, or 41px with a reason) and the gap between rows is always 18px. Read uses the same positions, so the reading cursor follows.
- **Right column**: times were Young Serif lilac, but "Tomorrow", "Friday", "2 parts" were Atkinson dust, so the column read as two systems. Now every row answers one question, "when", in one face and size (Young Serif 15). Colour carries the meaning: lilac for tonight, dust for later or skip.
  - "2 parts" was not a "when", so the row now shows its start time (17:45) and the split moved into the reason ("Split in 2: cook at 18:30").
  - Flag: day names in Young Serif stretch the type rule (serif = titles and numbers). Reasoning: the column is a single kind of info, a time slot, like the time column in the plan. Alternatives considered: keep words in Atkinson but match size and colour (still two faces side by side); add an icon for days (noise).

## 2026-12-19: Case study page for the interview (`/work/brain-dump`)

- **What**: a separate portfolio page for experiment 1, written for a hiring manager. The lab page (`/experiments/brain-dump`) stays as the working tool with every control. Both use the same phone (`BrainDumpPhone.tsx`: `useBrainDump` for the flow, `BrainDumpPhone` to draw it), so a fix to the prototype shows on both.
- **Why**: a hiring manager gives a page 30 to 60 seconds and wants three answers: what problem, what did you do (and your role), how do you think. The lab page was written for the builder: version numbers, dates, three modes, speed, A/B/C on top, and the "why" collapsed at the bottom.
- **Page order**: eyebrow "Motion study 01 · Ordex", title "Making an AI's plan traceable" (the feature name moved to the subtitle), a role line, a problem-led lede, the step list next to the sticky phone, then open sections: The problem, Why motion, Key decisions (4, each with what was rejected), Designed for ADHD, Calm for everyone (reduced motion), How I got here (a 5-step story: explore, real screen, self-critique, v2, craft), What I'd test next.
- **Controls**: Replay, Spec and "Without motion" only. Spec also plays at 0.5x ("look closely" mode), so no separate speed control. "Without motion" is kept as the single before and after, because switching motion off is the strongest argument. Reduced motion moved into its section as a "Play the reduced version" link. This goes against the control bar in CLAUDE.md on purpose: that bar is lab tooling.
- **Process without dates**: each step says what was decided and why, with numbers (7 reasons became 4, Place from about 4s to 2.5s). The A/B/C picker sits in step 1 so the explorations can be tried; version 1 is linked from step 2.
- **Honesty**: the role line and "What I'd test next" say the AI is scripted and nothing has been tested with users yet, plus how it would be validated (do people still re-check, time to confirm, use of Change, does it still help on day 10).
- **Index**: a "Case study" card first.
- **Fixes found while building**: the Spec button had no pressed look (now filled like the segment buttons, also on the lab page), and the phone screen could be scrolled out of place by focus (now `overflow: clip`).
- **Alternatives**: rewrite the lab page in place (loses the recording and comparison tools); keep all three modes (too much lab for a first impression).
- **Copy pass (same day)**: Zef found the first version hard to read and too long. Rewritten in plain words and short sentences, about 40% shorter. Nothing a hiring manager needs was cut: problem, role, why motion, 4 decisions (one still names a rejected alternative), ADHD and reduced motion, process, what to test next. Merged "Designed for ADHD" and "Calm for everyone" into one list; merged "Version 2" and "Craft" into one process step; dropped the persona paragraph down to one sentence. "Scripted" became "faked", "agency" became "control".

## 2026-12-19: Free time as an empty slot

- **Problem (Zef)**: "Free until 21:30" was only text, and it repeated what the timeline already says (the next row starts at 21:30). The point is that there is open time between tasks, and a line of small text is not scanned quickly enough to notice that.
- **What**: three cues that are seen, not read:
  - **Space**: the gap takes real height (44px instead of 30), so the list visibly opens up there.
  - **The timeline breaks into dots** through the gap: solid where something is planned, dotted where nothing is.
  - **An empty slot**: a dashed rounded outline in the text column, the shape of a row with nothing in it. The label says how long, "1 h 40 min free", not until when (the next time already says that).
- **Why**: for time blindness, empty time has to be visible before it is read. A dashed outline is a common "room for something" sign, and it's the one place a corner means something here: an open slot.
- **Alternatives considered**: height proportional to the duration (true to time, but 1 h 40 would push Later off the screen); a filled tinted band (reads as a card or an event, not as nothing); only the dotted line (too subtle on its own).
- **Fit**: Gym still sits above the nav once the toast hides. Only gaps of an hour or more get a slot, as before.

## 2026-12-19: The lab holds more than Ordex

- **What**: renamed to "Motion Lab". The index groups work by project: Ordex (own concept) and a fire alarm maintenance field app (client work). More projects can be added as new sections.
- **Why**: Zef wants one lab for all motion work, so the portfolio shows motion thinking across products, not one app.
- **Anonymity rule**: client work never names the client or product, in the UI, docs, file names or commits. Describe the product type and the problem only. Building, data and screens are made up.

## 2026-12-19: Motion study 02, disabling a group of sirens

- **What**: case study page `/work/disable-group` with a phone prototype. Flow: choose the group, read the consequences, hold to disable, sirens go quiet on a small building map, a banner stays until they are back on, one tap to turn back on.
- **Problem**: disabling sirens used to need a walk to the panel and a key code. The app makes it one tap, which is too easy for "these will not sound in a fire".
- **Patterns adapted from Benji Taylor's "Family Values"** (see `docs/motion-references.md`): tray that changes height per step; one button whose label keeps its shared word ("Disable group" to "Hold to disable"); objects that persist (the building map stays in the tray across steps, the row you changed is where the status changes).
- **Own decisions**: friction matches the risk (hold to disable, tap to enable); hold replaces the key code (one hand, gloves, nothing to remember); show what goes quiet instead of a sentence; the real risk is forgetting, so a banner that never hides plus an auto turn-on time (1, 2 or 4 h).
- **Hold**: 1200ms linear fill, not scaled by the speed control (user effort, not animation). Letting go early drains it in 220ms with a hint. Works with Space/Enter held. Fill is kept in reduced and static mode because it is information.
- **Visual (Field theme, `src/tokens/field.css`)**: near-black ground, faint violet top-left and blue bottom-right glow, dark blue buttons with a lighter blue edge, amber for disabled (matches fire panel convention, red reserved for fire), one family (Atkinson Hyperlegible Next, chosen for legibility in glare), 1.5px borders, 56px main buttons, all text above 7:1. Motion tokens are shared with Ordex; only colour and type change.
- **Alternatives considered**: double confirm (tap, then tap again) is easy to do on autopilot; typed code keeps the old friction but needs two hands and memory; slide to confirm works but is a cliché and harder with gloves on a phone held in one hand.

## 2026-12-19: Motion study 02, second pass

- **Zones, not floors**: fire alarm sites are split into zones, and not every building has floors. The building map became a small zone strip: six zones in one row, each siren an upright mark. The group's zones are lit, the rest stay quiet. Disabling flattens the marks and turns them amber, zone by zone (sound going down). Kept small on purpose: it supports the title, it doesn't compete with it.
- **Less text**: the consequence list (three lines with icons) became one short paragraph with only what is certain: they won't sound in a fire, and the panel shows a disablement. "Detectors keep working" was removed because it isn't confirmed. "Test mode is only available at the panel" was removed: engineers know.
- **End time picker**: 1/2/4 h chips replaced by an end-time stepper. The big number is the clock time ("Back on at 12:42"), the duration sits under it. Two 52px buttons move it in 30 minute steps, 30 min to 8 h, default 2 h. Only the digits that change roll, up for later, down for earlier. Keyboard follows the WAI-ARIA spinbutton pattern (arrows, Home, End).
  - **Why**: the question the engineer has is "when is it back?", so the answer is the clock time. Panel manuals show timed disablements exist (one family defaults to now + 3 h). Parking apps use wheels and sliders for end times, but those need precise swipes, which gloves make hard.
  - **Alternatives**: chips with end times ("Until 11:42 / 12:42 / 14:42"), a wheel, a slider. Chips limit choice; wheel and slider are hard with gloves.
- **Look, less generic**: Barlow replaces Atkinson Hyperlegible Next (based on road signs, made for reading at a glance, more industrial). One grouped list with hairlines instead of five bordered cards. Status only for exceptions: "All active" once at the top instead of "Active" on every row, an amber edge on the disabled row. Stronger violet and blue glow inside the screen, translucent surfaces so it shows through, fine grain. Primary button gets a lit top edge and a soft blue shadow.

## 2026-12-19: Motion study 02, third pass

- **Every group works**: one tappable row among plain rows looked broken. All five groups now open the same flow, with their own consequence ("won't detect a fire", "won't sound", "won't flash", "won't release their doors"). Several groups can be disabled at once: the banner then says "2 groups disabled", "First on at", and "Turn all on" opens one tray for all of them. Big groups show at most 8 marks per zone and the whole flatten sequence is capped at 0.9s, so 48 detectors don't take forever.
- **Counts say "devices"**: "Zones 1 to 6 · 48 devices". Device is the common English term across detectors, sirens, beacons and door holders. If the client's app uses another word (e.g. "elements"), match theirs.
- **Feels like a real app**: back link to "Sites", a three-tab bar (Building, Events, Job), a home indicator, and the content scrolls between status bar and tab bar. Only Building is built; the other tabs are plain labels, not buttons, so nothing looks clickable and does nothing.
  - **Why a tab bar here but not in Ordex**: Ordex avoids generic app anatomy on purpose (its look is the sky). A field tool is the opposite: engineers expect a plain, familiar frame, and the motion study reads as part of a real product.
- **Shorter case study**: merged "Why motion" into the problem, four decisions instead of eight, research as three bullets, field constraints as three bullets, three test questions. Kept what a recruiter scans for: problem, role, decisions with reasons, research, constraints, next steps.

## 2026-12-19: Motion study 03 direction, an AI scribe with traceable claims

- **What**: the third study is a clinical AI scribe. It listens to a consult and drafts the note; motion shows where every line of the note came from. Picked from four rough sketches in `docs/proposals/healthcare-sketches.html` (shift handover, medication change ripple, AI scribe, calm deterioration warning).
- **Problem**: the clinician signs the note and is responsible for it, but can't see which sentence came from what was said and which one the AI concluded on its own. So they either re-check everything (the time saving is gone) or trust it blindly (risk).
- **Why this one**: Zef found it the most interesting. It's the most current health AI product type, the motion has a clear job (provenance), and the "travel" moment reads at a glance in a demo.
- **Relation to the rest of the lab**: same principle as Ordex experiment 1 (motion makes AI decisions traceable), at much higher stakes. Framed as a thread through the lab: low stakes (your evening) vs high stakes (a medical record). Study 02 brings the "deliberate confirm" side.
- **Alternatives considered**: shift handover (most depth, but needs a closer look to appreciate), medication ripple (too close to study 02), calm warning (hardest to get right without feeling alarming). Kept as sketches; the handover "what changed" pattern could come back inside the scribe later.
- **Status**: own concept, not client work. Patients, clinicians and the AI are fictional and scripted.
- **First calls (Zef, 2026-12-19)**:
  - **Desktop, not phone**: a GP reviews and signs the note at their desk, next to the patient record. Transcript and note sit side by side, so the travel has room. Adds variety next to two phone studies.
  - **Travel happens once, after the consult**: during the consult the doctor's eyes stay on the patient; the screen stays quiet. Ending the consult writes the note in one short sequence. Rejected: live (pulls attention to the screen, the opposite of what a scribe is for) and on demand only (first impression is a flat note again).
  - **SOEP structure**: the Dutch GP note format (Subjectief, Objectief, Evaluatie, Plan). Lines travel into their section, so the motion also shows how the AI sorted what was said.
  - **Inferred lines must be checked before signing**: they look different (no travel, dashed edge) and the Sign button counts down what is left to check. Friction matches the risk, same principle as the hold in study 02. Rejected: marked only (relies on noticing), suggestions in a side panel (safest, but less automatic).

## 2026-12-19: Motion study 03, first flow sketch

- **What**: rough desktop sketch of the whole flow, `docs/proposals/scribe-sketch.html`. Neutral styling, fictional GP consult (headache), scripted AI. Three columns: patient record, transcript, SOEP note.
- **Flow**: consult (transcript hidden, only a calm counting clock) → End consult → the note writes itself: each heard fragment lights up in the transcript and travels into its SOEP line → two inferred lines arrive without travel, slower, dashed and warm → check: click a line to jump to its source, click a fragment to see its line, Accept or Edit the inferred ones while the Sign button counts down "2 to check" → Sign: the note shrinks into a new entry in the record.
- **Inferred examples chosen on purpose**: "Neurological exam: no abnormalities" made from the doctor saying only "Good." (a classic way scribes overstate an exam), and the diagnosis with its ICPC code (N02), concluded but never said. Inferred lines show what they are based on with a dashed underline in the transcript, not a highlight, so "based on" never looks like "said".
- **Known rough edges**: the writing sequence takes about 14s for 10 lines, too long for a demo; probably overlap the flights or group per section. Clinical wording not checked.

## 2026-12-19: Motion study 03, travel rebuilt (it felt wonky)

- **Why it felt off** (Zef: "could be more professional"): four things stacked up. The traveller was a different object (a yellow pill with a shadow, carrying the spoken words) that landed on a line with other words. It moved, stopped, then faded in a second beat. Every note line pushed the content down right before its flight, and both panels jumped when they scrolled. The highlight snapped on.
- **Fix, applied to the sketch**:
  - **One shared element (FLIP)**: the highlight itself lifts off the transcript, reshapes to the note line and lands exactly on it. The clinical wording fades in during the move. On landing the real line shows the same highlight, which then fades with the source highlight. One continuous 540ms ease-in-out, no second beat, no shadow.
  - **Reserved layout**: at End consult every line gets its place as a quiet bar the length of its text. Nothing shifts while words travel.
  - **One thing at a time**: both panels glide (eased, 360ms) to the pair first, then the words are marked, then they move.
  - **Highlight in fast, out slow**: 160ms in, 600ms out, so the eye is pulled to the start and released gently.
- **Alternative added to compare, "Thread"**: nothing moves. A thin line draws from the end of the spoken words to the note line (start dot, line, end dot, in reading direction), the line appears, the thread lets go. Clicking a line later draws the thread again and keeps it; inferred lines get a dashed thread. Calmer and more like a document linking evidence. Toggle "Link: Travel / Thread" in the sketch. Zef to choose.
- **Decision (Zef, 2026-12-19): Travel, not Thread.** The thread line sometimes crosses through transcript or note text, which hurts readability exactly where people need to read. Travel keeps the text clear and only moves the highlight. Thread stays in the sketch as a documented alternative.

## 2026-12-19: Motion study 03, visual direction: keep the sketch look

- **What (Zef)**: the sketch's look stays the direction, with small finishing only. Warm off-white paper, a slightly darker panel for the record, one teal accent for actions and "recording", warm amber only for inferred lines, soft yellow for "this was said". System sans for reading, a serif for titles and every number and time.
- **Sign without a counter**: "Sign note · 2 to check" removed. Zef: a counter in the button is a typical AI-product giveaway. Sign is simply disabled until the marked lines are checked; the hint next to it says "Check the marked lines before you sign", then "Ready to sign". The marked lines themselves are the to-do list. Becoming available is a colour change only, no bounce.
- **Finishing details**:
  - Disabled buttons use a quiet solid fill with legible text, not 45% opacity (reads as "not yet", not as broken).
  - End consult leaves the bar after the consult instead of sitting there disabled. Status has a still dot (teal while recording, grey after). No red, no pulse.
  - The doctor's name sits in the bar, so signing has an owner: "Signed and filed, Dr. S. Bakker, 09:58".
  - "Click a line to see where it was said" moved to the note header, where it stays while you review.
  - One face per kind of info: every number and time uses the serif with tabular figures, including the top bar ("42", "09:40") and the signed time, which were sans before.
  - Typographic quotes and apostrophes in all copy. Hover on clickable lines, press feedback on buttons, keyboard focus rings, lines reachable with Tab and opened with Enter. Thin scrollbars, highlight-coloured text selection.
- **Icons and button motion (final touch)**:
  - **Icons only where they say something the label doesn't**: microphone in the listening state, stop on End consult, pen on Sign note, check on Accept / Save / "Checked by you" / Signed, pencil on Edit, a filed-document icon on the signed state. One set (Lucide, ISC licence), 16px, 1.75 stroke, inheriting the text colour. Deliberately no AI sparkle icon on the draft or inferred lines.
  - **Buttons, very quiet**: hover shifts the fill one step (180ms), press sinks to 97% (140ms), colour and scale only, nothing changes position. Accept, Edit and the control bar get the same treatment at a lighter weight.
  - **Checks draw themselves once** (280ms) on "Checked by you", Signed and the filed icon: a small confirmation that the action landed (feedback), not decoration.
- **Stop icon and recording pulse (Zef)**:
  - The outlined rounded square on End consult read as a placeholder that didn't render. Now a smaller filled square: the media "stop" everyone recognises.
  - The recording dot gets a very soft "breathe": a faint ring grows out of the dot and fades every 2.4s (35% opacity to 0, up to 2.6x). The dot itself never blinks or changes colour. It only runs while recording, and is off in Static mode and with prefers-reduced-motion. Why: a still dot doesn't say "this is live right now"; a slow halo does, without the urgency of blinking.
  - **End consult icon, second try**: a filled square still read as a rectangle, not as "stop". Now a microphone with a line through it (mic-off): ending the consult means the scribe stops listening, and it pairs with the mic in the listening panel, so the button visibly undoes what's happening. Alternative if it reads as "mute" instead of "end": a note-with-pen icon ("end and write the note").
  - **End consult icon, third try**: mic-off read as "mute", which isn't the action. Now a document with lines: End consult shows what you get, the note. It's the same document as the filed icon on the signed state, so the icons tell one story: document → checked document.
  - **End consult: no icon (Zef)**. Stop square, mic-off and document all said the wrong thing. The label is clear on its own, so the button has none.

## 2026-12-19: Motion study 03, case study page (`/work/ai-scribe`)

- **What**: the approved sketch as a lab page, same structure as studies 01 and 02: intro, step list, prototype, problem, four decisions, how I got here, built for the desk, what I'd test next. New project section on the index: "AI scribe for GPs, own concept".
- **Layout**: the prototype is a 1180 x 720 desktop, wider than the lab's 960px column. It breaks out to the viewport (up to 1180px, centred) and scales down to fit smaller screens. The steps run in a row above it with Replay / Spec / Without motion on the right, and the current step's explanation sits in one line under the row.
- **Build**: the sketch's choreography ported 1:1 to a typed engine (`src/experiments/scribe/scribeEngine.ts`) on the Web Animations API; React only mounts it and drives mode, speed and steps. Why not Motion layout animations: the travel is a FLIP between two different layouts (transcript and note) with measured rects, which is more exact this way. Measurements divide by the stage scale, so travel lands exactly when the prototype is scaled down.
- **Modes**: Animated, Without motion (static), Reduced (from prefers-reduced-motion or the link in the page): no travel, no glide, no shrink, no breathing dot; source and line light up together and the line fades in. Spec shows what moves at half speed. Step buttons jump: earlier steps happen instantly, the chosen step plays.
- **Theme**: "Clinic" (`src/tokens/clinic.css`), the sketch's palette as tokens, re-pointing the lab's Dusk variables like Field does. Fonts are still Georgia + system sans (see open questions).
- **Copy**: short and plain. Claims only what was done (four sketches compared, SOEP, two link styles tested). Nothing about other scribe products until that's checked.
