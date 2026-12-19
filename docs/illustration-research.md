# Illustration research (2026-12-18)

Problem: generated line illustrations look simple, unconsidered, sometimes nonsensical. How do others get good illustrations, and what fits Ordex Dusk?

## Why generated line art looks amateur

- Models average. Without a fixed spec, style drifts between pieces ([Superside](https://www.superside.com/blog/scale-ai-illustration-generators)).
- Generated SVG is messy under the hood: extra anchor points, redundant shapes. It also misses optical corrections a person makes, like thinning horizontals slightly ([Lovart](https://www.lovart.ai/blog/ai-illustration-mistakes), vendor source).
- The bigger critique is sameness: the "illustration pack that ships with every AI tool" ([Built In](https://builtin.com/articles/ai-design-slop-era)). The fix is process and human editing, not a better prompt ([Venngage](https://venngage.com/blog/ai-slop-in-design/)).
- My own failure in v1 to v4: I drew each piece freehand in code with no brief (what object, what moment, what pose), no reference and no style spec. So each one was the first idea, drawn with the fewest curves.

## How brands do it: an illustration system with rules

Good brands write rules before drawing. Examples of real stroke rules:
- GitLab: all strokes 2px, specific caps and joins ([GitLab](https://design.gitlab.com/product-foundations/illustration)).
- IBM: at most four weights per illustration, line spacing at least the line weight ([IBM](https://www.ibm.com/design/language/illustration/line-style/design/)).
- ServiceNow: two stroke weights (2 and 3px), always rounded ([ServiceNow](https://horizon.servicenow.com/foundations/illustrations/creating-illustrations)).
- Airbus: two weights, thick is double the thin ([Airbus](https://www.brand.airbus.com/en/guidelines/imagery-and-audiovisual/illustration-guidelines)).
- General guides: [Toptal](https://www.toptal.com/designers/brand/brand-illustration-system), [RMCAD](https://www.rmcad.edu/blog/building-an-illustration-system-shapes-strokes-and-scale-rules/).

## Sources, ranked for this project

1. **Draw them yourself (recommended).** Ordex needs maybe 5 to 8 pieces. Draw on paper or iPad, trace in Figma as one continuous path. Most authentic for a portfolio, and you control path direction for the self-draw animation.
2. **Commission, then extend.** The Untold app commissioned a human illustrator and built a custom AI system on that work ([Creative Boom](https://www.creativeboom.com/state-of-play/i-questioned-twas-use-of-ai-illustration-in-a-branding-project-heres-their-fascinating-response/)).
3. **AI with a locked style, then clean up by hand.** Recraft generates real SVG and can learn a custom style from reference images ([MindStudio](https://www.mindstudio.ai/blog/recraft-v4-1-brand-design-logos-svg-assets), [Recraft](https://recraft.ai/blog/how-to-create-image-sets)). Reviews are mostly user/vendor, little independent design critique ([G2](https://www.g2.com/products/recraft/reviews)). Always redraw or simplify the paths in Figma after.
4. **Buy a continuous-line pack.** Getillustrations sells continuous-line packs with commercial licence, SVG ([collection](https://getillustrations.com/collection/continuous-line-illustrations-collection)). Icons8 has line styles ([Icons8](https://icons8.com/illustrations/styles/line)). Risk: recognisable stock, and subjects won't match Ordex moments.
5. **Free libraries** (unDraw, Open Doodles etc., [Muzli list](https://muz.li/blog/best-free-illustration-libraries-for-designers-2026/)). Avoid for a portfolio: widely recognised.

## Skills (unverified, check SKILL.md before installing)

- illustration-draw, brief to one SVG following a design system: `npx skills add https://github.com/Paldom/diagram-skills --skill illustration-draw` ([listing](https://skillselion.com/skills/paldom/diagram-skills/illustration-draw))
- svg-drawing, iterative: renders SVG to PNG so the agent can look and correct ([listing](https://smithery.ai/skills/possumworx/svg-drawing))
- svg-illustration ([listing](https://claudemarketplaces.com/skills/narumiruna/agent-skills/svg-illustration)), svg-art-designer ([listing](https://www.skills.sh/fernando-augustop/claude-skills/svg-art-designer))

A skill improves process (brief, render, look, fix), not taste. It won't make output hand-made.

## Animating them

- Our self-draw (stroke-dashoffset) needs one continuous path drawn in the right direction. Bought or AI art is usually many fragments and draws in a random order.
- Tools: SVGator (animated SVG, no runtime), Lottie (linear animation, apps), Rive (interactive, state machines) ([SVGator vs Lottie](https://www.svgator.com/blog/svg-vs-lottie), [Rive](https://rive.app/blog/rive-as-a-lottie-alternative), [LottieFiles](https://lottiefiles.com/blog/lottie-animations/lottiefiles-or-rive)). For this lab, plain SVG + our own code is enough once the paths are good.

## Proposed Dusk illustration spec (draft)

- One continuous stroke per drawing, round caps and joins, 2px at 120px size (scales with the drawing, never below 1.5px).
- One weight only. Petal colour on dark, sun colour only for the sun or a light source.
- Subjects come from the moment: a real object the user just finished with (bowl after cooking, shoe after a walk, closed book after reading).
- Slight hand wobble allowed, no perfect circles. Draw path order = reading order of the animation.
- Max 3 to 5 seconds of drawing at 1x, 0.9 to 1.2s in the UI.

## Decision for this project (2026-12-18)

No time to draw, no budget. Use free CC0 hand-drawn sets as a base and adapt them to the spec above:
- [Doodle Icons by Khushmeen](https://community-en.eagle.cool/resource/doodle-icons-khushmeen): 450+ hand-drawn objects, SVG, CC0. Main source for "moment" objects (bowl, shoe, book, moon).
- [Open Doodles](https://icons8.com/clipart/doodle/open-doodles): hand-drawn people scenes, CC0. Only if a moment needs a person.
- Not used: dddoodle (needs attribution), [Recraft free plan](https://www.recraft.ai/docs/plans-and-billing/free-plan) (images public, owned by Recraft, no commercial use).
Hand-drawing stays the plan for future projects with time.

## Test with Doodle Icons (2026-12-18)

- Source used: npm package `doodle-icons` 1.1.0 (a port of [Doodle Icons](https://khushmeen.com/icons.html) by Khushmeen Sidhu). The original Gumroad page says free for personal and commercial use, no attribution required; [CTAN](https://ctan.org/pkg/doodle-icons) lists the icons as CC0. We credit the author anyway in the case study.
- Picked: Cutlery (cook dinner), Flag (evening walk), Bookmark (read), Night (lights low), CoffeeCup1 (tea). The set has no bowl, shoe or book.
- Technique: the icons are filled outlines, not strokes, so a plain stroke-dashoffset draw doesn't work. Each drawing is revealed through a mask: its contours are sampled into polylines, inner edges are skipped, and a thick round-capped mask stroke travels along each contour in order. This keeps the original wobble and weight.
- Spec change: line weight now comes from the source set (heavier than the 2px draft), since that weight is part of what makes them read as hand-drawn.
- Test page: `docs/proposals/ink-test.html`.
