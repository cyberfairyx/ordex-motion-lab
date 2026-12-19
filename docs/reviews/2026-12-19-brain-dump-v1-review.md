# Experiment 1, v1: critical review

> Status 2026-12-19: all findings applied in version 2. Version 1 is kept at /experiments/brain-dump/v1 (tag brain-dump-v1).

Review of the brain dump flow as it stands (A+C: write, read, review, place, planned). Nothing in the code has been changed. Everything below is a proposal for v2, waiting on Zef's review.

- **Skills used**: `improve-animations` (motion audit, Emil Kowalski's rules) and `make-interfaces-feel-better` (UI polish review). On top of that, a third lens neither skill covers: does this serve the use case and the ADHD persona.
- **How**: read all four files in `src/experiments/brain-dump/`, then played every step in the browser at 1x and 0.25x, jumped between steps, replayed Place from Planned, opened and closed the recipe, and ran Reduced mode.
- **Keeping v1**: nothing has changed yet, so v1 is safe. Before building v2, commit v1 (see "Decisions" at the end).

## The short version

The concept holds: the note becomes the plan in front of you, and the review step gives control back. The biggest problems are about **time and reading load**, which hit the ADHD persona hardest, not about style:

1. **It's slow, and you can't speed it up.** Read takes about 2.8s, Place about 3.6s. You can't tap through either. For someone with ADHD, waiting 6+ seconds every time they plan works against the whole point.
2. **The review asks you to read seven reasons.** Most say nothing new ("Winding down"). For this persona, reasons should only appear where Ordex did something you wouldn't expect: merging, splitting, moving to later.
3. **Text mid-travel is unreadable.** At 0.25x you can see "Groceries + cook dinner" and "Cook dinner" overlapping. This is the frame an interviewer pauses on.
4. **Reduced and Static no longer explain the merge and split.** Removing "2 notes merged" from the rows was right for the animated version, but it undid the earlier rule that Reduced must still say what changed.
5. **Dead controls.** "Change" and "Start cooking" do nothing. In a live demo, the interviewer will click them.

## 1. Does it serve the use case and the persona?

| # | Severity | Where | Observation | Proposal |
| --- | --- | --- | --- | --- |
| U1 | HIGH | Read + Place, whole flow | Read about 2.8s plus Place about 3.6s, and neither can be skipped. Planning happens once or twice a day, so it is "occasional" (animation allowed), but the length is tuned for a first viewing, not the tenth. ADHD users drop off during waits. | Any tap during Read or Place finishes the beat (everything snaps to its end state). Shorten Place (see M1). Optionally: the first time plays in full, later times play quicker. |
| U2 | HIGH | Review step, `data.ts:54-89` | Seven reasons of equal weight, in the order of your note. The ones that matter (merge, split, moved to later) get lost between obvious ones ("Winding down", "After dinner"). | Show a reason only on the 4 exceptions: the two Sam notes, groceries + cook, dentist, gym. Ordinary items just get their time. About half the reading. |
| U3 | MEDIUM | Reduced and Static modes | The plan rows no longer say what was merged or split. Reduced still shows the review step, but after "Add to my evening" a crossfade shows a different list with no link to your note. | In Reduced and Static only, keep a small cue on the changed rows ("from 2 notes", "1 of 2"). It costs nothing in the animated version. |
| U4 | MEDIUM | Planned | Time blindness: the plan shows start times but not the gaps. The 1.5 hours free between the walk and reading can't be seen. "Next in 15 min" is good, but it's the only felt sense of time. | Show only big gaps (an hour or more) as a quiet line, e.g. "free until 21:30", in dust. Not every gap: that would be noise. *Design call for Zef.* |
| U5 | MEDIUM | Review, `BrainDumpExplorations.tsx:330` | "Change" does nothing. Control is the main promise of the review step, and in an interview it will be clicked first. | Minimal version: tapping a row in review opens a small sheet with 2 or 3 alternatives ("Later tonight 20:45", "Tomorrow", "Leave it out"). Or, if there's no time, remove "Change" for now. |
| U6 | LOW | Write | The field is simulated: an interviewer can't type their own note. | Leave it scripted (the AI is faked anyway), but let a real typed note land at the bottom of the note, and later in "Later" as "Not sorted". Optional, nice to have. |
| U7 | LOW | Page shell, left column | CLAUDE.md asks for a spec overlay (what moves, duration, easing, function) and a case-study panel (problem, why motion, reduced behaviour). The spec list got lost in the flow rewrite. The A/B/C picker at the bottom reads as unfinished process. | Bring back a "Spec" toggle that labels the moving elements on the phone with duration and easing. Move A/B/C to a collapsed "Earlier explorations". |

## 2. Motion audit (`improve-animations`)

Recon: Motion 15 (shorthands are hardware-accelerated), tokens in `src/tokens` (`instant 140`, `fast 220`, `base 560`, `standard`/`enter`/`exit` curves), one keyframe track per row (`choreography.ts`). Personality: calm, slow, Sage. How often it plays: planning is occasional, the recipe sheet is occasional, the note's "+" press is the only frequent action.

| # | Severity | Category | Location | Finding | Fix summary |
| --- | --- | --- | --- | --- | --- |
| M1 | HIGH | Purpose and duration | `choreography.ts:44, 90` | Sequence step 340ms over 8 pieces, plus tuck-away, plus lift: about 3.6s total. Each item waits for the previous one to finish, so the top of the screen sits empty for seconds (seen at 0.25x). | Let flights overlap: step about 180ms with each flight still 560ms, so 2 or 3 items are in the air at once. You can still follow each one, and the total drops to about 2.3s. Combine with U1 (tap to finish). |
| M2 | HIGH | Cohesion (crossfade) | `choreography.ts:73` | The raw text and the tidy title crossfade across the whole flight, so two texts are half-visible together for most of the trip. Unreadable at any speed. | Swap the text at the start of the flight, in about 120ms, so the item travels as its new title. Mask the swap with `filter: blur(2px)`. The bullet fading already marks the moment it changes. |
| M3 | MEDIUM | Cohesion (meaning of colour) | `choreography.ts:91` | The "lift" tints the item sun. In Dusk, sun means *now* and *the main action*. Here several items look like "now" in turn, and "17:00 Now" is also sun. | Lift in lilac (the colour for "the rest of the day"). Keep sun for the now marker and the CTA only. |
| M4 | MEDIUM | Choreography | `BrainDumpExplorations.tsx:214, 489` | The nav rises 200ms into Place, right where the note pile sits and while items leave it: two motions competing in the same corner. | Bring the nav in after the last item lands, as the closing beat ("you're back in the app"). Or before the pile forms. Not during. |
| M5 | MEDIUM | Purpose | `choreography.ts:111, 158` | Read shows one line every 300ms on a fixed timer. It suggests the AI is "thinking", but the delay is made up. On the second use it feels slow. | Reasons on 4 lines only (U2) at about 180ms per step, so Read takes about 1.4s. Tap to finish. |
| M6 | MEDIUM | Missed causality | merge and split | The second Sam note fades into the Email row, but the row doesn't respond. Groceries and Cook dinner leave the same spot at almost the same time, so the split doesn't read as a split. | Merge: the Email row's second line ("About Saturday") appears at the moment the Sam note arrives, since that's where it came from. Split: Groceries lifts first, then 120ms later Cook dinner peels away from it. |
| M7 | LOW | Easing | `BrainDumpExplorations.tsx:156, 194` | Title and step crossfades use `standard` (ease-in-out) for things appearing and disappearing. | Use `enter` for appearing and `exit` for leaving (tokens already exist). |
| M8 | LOW | Easing / tokens | `BrainDumpExplorations.tsx:356` | The read highlight uses the built-in `'easeInOut'`, which is weak and outside the tokens. | Use the `standard` token. |
| M9 | LOW | Physicality | `BrainDumpExplorations.tsx:314` | The simulated "+" press scales to 0.86, beyond the 0.95 to 0.98 range for a press. | Scale to 0.94, `instant` 140ms, `exit` curve. |
| M10 | LOW | Duration | `BrainDumpExplorations.tsx` sheet | The recipe sheet enters in 560ms. The budget for drawers is up to 500ms. | 480ms, `enter` curve (already the iOS drawer curve). |

Cleared, no findings: performance (only transform, opacity and colour animate; no `transition: all`; Motion 15), hover gated to fine pointers, no `scale(0)`. Reduced motion exists for every element, but see U3 for what it loses.

## 3. UI polish (`make-interfaces-feel-better`, full mode)

| Category | Evidence inspected | Result |
| --- | --- | --- |
| Typography | Every step at 1x, row text, annotations, times | 2 findings |
| Surfaces | Rows, tags, sheet, dock, rules | 1 finding |
| Interactions | Buttons, Undo, rows, recipe, step list | 2 findings |
| Animations | See section 2 | Covered there |
| Feedback | Count, receipt, Undo | 1 finding |
| Icons | Dock, chevron, close, bullets | Clear |
| Performance | Code; no first-frame stall seen | Clear |

### Keep the target still

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | `BrainDumpExplorations.tsx:258` | "7 things" stays 7 while the pile empties during Place | Count down as items leave ("3 left"), then fade out | The count is the one honest progress signal in the pile; a frozen number contradicts what you see |

### Align what the eye sees

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | Review, `brain-dump.css:71-72` | Destinations use two looks in one column: lilac serif times ("17:15") and outlined pills ("Tomorrow") | One language: times in lilac serif, days in the same serif in dust, no pill in review (the pill comes back on the planned row) | Same kind of information, two visual languages; the pill draws more attention than the time it sits next to |
| LOW | Review, `data.ts:64` | "17:45, 18:30" squeezes against "groceries + cook dinner" | "2 parts" in the annotation, the times on the second line | The longest annotation is on the longest line |

### Give each edge a job / readability

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| LOW | `brain-dump.css:70` | Second lines at 13px dust | 14px, same colour | The details (what, how long) carry the plan; 13px dust on plum is the smallest text on screen and needs the most effort to read |

### Follow the action through every state

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | `BrainDumpExplorations.tsx:537` | "Start cooking" is a primary button that does nothing | Link it to experiment 2 (Cook dinner becomes the current sky), or make it secondary until it does | A sun-filled primary promises the main action on the sheet |
| LOW | `brain-dump.css:110` | Undo hit area 36px high | 44px min-height, same visual size | Touch target below the 44px minimum |
| LOW | `BrainDumpExplorations.tsx:126` | Undo jumps back to review instantly | Items travel back to the note (Place played in reverse, faster, `fast` timing) | Undo after a big visual change should show it being reversed, or the trust built by the forward motion is lost |

### Considered but rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| Rows | Module colour dots | Decided earlier: more colour noise for little gain (design-decisions, 2026-12-18) |
| Review order | Sort reasons by time | Keeping your note's order is deliberate: you recognise your own note before it gets rearranged |
| Read highlight | Remove it | It does real work (shows what Ordex is looking at); only its pace is the issue (M5) |
| Sheet | Full macros | Decided: one goal only, for focus |

## 4. Missed opportunities (additive)

1. **Undo in reverse** (above): the plan flowing back into the note.
2. **Merge and split causality** (M6): the two moments that most prove the AI isn't hiding anything.
3. **Now marker arrives last**: after everything lands, "Now, next in 15 min" settles in as the closing beat. That's the most useful sentence on the screen, and right now it shows up early, before there's a plan around it.

## 5. Verification

- Played Write, Read, Review, Place and Planned at 1x and 0.25x; jumped via the step list; replayed Place from Planned; opened and closed the recipe; Reduced mode crossfades.
- Seen at 0.25x: the mid-flight text overlap (M2), the sun lift on items still in the pile (M3), the empty top area during Place (M1), the count staying at 7 (Keep the target still).
- **Not verified**: keyboard-only pass (focus order checked in code only), real touch device, VoiceOver.

**Verdict**: Needs changes. Two motion HIGHs (M1, M2) and two persona HIGHs (U1, U2). None needs the visual direction changed.

## 6. Proposed v2, in order

1. Keep v1 safe (commit, see decisions).
2. **Pace and control**: tap to finish Read and Place (U1); overlapping flights (M1); faster Read on fewer lines (M5).
3. **Readable travel**: swap text at lift with a blur mask (M2); lift in lilac (M3).
4. **Less to read**: reasons only on the 4 exceptions (U2); one look for destinations in review.
5. **Causality**: merge arrival and staggered split (M6); count down in the pile.
6. **Order of the ending**: last item lands, then the now marker, then the nav (M4), then the receipt.
7. **Reduced and Static**: small "from 2 notes" / "1 of 2" cues (U3).
8. **Controls that work**: Change as a small alternatives sheet, or removed (U5); Undo in reverse; Start cooking linked or demoted.
9. Polish: easing tokens (M7, M8), press 0.94 (M9), sheet 480ms (M10), 14px second lines, Undo hit area.
10. Page shell: spec toggle back, A/B/C collapsed (U7).

## Decisions for Zef

- **Keep v1**: git commit of the current state (recommended), or also a viewable copy at `/experiments/brain-dump-v1`?
- **Change (U5)**: build the small alternatives sheet, or remove the button for now?
- **Free time in the plan (U4)**: show big gaps, or keep the plan as is?
- **Start cooking**: link to experiment 2 later, or demote it now?
