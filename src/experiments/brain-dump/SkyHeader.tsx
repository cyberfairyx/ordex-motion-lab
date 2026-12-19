// Sky header, polish pass (proposal, see /proposals/sky). Same size and props as the current header so it can drop in.
// Static by itself: the sun's place is the time of day. Movement of the sun belongs to experiment 2.
// Variants add one crafted detail each, on top of the clean base:
//   haze: thin cloud strata cross the low sun, lit from below.
//   print: risograph-like stipple shades one side of the disc, like ink on paper.
//   reflection: near the horizon, a rippled mirror image of the sun appears on the ground, like still water;
//     at night the moon gets the haze strata.
import { useId, type ReactNode } from 'react'

export type SkyVariant = 'clean' | 'haze' | 'print' | 'reflection'

const W = 342
const R = 17 // sun radius
const MR = 12 // moon radius
const RISE = 7
const SET = 17.6 // about 17:35 in December
const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b)

/** The arc both sun and moon follow: right part of the sky, so it never sits behind the title. */
function arc(p: number, H: number) {
  return { x: W * (0.68 + 0.24 * p), y: H + 4 - Math.sin(p * Math.PI) * (H - 30) }
}

/** Where the sun is at an hour, and how much the horizon should glow because of it. */
export function sunAt(hour: number, H: number) {
  const p = clamp((hour - RISE) / (SET - RISE))
  let { x, y } = arc(p, H)
  // Before rise and after set the sun keeps sinking, so it really leaves the sky instead of parking on the edge.
  if (hour > SET) y += (hour - SET) * 60
  if (hour < RISE) y += (RISE - hour) * 60
  const low = clamp(1 - (H - y) / 64) // 1 when the sun touches the horizon: low sun, warm horizon
  const after = clamp(1 - (y - R - H) / 36) // afterglow fades out once the sun is gone
  // Refraction: near the horizon a real sun looks slightly flattened.
  const squash = 1 - 0.12 * clamp(1 - (H - y) / (R * 2))
  return { x, y, k: low * after, squash }
}

/** The moon takes the same arc through the night, from a bit after sunset to a bit before sunrise. */
export function moonAt(hour: number, H: number) {
  const t = hour < RISE ? hour + 24 : hour
  const q = (t - (SET + 0.6)) / (24 + RISE - 0.6 - (SET + 0.6))
  const { x, y } = arc(clamp(q), H)
  return { x, y, o: clamp(Math.min(q, 1 - q) * 8) } // fades in and out near its own horizon
}

export function SkyHeader({ hour, height: H = 116, variant = 'clean', children }: {
  hour: number; height?: number; variant?: SkyVariant; children?: ReactNode
}) {
  const id = useId().replace(/:/g, '') // unique gradient ids: several skies can share a page
  const u = (n: string) => `url(#${id}${n})`
  const { x, y, k, squash } = sunAt(hour, H)
  const m = moonAt(hour, H)
  const ry = R * squash
  const cy = y + (R - ry) // flatten from the bottom up, the top edge stays where it was
  // Reflection strength: zero while the sun is up high, fades in over the last 12px before its lower edge touches the horizon.
  const after = clamp(1 - (y - R - H) / 36)
  const rf = clamp(1 - (H - (y + R)) / 12) * after
  const RH = 24 // depth of the reflection below the horizon, short enough to end above the first row of content

  return (
    <div className="sky2" style={{ height: H }}>
      <div className="sky2-air">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" shapeRendering="geometricPrecision">
          <defs>
            {/* Warm band along the whole horizon, stronger as the sun gets lower. */}
            <linearGradient id={`${id}band`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.2 * k }} />
            </linearGradient>
            {/* Light scattered around the sun, wide and flat like a real low sun. */}
            <radialGradient id={`${id}scatter`}>
              <stop offset="0" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.42 * k + 0.08 }} />
              <stop offset="0.45" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.12 * k + 0.02 }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
            </radialGradient>
            {/* Glow sits behind the disc, never over it, so the disc keeps a clean edge. */}
            <radialGradient id={`${id}glow`}>
              <stop offset="0.3" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.26 }} />
              <stop offset="0.6" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.08 }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
            </radialGradient>
            {/* Disc: nearly flat colour with a hint of light at the top, slightly deeper rim. No blur, so the edge is crisp. */}
            <radialGradient id={`${id}disc`} cx="0.5" cy="0.36" r="0.66">
              <stop offset="0" style={{ stopColor: 'color-mix(in oklab, var(--sky-sun), #fff6ee 55%)' }} />
              <stop offset="0.5" style={{ stopColor: 'var(--sky-sun)' }} />
              <stop offset="1" style={{ stopColor: 'color-mix(in oklab, var(--sky-sun), #d9876c 30%)' }} />
            </radialGradient>
            <linearGradient id={`${id}glint`}>
              <stop offset="0" stopColor="#fff1e2" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff1e2" stopOpacity={0.75 * k} />
              <stop offset="1" stopColor="#fff1e2" stopOpacity="0" />
            </linearGradient>

            {/* Moon: a crescent cut by a second circle; the dark part stays faintly visible (earthshine). */}
            <mask id={`${id}crescent`} maskUnits="userSpaceOnUse">
              <circle cx={m.x} cy={m.y} r={MR} fill="#fff" />
              <circle cx={m.x + MR * 0.55} cy={m.y - MR * 0.3} r={MR * 0.92} fill="#000" />
            </mask>
            <radialGradient id={`${id}moonglow`}>
              <stop offset="0.3" stopColor="#efe3ea" stopOpacity="0.14" />
              <stop offset="1" stopColor="#efe3ea" stopOpacity="0" />
            </radialGradient>

            {/* Haze strata: dark in the middle, faded at both ends. */}
            <linearGradient id={`${id}stratum`}>
              <stop offset="0" style={{ stopColor: 'var(--sky-2)', stopOpacity: 0 }} />
              <stop offset="0.35" style={{ stopColor: 'var(--sky-2)', stopOpacity: 0.7 }} />
              <stop offset="0.65" style={{ stopColor: 'var(--sky-2)', stopOpacity: 0.7 }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-2)', stopOpacity: 0 }} />
            </linearGradient>
            <filter id={`${id}soft`} x="-5%" y="-200%" width="110%" height="500%">
              <feGaussianBlur stdDeviation="0.9 0.7" />
            </filter>
            <linearGradient id={`${id}moonlit`}>
              <stop offset="0" stopColor="#efe3ea" stopOpacity="0" />
              <stop offset="0.5" stopColor="#efe3ea" stopOpacity="0.3" />
              <stop offset="1" stopColor="#efe3ea" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${id}lit`}>
              <stop offset="0" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
              <stop offset="0.5" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.3 + 0.5 * k }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
            </linearGradient>

            {/* Print: noise thresholded against a diagonal gradient, so ink specks get denser towards the lower right, the side away from the light. */}
            <linearGradient id={`${id}shade`} x1="0.1" y1="0.05" x2="0.95" y2="0.7">
              <stop offset="0.35" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.72" />
            </linearGradient>
            <filter id={`${id}speck`} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" result="n" />
              <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na" />
              <feComposite in="na" in2="SourceAlpha" operator="arithmetic" k1="0" k2="7" k3="7" k4="-7.6" result="s" />
              <feFlood style={{ floodColor: 'color-mix(in oklab, var(--sky-sun), #8e4540 72%)' }} />
              <feComposite in2="s" operator="in" />
            </filter>
            <clipPath id={`${id}discclip`}>
              <ellipse cx={x} cy={cy} rx={R} ry={ry} />
            </clipPath>
          </defs>

          <rect x="0" y={H - 52} width={W} height="52" fill={u('band')} />
          <ellipse cx={x} cy={H} rx="250" ry="70" fill={u('scatter')} />

          {m.o > 0 && (
            <g opacity={m.o}>
              <circle cx={m.x} cy={m.y} r={MR * 3.2} fill={u('moonglow')} />
              <circle cx={m.x} cy={m.y} r={MR} fill="#efe3ea" opacity="0.07" />
              <circle cx={m.x} cy={m.y} r={MR} fill="#efe3ea" mask={u('crescent')} />
              {(variant === 'haze' || variant === 'reflection') && (
                // Night haze: soft strata drift across the moon, each lit on the edge that faces it.
                <g>
                  {[[m.y + 4, 3.5, 104, -2], [m.y - 6, 2, 70, 26], [m.y + 13, 1.5, 60, 14]].map(([sy, sh, sw, dx]) => (
                    <g key={sy}>
                      <rect x={m.x + dx - sw / 2} y={sy} width={sw} height={sh} rx={sh / 2} fill={u('stratum')} filter={u('soft')} />
                      <rect x={m.x + dx - sw * 0.35} y={sy < m.y ? sy + sh - 0.25 : sy - 0.5} width={sw * 0.7} height="0.75" fill={u('moonlit')} />
                    </g>
                  ))}
                </g>
              )}
              {variant === 'print' && (
                <g mask={u('crescent')}>
                  <rect x={m.x - MR} y={m.y - MR} width={MR * 2} height={MR * 2} fill={u('shade')} filter={u('speck')} opacity="0.35" />
                </g>
              )}
            </g>
          )}

          <circle cx={x} cy={cy} r={R * 3.4} fill={u('glow')} />
          <ellipse cx={x} cy={cy} rx={R} ry={ry} fill={u('disc')} />

          {variant === 'print' && (
            // Ink specks on the shaded side of the disc: a printed, hand-made surface instead of a smooth vector ball.
            <g clipPath={u('discclip')}>
              <rect x={x - R} y={cy - ry} width={R * 2} height={ry * 2} fill={u('shade')} filter={u('speck')} opacity="0.85" />
            </g>
          )}

          {variant === 'haze' && (
            // Three thin strata in front of the sun, each with a lit lower edge. Gradients only, no drawn clouds.
            <g>
              {/* Soft, uneven strata (blur is fine here: haze is soft, the disc behind it stays crisp). */}
              {[[H - 11, 4, 170, -26], [H - 20, 2.5, 96, 30], [H - 30, 1.5, 64, -4]].map(([sy, sh, sw, dx]) => (
                <g key={sy}>
                  <rect x={x + dx - sw / 2} y={sy} width={sw} height={sh} rx={sh / 2} fill={u('stratum')} filter={u('soft')} />
                  <rect x={x + dx - sw * 0.35} y={sy + sh - 0.25} width={sw * 0.7} height="0.75" fill={u('lit')} />
                </g>
              ))}
            </g>
          )}

          {/* Horizon: only a thin line of light near the sun, no full-width border. */}
          <rect x={x - 72} y={H - 1} width="144" height="1" fill={u('glint')} />
        </svg>
        {children}
      </div>
      {/* Spill: the ground just below the horizon catches a little of the low sun, so the edge reads as land, not a card. */}
      <div className="sky2-spill" style={{ ['--sx' as string]: `${x}px`, opacity: k }} />
      {variant === 'reflection' && rf > 0 && (
        // Reflection: a mirror image of the low sun on still water, broken up by ripples and fading downwards.
        // Appears only as the sun nears the horizon, the moment the day is ending.
        <svg className="sky2-reflect" viewBox={`0 0 ${W} ${RH}`} width={W} height={RH} aria-hidden="true" style={{ opacity: rf }}>
          <defs>
            <filter id={`${id}ripple`} x="-40%" y="-20%" width="180%" height="140%">
              {/* Wide, flat noise shifts the image sideways in thin bands: the wobble of water. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.03 0.55" numOctaves="2" seed="4" result="t" />
              <feDisplacementMap in="SourceGraphic" in2="t" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
              {/* A second, longer noise cuts it into slivers of uneven length, so it never reads as ruled lines. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.42" numOctaves="2" seed="11" result="b" />
              <feColorMatrix in="b" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  10 0 0 0 -4.6" result="bands" />
              <feComposite in="d" in2="bands" operator="in" />
            </filter>
            <linearGradient id={`${id}fade`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`${id}fademask`} maskUnits="userSpaceOnUse">
              <rect width={W} height={RH} fill={u('fade')} />
            </mask>
            <radialGradient id={`${id}column`}>
              <stop offset="0" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0.22 }} />
              <stop offset="1" style={{ stopColor: 'var(--sky-sun)', stopOpacity: 0 }} />
            </radialGradient>
          </defs>
          <g mask={u('fademask')}>
            {/* Soft column of light under the sun keeps the slivers together as one reflection. */}
            <ellipse cx={x} cy="0" rx={R * 1.5} ry={RH * 0.9} fill={u('column')} />
            <g filter={u('ripple')}>
              {/* Mirrored disc, a little squashed, as water shortens a reflection. */}
              <ellipse cx={x} cy={(H - cy) * 0.85} rx={R} ry={ry * 0.75} style={{ fill: 'var(--sky-sun)' }} opacity="0.85" />
              <ellipse cx={x} cy={RH * 0.45} rx={R * 0.7} ry={RH * 0.5} style={{ fill: 'var(--sky-sun)' }} opacity="0.35" />
            </g>
          </g>
        </svg>
      )}
    </div>
  )
}
