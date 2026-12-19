// Ordex Dusk tokens for JS / Motion. Mirrors src/tokens/tokens.css (keep in sync).

export const color = {
  night: '#17101b',
  plum: '#21162a',
  raise: '#2b1f33',
  raise2: '#36283f',
  rule: '#35273c',
  clay: '#8a4d55',
  ember: '#d9876c',
  sun: '#f6bd94',
  petal: '#f1e6e9',
  mist: '#d8c3cb',
  dust: '#ad9aa9',
  lilac: '#a99be0',
  health: '#c98a9b',
} as const

/** Module dots: colour is only ever a small dot, never a fill. */
export const moduleColor = {
  planner: color.lilac,
  nutrition: color.ember,
  workouts: color.sun,
  progress: color.mist,
  health: color.health,
} as const

/** Durations in seconds (Motion's unit). Each has one job. */
export const duration = {
  instant: 0.14, // press feedback
  fast: 0.22, // small state changes, exits
  base: 0.56, // travel: next task rises, sun rises
  slow: 0.76, // narrative: sun sets on done
  ink: 1.1, // narrative: completion line draws
  warm: 0.9, // colour only: horizon warms near the end
} as const

export const stagger = 0.025

export const ease = {
  standard: [0.65, 0, 0.35, 1], // on-screen movement, drawing
  enter: [0.32, 0.72, 0, 1], // arriving, settles calmly
  exit: [0.23, 1, 0.32, 1], // leaving, responds instantly
} as const

/** Reduced motion: travel and narrative become short crossfades, no stagger. Feedback timing and colour cues stay. */
export const reduced = {
  duration: { ...duration, base: 0.18, slow: 0.18, ink: 0.18 },
  stagger: 0,
  // In reduced mode, animate opacity only: never x, y, scale or path drawing.
  allowTransform: false,
} as const

/** Sky colours through the day: [hour, top, middle, horizon, sun]. */
export const skyStops: ReadonlyArray<readonly [number, string, string, string, string]> = [
  [6, '#1c1426', '#3d2c4f', '#7c5a78', '#f3c9b8'],
  [8, '#2b2140', '#5d4670', '#c48e8a', '#ffd6b8'],
  [12, '#33284a', '#5f4d78', '#a9849c', '#fff0dc'],
  [16, '#2e2038', '#4d2f4f', '#9a5a5f', '#f8c9a0'],
  [19, '#24172c', '#3a2340', '#6e3d4c', '#f6bd94'],
  [21, '#18111f', '#261a2e', '#43293f', '#e9c2b0'],
  [23.5, '#100b14', '#170f1c', '#221728', '#e6dcef'],
]

const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const rgbToHex = (a: number[]) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

/** Sky colours for an hour (e.g. 18.75 = 18:45), interpolated between stops. */
export function skyAt(hour: number) {
  const h = Math.min(Math.max(hour, skyStops[0][0]), skyStops[skyStops.length - 1][0])
  const i = Math.max(1, skyStops.findIndex((s) => s[0] >= h))
  const a = skyStops[i - 1]
  const b = skyStops[i]
  const t = b[0] === a[0] ? 0 : (h - a[0]) / (b[0] - a[0])
  const mix = (k: 1 | 2 | 3 | 4) => rgbToHex(hexToRgb(a[k]).map((v, j) => v + (hexToRgb(b[k])[j] - v) * t))
  return { top: mix(1), middle: mix(2), horizon: mix(3), sun: mix(4) }
}
