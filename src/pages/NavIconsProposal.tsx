// Proposal: one icon set for the Ordex nav. Each set is shown in the real dock, at real size and at 2x,
// with the same five subjects, so the comparison is only about the drawing.
import type { ComponentType, CSSProperties } from 'react'
import {
  SunHorizonIcon, ForkKnifeIcon, BarbellIcon, TrendUpIcon, HeartbeatIcon,
} from '@phosphor-icons/react'
import { Sunset, Utensils, Dumbbell, TrendingUp, HeartPulse } from 'lucide-react'
import { IconSunset2, IconToolsKitchen2, IconBarbell, IconTrendingUp, IconHeartbeat } from '@tabler/icons-react'
import '../experiments/brain-dump/brain-dump.css'

type Ic = ComponentType<{ size?: number; strokeWidth?: number; weight?: string; stroke?: number; style?: CSSProperties }>
interface Set { id: string; name: string; note: string; icons: Ic[]; props: Record<string, unknown>; kind: 'fill' | 'stroke'; sw?: number }

const labels = ['Plan', 'Food', 'Move', 'Progress', 'Health']

const sets: Set[] = [
  {
    id: 'phosphor', name: 'Phosphor, regular', note: 'Recommended. Rounded caps and joins, soft geometry, 1.5px at this size. Has a sun on the horizon for Plan, which is the Dusk idea in one glyph. 9,000+ icons, so Food, Move and future modules stay in one hand. MIT.',
    icons: [SunHorizonIcon, ForkKnifeIcon, BarbellIcon, TrendUpIcon, HeartbeatIcon] as Ic[], props: { size: 24, weight: 'regular' }, kind: 'fill',
  },
  {
    id: 'phosphor-light', name: 'Phosphor, light', note: 'Same drawings, thinner line (about 1.1px). Calmer, but gets faint on the plum ground at 24px.',
    icons: [SunHorizonIcon, ForkKnifeIcon, BarbellIcon, TrendUpIcon, HeartbeatIcon] as Ic[], props: { size: 24, weight: 'light' }, kind: 'fill',
  },
  {
    id: 'lucide', name: 'Lucide, 1.75px', note: 'Very consistent and widely used, so it reads a bit "default app". Sunset works for Plan. ISC.',
    icons: [Sunset, Utensils, Dumbbell, TrendingUp, HeartPulse] as Ic[], props: { size: 24, strokeWidth: 1.75 }, kind: 'stroke', sw: 1.75,
  },
  {
    id: 'tabler', name: 'Tabler, 1.5px', note: 'Clean and even, slightly more technical. Kitchen tools and barbell are a bit busy at this size. MIT.',
    icons: [IconSunset2, IconToolsKitchen2, IconBarbell, IconTrendingUp, IconHeartbeat] as Ic[], props: { size: 24, stroke: 1.5 }, kind: 'stroke', sw: 1.5,
  },
]

function Dock({ set, scale = 1 }: { set: Set; scale?: number }) {
  return (
    // Each set draws its own way (Phosphor fills shapes, Lucide and Tabler stroke lines), so the dock's own
    // stroke styling is switched off here and the set's native drawing is used.
    <div className={`ni-frame ni-${set.kind}`} style={{ width: 342 * scale, height: 68 * scale, ['--sw' as string]: set.sw }}>
      <nav className="bd-dock" style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: 342 }}>
        {set.icons.map((I, i) => (
          <a key={labels[i]} href="#" onClick={(e) => e.preventDefault()} aria-current={i === 0 ? 'page' : undefined}>
            <I {...set.props} />
            {labels[i]}
          </a>
        ))}
      </nav>
    </div>
  )
}

export default function NavIconsProposal() {
  return (
    <section>
      <style>{`
        .ni-set { margin-top: 48px; display: grid; grid-template-columns: 342px minmax(0, 1fr); gap: 40px; align-items: start; }
        .ni-frame { position: relative; overflow: hidden; border-radius: 0 0 20px 20px; background: var(--c-plum); }
        .ni-frame .bd-dock { top: 0; bottom: auto; }
        .ni-fill .bd-dock svg { fill: currentColor; stroke: none; }
        .ni-stroke .bd-dock svg { fill: none; stroke: currentColor; stroke-width: var(--sw); }
        .ni-set h2 { margin: 0; font-size: var(--fs-heading); }
        .ni-set p { margin: 8px 0 16px; color: var(--c-dust); font-size: 15px; max-width: 52ch; }
      `}</style>
      <p className="experiment-number">Proposal · Navigation icons</p>
      <h1>One icon set for the nav</h1>
      <p className="lede">Same five subjects in each set, shown in the real dock. Left at real size, right at 1.75x to judge the drawing.</p>
      {sets.map((s) => (
        <div className="ni-set" key={s.id}>
          <Dock set={s} />
          <div>
            <h2>{s.name}</h2>
            <p>{s.note}</p>
            <Dock set={s} scale={1.75} />
          </div>
        </div>
      ))}
    </section>
  )
}
