# Open questions

- **Dusk v4**: subtitles in Young Serif roman (no italic exists) OK? Does Dusk need a light daytime sibling, or is the time-of-day sky enough? Module dot colours final? Proposed 2026-12-18.
- **Type scale ratio**: 1.2 (minor third, calm) vs 1.25 (major third, more hierarchy).
- **Router at deploy**: keep BrowserRouter on Vercel, switch to HashRouter if GitHub Pages.
- **Experiment 1 Change sheet**: v2 offers Tonight / Later / Skip per item. Should moving something to tonight also let you pick the time, or is Ordex picking it fine?
- **Your own note**: v2 parks it under Later as "To sort" because the AI is scripted. Good enough for the demo, or script a few likely inputs?
- **Sequence step token**: the 25ms stagger token is for small UI groups. Experiment 1 v2 lifts items 120 to 180ms apart. Add a `sequence` token or keep it local?
- **Recipe sheet**: is protein the right single goal for every user, or should it follow the goal they set (protein for fitness, fibre or regular meals for others)? "See all nutrients" link or only via Food tab?
- **Start cooking**: could hand over to experiment 2 (time remaining) as the next task's sky. Worth linking the two in the demo?
- **Study 02, compliance**: does a hold legally replace the key code for disablements, or do fire safety rules (e.g. NEN 2535 in NL) still require a code or role check? Check with the client team. Unsure.
- **Study 02, sunlight**: dark UIs are generally harder to read in direct sunlight than light ones, even with high contrast. Is dark mode the default, or should there be a daylight theme?
- **Study 02, hold length**: is 1200ms right, and does holding work with gloves? Needs testing with engineers.
- **Study 02, auto turn-on**: panels support timed disablements, but does the app's backend? What range and default does the client use (some panels default to 3 h)?
- **Study 02, door holders**: is "won't release their doors in a fire" the right consequence for disabled door holders? Unsure, check with the team.
- **Study 02, device term**: "devices" or the client's own word?
- **Study 02, zone numbers**: real sites use zone numbers plus names (e.g. "Zone 4, east wing"). Show names in the strip or only numbers?
- **Lab name**: "Motion Lab" is a placeholder. Add your name, or keep it neutral?
