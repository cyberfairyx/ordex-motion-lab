// Proposal: polish pass on the sky header. Current and polished side by side, same hour, same text,
// at real size and at 2x. The hour slider shows that both still follow skyAt(hour).
import { useState } from 'react'
import { skyAt } from '../tokens'
import { Sun } from '../experiments/brain-dump/BrainDumpPhone'
import { SkyHeader, type SkyVariant } from '../experiments/brain-dump/SkyHeader'
import '../experiments/brain-dump/brain-dump.css'

const fmt = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`
const part = (h: number) => (h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 18 ? 'late afternoon' : h < 21 ? 'evening' : 'night')

function Text({ hour }: { hour: number }) {
  return (
    <div className="bd-sky-text">
      <span className="bd-sub">Thursday, {part(hour)}</span>
      <b className="bd-title">Your evening</b>
    </div>
  )
}

type Kind = 'now' | SkyVariant

function Frame({ hour, kind, zoom = 1 }: { hour: number; kind: Kind; zoom?: number }) {
  const sky = skyAt(hour)
  return (
    <div className="sp-frame" style={{ zoom, ['--sky-1' as string]: sky.top, ['--sky-2' as string]: sky.middle, ['--sky-3' as string]: sky.horizon, ['--sky-sun' as string]: sky.sun }}>
      <div className="bd-screen">
        {kind === 'now' ? (
          <div className="bd-sky">
            <Sun hour={hour} />
            <Text hour={hour} />
            <div className="bd-horizon" />
          </div>
        ) : (
          <SkyHeader hour={hour} variant={kind}><Text hour={hour} /></SkyHeader>
        )}
        <div className="sp-row"><span className="n">17:15</span><span>Email Sam<small>About Saturday · <span className="n">10</span> min</small></span></div>
      </div>
    </div>
  )
}

const options: [Kind, string, string][] = [
  ['now', 'Current', 'Blurred disc, glow over its edge, full-width line.'],
  ['clean', 'Clean', 'The polish pass: crisp disc, glint, warm spill, oklab colour. Base for the three below.'],
  ['haze', 'Haze', 'Three thin cloud strata cross the low sun, each lit along its lower edge. Depth, and the sun sits in the sky instead of on it.'],
  ['print', 'Print', 'Fine ink specks shade the lower half of the disc, like a risograph print. Ties the sun to the hand-drawn line illustrations.'],
  ['reflection', 'Reflection', 'As the sun nears the horizon, a rippled mirror image of it appears on the ground, like still water. Hidden while the sun is high. At night, haze drifts across the moon.'],
]

const shared = [
  ['Low sun', 'Close to the horizon the disc flattens a little, like a real sun through thick air.'],
  ['Moon', 'After sunset a crescent rises on the same arc, with the dark part faintly visible. Slide past 18:30 to see it.'],
  ['Path', 'The arc sits in the right part of the sky, so at midday the sun no longer goes behind the title.'],
]

export default function SkyProposal() {
  const [hour, setHour] = useState(17)
  const [look, setLook] = useState<Kind>('haze')
  return (
    <section>
      <style>{`
        .sp-controls { display: flex; align-items: center; gap: 16px; margin: 24px 0 8px; }
        .sp-controls input { width: 320px; accent-color: var(--c-sun); }
        .sp-controls b { font: 400 var(--fs-heading)/1 var(--font-serif); color: var(--c-sun); min-width: 3.2em; }
        .sp-grid { display: grid; grid-template-columns: repeat(auto-fill, 342px); gap: 40px 32px; margin-top: 32px; }
        .sp-grid h2, .sp-look h2 { margin: 0; font-size: var(--fs-heading); }
        .sp-grid p { margin: 4px 0 12px; color: var(--c-dust); font-size: 14px; min-height: 3.9em; }
        .sp-frame { width: 342px; height: 196px; }
        .sp-frame .bd-screen { border-radius: 32px 32px 0 0; }
        .sp-row { position: absolute; left: 24px; right: 24px; top: 146px; display: grid; grid-template-columns: 66px 1fr; color: var(--c-petal); font: 400 16px/1.3 var(--font-sans); }
        .sp-row small { display: block; color: var(--c-dust); font-size: 14px; }
        .sp-row .n { font-family: var(--font-serif); }
        .sp-row > .n { font-size: 17px; }
        .sp-look { margin-top: 56px; }
        .sp-tabs { display: flex; gap: 8px; margin: 12px 0 20px; }
        .sp-tabs button { height: 36px; padding: 0 14px; border-radius: 18px; border: 1px solid var(--c-rule); background: transparent; color: var(--c-mist); font: 400 15px/1 var(--font-sans); cursor: pointer; }
        .sp-tabs button[aria-pressed='true'] { background: var(--c-petal); color: var(--c-plum); border-color: var(--c-petal); }
        .sp-list { margin: 40px 0 0; padding: 0; list-style: none; max-width: 70ch; }
        .sp-list li { margin: 0 0 10px; color: var(--c-dust); }
        .sp-list b { color: var(--c-petal); font-weight: 400; font-family: var(--font-serif); margin-right: 8px; }
      `}</style>
      <p className="experiment-number">Proposal · Sky header</p>
      <h1>A sun with a bit more craft</h1>
      <p className="lede">Same hour for all. Each option adds one detail on top of the clean pass; they can also be combined.</p>
      <div className="sp-controls">
        <label htmlFor="sp-hour">Time of day</label>
        <input id="sp-hour" type="range" min={6} max={23.5} step={0.25} value={hour} onChange={(e) => setHour(+e.target.value)} />
        <b>{fmt(hour)}</b>
      </div>
      <div className="sp-grid">
        {options.map(([k, name, note]) => (
          <div key={k}><h2>{name}</h2><p>{note}</p><Frame hour={hour} kind={k} /></div>
        ))}
      </div>
      <div className="sp-look">
        <h2>Look closer, 2x</h2>
        <div className="sp-tabs" role="group" aria-label="Option">
          {options.map(([k, name]) => <button key={k} type="button" aria-pressed={look === k} onClick={() => setLook(k)}>{name}</button>)}
        </div>
        <Frame hour={hour} kind={look} zoom={2} />
      </div>
      <ul className="sp-list">
        {shared.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}
      </ul>
    </section>
  )
}
