# Open questions

- **Dusk v4**: subtitles in Young Serif roman (no italic exists) OK? Does Dusk need a light daytime sibling, or is the time-of-day sky enough? Module dot colours final? Proposed 2026-12-18.
- **Type scale ratio**: 1.2 (minor third, calm) vs 1.25 (major third, more hierarchy).
- **Router at deploy**: keep BrowserRouter on Vercel, switch to HashRouter if GitHub Pages.
- **Experiment 1 Change sheet**: v2 offers Tonight / Later / Skip per item. Should moving something to tonight also let you pick the time, or is Ordex picking it fine?
- **Your own note**: v2 parks it under Later as "To sort" because the AI is scripted. Good enough for the demo, or script a few likely inputs?
- **Sequence step token**: the 25ms stagger token is for small UI groups. Experiment 1 v2 lifts items 120 to 180ms apart. Add a `sequence` token or keep it local?
- **Recipe sheet**: is protein the right single goal for every user, or should it follow the goal they set (protein for fitness, fibre or regular meals for others)? "See all nutrients" link or only via Food tab?
- **Start cooking**: could hand over to experiment 2 (time remaining) as the next task's sky. Worth linking the two in the demo?
