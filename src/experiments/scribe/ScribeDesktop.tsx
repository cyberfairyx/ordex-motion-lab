// React shell for motion study 03 (AI scribe). Mounts the engine, passes mode and speed,
// reports the current step to the case study, and scales the 1180px desktop down to fit the page.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createScribe, type Mode, type Scribe, type Step } from './scribeEngine'
import './scribe.css'

export type { Mode, Step }
export { spec } from './scribeEngine'

const W = 1180
const H = 720

export function useScribe({ mode, speed }: { mode: Mode; speed: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const engine = useRef<Scribe | null>(null)
  const first = useRef(true)
  const [step, setStep] = useState<Step>('consult')

  useEffect(() => {
    const e = createScribe(ref.current!, { mode, speed, onStep: setStep })
    engine.current = e
    e.start()
    return () => { e.destroy(); engine.current = null }
    // Mounted once; mode and speed are passed in below without rebuilding the engine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Changing mode or speed replays from the start, so the comparison is always like for like.
  useEffect(() => {
    if (first.current) { first.current = false; return }
    engine.current?.setOptions({ mode, speed })
    engine.current?.start()
  }, [mode, speed])

  return {
    ref, step, mode,
    restart: () => engine.current?.start(),
    goTo: (s: Step) => engine.current?.goTo(s),
  }
}
export type ScribeState = ReturnType<typeof useScribe>

export function ScribeDesktop({ sc }: { sc: ScribeState }) {
  const stage = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  // Fit the desktop to the page width. The engine measures in unscaled pixels, so travel stays exact.
  useLayoutEffect(() => {
    const el = stage.current!
    const fit = () => setS(Math.min(1, el.clientWidth / W))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="sc-stage" ref={stage} style={{ height: H * s }}>
      <div className="sc" ref={sc.ref} style={{ width: W, height: H, transform: s < 1 ? `scale(${s})` : undefined }}
        role="region" aria-label="AI scribe prototype" />
    </div>
  )
}
