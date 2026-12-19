# Motion references and ideas to steal

Research done 2026-12-19. Who shows motion/UI work well, how they present it, and what we can take for Ordex Motion Lab.

Legend: **[read]** = page actually read during research. **[snippet]** = only search snippets seen. **[memory]** = known from before, not re-checked; verify before citing in the portfolio.

---

## 1. People and case studies worth studying

### Benji Taylor, "Family Values" (Family wallet) [read]
https://benji.org/family-values
- **What**: long essay on the design principles of Family (iOS crypto wallet): simplicity, fluidity, delight.
- **How it's presented**: every interaction is a phone clip with **1x and 0.5x** versions. Several **before/after pairs**: the same flow with and without motion. No durations or easings, all about the *why*.
- **Ideas**:
  - "Fly instead of teleport": tabs slide in the direction of the tab you tapped.
  - Trays change height step by step so you notice something changed.
  - Button label morphs through shared letters ("Continue" to "Confirm" keeps "Con"), so the change is noticed without shouting.
  - Objects persist across screens instead of being duplicated during a transition (one card, not a fade between two copies).
  - Entered values stay visible through the transition (amount stays on screen into the confirm step).
  - **Delight-Impact curve**: delight matters most on rarely used features; frequent features should just be fast.
- Related: Emil Kowalski recreated the Family tray system on the web, https://emil.kowal.ski/ui/family-tray-system [memory/linked from the essay].

### Rauno Freiberg, "Invisible Details of Interaction Design" [read]
https://rauno.me/craft/interaction-design (also his Craft section: https://rauno.me/craft)
- **What**: essay breaking down small interactions (iOS, Arc, Vercel) and why they feel right.
- **Ideas**:
  - **Frequency and novelty**: things you do often (command menu, context menu) get *no* open animation; repeated animation becomes a cognitive burden.
  - Destructive actions fire at gesture end, light ones during the gesture.
  - Physical metaphors (cards, pages) justify momentum and interruptibility.
- His Craft page is itself a model for an "experimental" portfolio section: small, focused, live pieces.

### Emil Kowalski (design engineer, Vercel/Linear, made Sonner and Vaul) [memory]
https://emilkowal.ski and course https://animations.dev
- Writes short articles per component (drawer, toast) with live demos inline. Strong on "you don't need animations" for frequent actions, and on interruptibility.
- Note: emilkowalski.com is a different person; his site is emilkowal.ski.

### Marco Hope, portfolio case study of his own site [read]
https://marcohope.com/work/portfolio
- Treats the reduced-motion version as a **deliberate alternate, not a stripped fallback**. Reports a hard number: 0 WCAG A/AA violations, axe-verified.
- Rule he states: a transition that doesn't clarify where you are gets cut. Same rule as ours.

### Taavi Varm, Dual Timer (EKA EVA Lab, 2026) [read]
https://evalab.artun.ee/dual-timer/
- Focus timer for ADHD/ASD users: current time and session timer side by side, fixed 5/15/30/45 min sessions, **positive-only feedback**.
- No motion, but a strong **research-backed case study**: ten principles, ~50 references. Good model for how to ground our time-blindness claims (experiment 2).

### Issara Willenskomer, "UX in Motion" 12 principles [snippet/memory]
https://www.toptal.com/designers/ux/motion-design-principles
- Classic vocabulary (easing, offset and delay, parenting, transformation, value change, masking, overlay, cloning, obscuration, parallax, dimension, dolly/zoom). Useful to name what experiment 1 does: "offset and delay" for the stagger, "transformation" for merge/split, "cloning" for split items.

### Google, "Making motion meaningful" + Material motion [snippet/memory]
https://design.google/library/making-motion-meaningful
- Container transform and shared-axis patterns. Container transform is the direct precedent for a dump item becoming a timeline slot.

---

## 2. ADHD / calm-time products (benchmark for experiment 2)

| Product | Approach | Take or avoid |
|---|---|---|
| **Tiimo** [snippet] | Colour-coded timeline, calm visuals, Apple Design Award finalist (inclusivity) 2024, iPhone App of the Year 2025 | Closest competitor; it's the bar for "calm planner". No public motion write-up found |
| **Timefall** [snippet] | Time as gently falling spheres; cites "soft fascination" (Attention Restoration Theory) | Supports our slow sun-set idea. Vendor claim, not research |
| **Beat Time Blindness** [snippet] | Screen goes green to amber to red, vibration intensifies | **Anti-example**: exactly the urgency we avoid |
| **ADHD Timer Collection** [snippet] | Linear horizontal day clock | Similar to our day timeline |
| **Headspace** [snippet] | Breathing circle expands/contracts in sync with guidance | Precedent for calm, slow, predictable motion |

---

## 3. Motion systems (benchmark for our tokens page)

- **IBM Carbon** [snippet]: separate standard / entrance / exit curves, each in a *productive* and *expressive* variant; duration scales with element size and distance. https://carbondesignsystem.com/elements/motion/overview/
- **Atlassian** [snippet]: semantic tokens that bundle duration + easing + property, e.g. `motion.popup.enter`. https://atlassian.design/foundations/motion
- **Shopify Polaris** [snippet]: duration-only scale, 100 to 350ms in 50ms steps. https://polaris-react.shopify.com/tokens/motion
- **Duolingo** [snippet]: "every animation should have a beat". https://lottiefiles.com/case-studies/duolingo

---

## 4. Ideas to steal, mapped to our experiments

Proposals only. Zef decides.

**Presentation (whole lab)**
1. **Before/after pairs** in each case study (Benji). We already have Static mode; record a short "static vs animated" clip pair per experiment for the portfolio page.
2. **0.5x clips next to 1x** (Benji). Our speed control already does this live; the recorded clips should show both.
3. **A "frequency" field in the spec overlay** (Rauno): "how often does the user see this?" makes the case for why the sun set gets 760ms but a press gets 140ms.
4. **Reduced motion framed as a designed alternate** (Marco Hope), with a measurable claim (axe check result) on the case study page.
5. **A research-backed principles list** for experiment 2 (Dual Timer), with a few real sources on time blindness.

**Experiment 1, brain dump**
6. **One object, never a copy** (Benji): the dump item must *be* the timeline item (shared layoutId), not a fade between two. That's what makes the AI traceable.
7. Name the moves with UX in Motion vocabulary in the spec overlay: stagger = offset and delay, merge = transformation, split = cloning.
8. **Keep the input visible during the transition** (Benji's send flow): the user's original wording could stay faintly attached to the slot it landed in.

**Experiment 2, time remaining**
9. **Soft fascination** (Timefall): slow, predictable motion is calming; supports the setting sun. Use Beat Time Blindness as the explicit "what we didn't do" contrast in the write-up.
10. **Label morph through shared letters** (Benji) for the handoff: e.g. "Now: Write report" to "Next: ..." changes only what differs.

**Experiment 3, ink drawing**
11. **Delight-Impact curve** (Benji): justifies drawing only on rare moments (goal finished, streak), never on every checkbox. Good framing line for the case study.

**Tokens**
12. **Semantic token names** (Atlassian) on top of our raw durations, e.g. `motion.item.travel`, `motion.sun.set`. Optional.
13. **Productive vs expressive** split (Carbon): our `standard/enter/exit` are productive; `slow/ink/warm` are effectively our expressive set. Could be shown that way on the token page.

---

## 5. Gaps
- No public write-up found on Tiimo's or Structured's motion. Worth looking at the apps directly.
- No direct example of motion used for **AI explainability**. That's a gap in what's out there, which makes experiment 1 a stronger portfolio angle.
- Jakub Krehel (jakub.kr) has relevant component recreations, but the Family page 404'd; browse the site manually.
