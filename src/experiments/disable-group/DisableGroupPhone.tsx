// Motion study 02: disabling a group of devices from the app (fire alarm maintenance, client anonymised).
// The problem: disabling devices used to need a walk to the panel and a key code. In the app it is one tap,
// which is too easy for something that means "these will not work in a real fire".
// The motion's job is to make the moment register: show what goes quiet, make confirming deliberate,
// and keep the disabled state visible afterwards so nobody forgets to turn it back on.
// Patterns adapted from Benji Taylor's "Family Values" essay: a tray that changes height per step,
// a button label that keeps its shared word, and objects that persist instead of being duplicated.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, type AnimationPlaybackControls } from 'motion/react'
import {
  BuildingsIcon, CaretLeftIcon, CaretRightIcon, CheckIcon, ClipboardTextIcon, ClockCounterClockwiseIcon,
  MinusIcon, PlusIcon, SpeakerSimpleSlashIcon,
} from '@phosphor-icons/react'
import { duration as D, ease as E, stagger as STAGGER } from '../../tokens'
import './disable-group.css'

export type Mode = 'animated' | 'static' | 'reduced'
/** Where the phone is. 'list' = overview, the rest are tray states. */
export type Stage = 'list' | 'group' | 'confirm' | 'enable'
/** Steps as the case study names them. */
export type Step = 'choose' | 'confirm' | 'disabled' | 'enable'

/** Hold length. Not scaled by the speed control: it is the user's effort, not an animation. */
export const HOLD_MS = 1200
/** Gap between devices going quiet: two stagger steps. 12 sirens take about 0.6s; bigger groups are capped. */
const MARK_GAP = STAGGER * 2
const MAX_SEQUENCE = 0.9

/** Turn-back-on time: set as an end time, in 30 minute steps, 30 min to 8 h. Panels default to a few hours. */
const STEP_MIN = 30
const MIN_MIN = 30
const MAX_MIN = 8 * 60
const DEFAULT_MIN = 120

export const spec: Record<Step, [string, string, string][]> = {
  choose: [
    ['Tray rises from the bottom', 'base 560ms', 'enter'],
  ],
  confirm: [
    ['Tray grows to fit the consequences', 'base 560ms', 'enter'],
    ['Button: "disable" stays, other words swap', 'fast 220ms', 'enter'],
    ['End time: only the digits that change roll', 'fast 220ms', 'enter'],
    ['Hold fill', '1200ms', 'linear'],
    ['Let go early: fill drains back', 'fast 220ms', 'exit'],
  ],
  disabled: [
    ['Device marks flatten and turn amber, one by one', 'fast 220ms + 50ms gap', 'standard'],
    ['Tray leaves', 'fast 220ms', 'exit'],
    ['Banner opens and pushes the list down', 'base 560ms', 'enter'],
    ['Row status changes in place', 'fast 220ms', 'enter'],
  ],
  enable: [
    ['A smaller tray: less to read, less risk', 'base 560ms', 'enter'],
    ['Device marks rise back, one by one', 'fast 220ms + 50ms gap', 'standard'],
    ['Banner closes', 'fast 220ms', 'exit'],
  ],
}

// Mock site: 6 zones. Each group lists how many devices it has per zone.
const ZONES = [1, 2, 3, 4, 5, 6]
interface Group {
  id: string
  name: string
  one: string // singular noun
  many: string // plural noun, lower case
  perZone: Record<number, number>
  /** What stops working, said once and plainly. Only what is certain. */
  effect: string
  back: string
}
const GROUPS: Group[] = [
  { id: 'det', name: 'Detectors', one: 'detector', many: 'detectors', perZone: { 1: 8, 2: 8, 3: 8, 4: 8, 5: 8, 6: 8 }, effect: "won't detect a fire", back: 'They will detect a fire again.' },
  { id: 's12', name: 'Sirens', one: 'siren', many: 'sirens', perZone: { 1: 4, 2: 4 }, effect: "won't sound in a fire", back: 'They will sound again in a fire.' },
  { id: 's35', name: 'Sirens', one: 'siren', many: 'sirens', perZone: { 3: 4, 4: 4, 5: 4 }, effect: "won't sound in a fire", back: 'They will sound again in a fire.' },
  { id: 'flash', name: 'Flash beacons', one: 'flash beacon', many: 'flash beacons', perZone: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }, effect: "won't flash in a fire", back: 'They will flash again in a fire.' },
  { id: 'door', name: 'Door holders', one: 'door holder', many: 'door holders', perZone: { 2: 5, 6: 5 }, effect: "won't release their doors in a fire", back: 'They will release their doors again in a fire.' },
]
/** The group the case study steps walk through. */
export const DEMO_GROUP = 's35'
const byId = (id: string) => GROUPS.find((g) => g.id === id)!
const countOf = (g: Group) => Object.values(g.perZone).reduce((a, b) => a + b, 0)
/** "Zones 3 to 5", "Zones 1 and 2", "Zones 2 and 6" */
function zonesText(g: Group, lower = false) {
  const z = Object.keys(g.perZone).map(Number)
  const word = lower ? 'zones' : 'Zones'
  if (z.length === 1) return `${lower ? 'zone' : 'Zone'} ${z[0]}`
  if (z.length === 2) return `${word} ${z[0]} and ${z[1]}`
  const consecutive = z.every((v, i) => i === 0 || v === z[i - 1] + 1)
  return consecutive ? `${word} ${z[0]} to ${z[z.length - 1]}` : `${word} ${z.join(', ')}`
}

const NOW = 10 * 60 + 42 // 10:42, in minutes
const clock = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
const span = (min: number) => (min % 60 === 0 ? `${min / 60} h` : min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`)

/** Numbers get the number style. */
function N({ children }: { children: string }) {
  return <>{children.split(/(\d[\d:]*)/).map((s, i) => (/^\d/.test(s) ? <span key={i} className="n">{s}</span> : s))}</>
}

export function useDisableGroup({ mode, speed }: { mode: Mode; speed: number }) {
  const [stage, setStage] = useState<Stage>('list')
  const [target, setTarget] = useState<string[]>([DEMO_GROUP]) // group(s) the tray is about
  const [disabled, setDisabled] = useState<Record<string, number>>({}) // group id → minutes until back on
  const [quiet, setQuiet] = useState(false) // the tray's marks: flattened (disabled) or not
  const [mins, setMins] = useState(DEFAULT_MIN)
  const [run, setRun] = useState(0)

  const anyOff = Object.keys(disabled).length > 0
  const step: Step = stage === 'enable' ? 'enable' : stage === 'confirm' ? 'confirm' : stage === 'list' && anyOff ? 'disabled' : 'choose'

  const restart = () => { setStage('list'); setTarget([DEMO_GROUP]); setDisabled({}); setQuiet(false); setMins(DEFAULT_MIN); setRun((r) => r + 1) }
  const goTo = (s: Step) => {
    setTarget([DEMO_GROUP]); setMins(DEFAULT_MIN)
    if (s === 'choose') { setDisabled({}); setQuiet(false); setStage('group') }
    if (s === 'confirm') { setDisabled({}); setQuiet(false); setStage('confirm') }
    if (s === 'disabled') { setDisabled({ [DEMO_GROUP]: DEFAULT_MIN }); setQuiet(true); setStage('list') }
    if (s === 'enable') { setDisabled({ [DEMO_GROUP]: DEFAULT_MIN }); setQuiet(true); setStage('enable') }
  }
  return { stage, setStage, target, setTarget, disabled, setDisabled, quiet, setQuiet, mins, setMins, run, step, mode, speed, restart, goTo }
}
export type DisableGroup = ReturnType<typeof useDisableGroup>

/** Timing helper: one place that applies mode and speed to the shared motion tokens. */
function timing(mode: Mode, speed: number) {
  const off = mode === 'static'
  const reduced = mode === 'reduced'
  const d = (k: keyof typeof D) => (off ? 0 : reduced ? Math.min(D[k], 0.18) : D[k] / speed)
  return { off, reduced, d, speed }
}
type Timing = ReturnType<typeof timing>
/** Gap between marks, so a whole group takes at most MAX_SEQUENCE seconds. */
const gapFor = (t: Timing, marks: number) => (t.off || t.reduced ? 0 : Math.min(MARK_GAP, MAX_SEQUENCE / Math.max(1, marks - 1)) / t.speed)
/** Marks drawn per zone are capped so big groups stay calm. */
const MAX_MARKS = 8
function marksPerZone(groups: Group[]) {
  const per: Record<number, number> = {}
  groups.forEach((g) => Object.entries(g.perZone).forEach(([z, n]) => { per[+z] = (per[+z] ?? 0) + n }))
  return Object.fromEntries(ZONES.map((z) => [z, Math.min(per[z] ?? 0, MAX_MARKS)])) as Record<number, number>
}

export function DisableGroupPhone({ fg }: { fg: DisableGroup }) {
  const { stage, setStage, target, setTarget, disabled, setDisabled, quiet, setQuiet, mins, setMins, run, mode, speed } = fg
  const t = timing(mode, speed)
  const open = stage !== 'list'
  const busy = useRef(false) // during the after-hold sequence the tray can't be dismissed
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const groups = target.map(byId)
  const offIds = Object.keys(disabled)
  const firstBack = offIds.length ? Math.min(...Object.values(disabled)) : 0

  const openGroup = (id: string) => {
    setTarget([id])
    setMins(DEFAULT_MIN)
    setQuiet(id in disabled)
    setStage(id in disabled ? 'enable' : 'group')
  }
  const openAllOff = () => { setTarget(offIds); setQuiet(true); setStage('enable') }

  // After the hold: the devices go quiet one by one inside the tray (you see exactly what you switched off),
  // then the tray leaves and the banner takes over as the lasting reminder.
  const afterMarks = (fn: () => void) => {
    busy.current = true
    const shown = Object.values(marksPerZone(groups)).reduce((a, b) => a + b, 0)
    const sequence = t.d('fast') + gapFor(t, shown) * (shown - 1) + t.d('fast')
    timer.current = window.setTimeout(() => { busy.current = false; fn() }, t.off ? 250 : sequence * 1000 + 150)
  }
  const onDisabled = () => {
    setQuiet(true)
    afterMarks(() => { setDisabled((d) => ({ ...d, ...Object.fromEntries(target.map((id) => [id, mins])) })); setStage('list') })
  }
  // Turning back on is the safe direction: one tap, same visible change in reverse, no hold.
  const onEnable = () => {
    setQuiet(false)
    afterMarks(() => {
      setDisabled((d) => Object.fromEntries(Object.entries(d).filter(([id]) => !target.includes(id))))
      setStage('list')
    })
  }

  return (
    <div className="fg-phone" key={run}>
      <div className="fg-screen">
        <div className="fg-status"><span className="n">{clock(NOW)}</span><span className="fg-status-r" aria-hidden><i /><i /><i /><i /></span></div>

        <div className="fg-scroll">
          <header className="fg-head">
            <span className="fg-back"><CaretLeftIcon size={16} weight="bold" aria-hidden />Sites</span>
            <p className="fg-eyebrow">Annual test</p>
            <h2>Office building B</h2>
            <p className="fg-conn"><span className="fg-dot" /><span>Panel <span className="n">1</span> · Connected</span></p>
          </header>

          {/* Banner: a disablement never hides. It stays above everything until the devices are back on.
              Orientation + feedback: the open banner pushes the list down, so the change is noticed, not just shown. */}
          <AnimatePresence initial={false}>
            {offIds.length > 0 && (
              <motion.div key="banner" className="fg-banner-wrap"
                initial={t.reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                animate={t.reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                exit={t.reduced ? { opacity: 0 } : { height: 0, opacity: 0, transition: { duration: t.d('fast'), ease: E.exit } }}
                transition={{ duration: t.d('base'), ease: E.enter }}>
                <div className="fg-banner" role="status">
                  <SpeakerSimpleSlashIcon size={22} weight="fill" aria-hidden />
                  <div>
                    <b><N>{offIds.length === 1 ? `${countOf(byId(offIds[0]))} ${byId(offIds[0]).many} disabled` : `${offIds.length} groups disabled`}</N></b>
                    <small>{offIds.length === 1 ? 'Back on at ' : 'First on at '}<span className="n">{clock(NOW + firstBack)}</span></small>
                  </div>
                  <button type="button" className="fg-btn fg-btn-sm" onClick={() => (offIds.length === 1 ? openGroup(offIds[0]) : openAllOff())}>
                    {offIds.length === 1 ? 'Turn on' : 'Turn all on'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <section className="fg-groups" aria-label="Groups">
            <div className="fg-groups-head">
              <h3>Groups</h3>
              {/* Only exceptions get a status. "Active" on every row is noise; one summary says it once. */}
              <span className={offIds.length ? 'fg-sum fg-sum-off' : 'fg-sum'}>{offIds.length ? <N>{`${offIds.length} disabled`}</N> : 'All active'}</span>
            </div>
            <ul className="fg-list">
              {GROUPS.map((g) => {
                const off = g.id in disabled
                return (
                  <li key={g.id}>
                    <button type="button" className="fg-row" data-off={off || undefined} onClick={() => openGroup(g.id)}>
                      <span className="fg-row-main">
                        <b>{g.name}</b>
                        <small><N>{`${zonesText(g)} · ${countOf(g)} devices`}</N></small>
                      </span>
                      {/* Status appears in place, on the row you changed: orientation, it is where you left it. */}
                      <AnimatePresence initial={false}>
                        {off && (
                          <motion.span key="off" className="fg-row-state"
                            initial={{ opacity: 0, x: t.reduced ? 0 : 8 }} animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, transition: { duration: t.d('fast'), ease: E.exit } }}
                            transition={{ duration: t.d('fast'), ease: E.enter, delay: t.d('fast') }}>
                            Disabled
                          </motion.span>
                        )}
                      </AnimatePresence>
                      <CaretRightIcon size={18} weight="bold" className="fg-row-caret" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        {/* Tab bar: the places a field app needs. Only Building is built in this study, so the others are not buttons. */}
        <nav className="fg-tabs" aria-label="Main">
          <span className="fg-tab" aria-current="page"><BuildingsIcon size={24} weight="fill" aria-hidden />Building</span>
          <span className="fg-tab"><ClockCounterClockwiseIcon size={24} aria-hidden />Events</span>
          <span className="fg-tab"><ClipboardTextIcon size={24} aria-hidden />Job</span>
        </nav>
        <span className="fg-home" aria-hidden />

        {/* Backdrop: dims the list so the tray is the only thing to read. */}
        <AnimatePresence>
          {open && (
            <motion.button key="backdrop" type="button" className="fg-backdrop" aria-label="Close"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: t.d('fast'), ease: E.exit } }}
              transition={{ duration: t.d('fast'), ease: E.standard }}
              onClick={() => { if (!busy.current) setStage('list') }} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {open && (
            <Tray key="tray" t={t} label={groups.map((g) => g.name).join(', ')}>
              <TrayContent key={target.join()} stage={stage} groups={groups} quiet={quiet} mins={mins} setMins={setMins} t={t} busy={busy}
                onDisable={() => setStage('confirm')} onDisabled={onDisabled} onEnable={onEnable}
                onClose={() => setStage('list')} />
            </Tray>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Floating tray. Its height follows the content: each step has its own height, so a step change is felt,
 *  not just read (Benji's dynamic tray). Transition: the tray stays, only what's inside changes. */
function Tray({ t, label, children }: { t: Timing; label: string; children: React.ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [h, setH] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <motion.div className="fg-tray" role="dialog" aria-modal="true" aria-label={label}
      initial={t.reduced ? { opacity: 0 } : { y: '110%' }}
      animate={t.reduced ? { opacity: 1, height: h } : { y: 0, height: h }}
      exit={t.reduced ? { opacity: 0, transition: { duration: t.d('fast') } } : { y: '110%', transition: { duration: t.d('fast'), ease: E.exit } }}
      transition={{ duration: t.d('base'), ease: E.enter, height: { duration: t.reduced ? 0 : t.d('base'), ease: E.enter } }}>
      <div ref={inner}>{children}</div>
    </motion.div>
  )
}

function TrayContent({ stage, groups, quiet, mins, setMins, t, busy, onDisable, onDisabled, onEnable, onClose }: {
  stage: Stage; groups: Group[]; quiet: boolean; mins: number; setMins: (m: number) => void; t: Timing
  busy: React.RefObject<boolean>
  onDisable: () => void; onDisabled: () => void; onEnable: () => void; onClose: () => void
}) {
  const fade = {
    initial: { opacity: 0, y: t.reduced ? 0 : 8 }, animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, transition: { duration: t.d('fast') * 0.6, ease: E.exit } },
    transition: { duration: t.d('fast'), ease: E.enter, delay: t.d('fast') * 0.5 },
  }
  const g = groups[0]
  const one = groups.length === 1
  const count = groups.reduce((a, x) => a + countOf(x), 0)
  return (
    <div className="fg-tray-in">
      <div className="fg-grabber" aria-hidden />
      {/* The zone strip persists across tray steps: one object, never a copy, so the user keeps their place. */}
      <Zones groups={groups} quiet={quiet} t={t} />

      <AnimatePresence mode="popLayout" initial={false}>
        {stage === 'group' && (
          <motion.div key="group" className="fg-tray-text" {...fade}>
            <h3>{g.name}</h3>
            <p><N>{`${zonesText(g)} · ${countOf(g)} ${countOf(g) === 1 ? g.one : g.many}`}</N></p>
          </motion.div>
        )}
        {stage === 'confirm' && (
          <motion.div key="confirm" className="fg-tray-text" {...fade}>
            <h3><N>{`Disable ${countOf(g)} ${g.many}?`}</N></h3>
            <p>They {g.effect} in <span className="fg-nowrap"><N>{zonesText(g, true)}</N></span>. The panel shows a disablement until they're back on.</p>
            <EndTime mins={mins} setMins={setMins} locked={quiet} t={t} />
          </motion.div>
        )}
        {stage === 'enable' && (
          <motion.div key="enable" className="fg-tray-text" {...fade}>
            <h3><N>{one ? `Turn ${count} ${g.many} back on?` : `Turn ${groups.length} groups back on?`}</N></h3>
            <p>{one ? g.back : 'They will all work again in a fire.'}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fg-tray-actions">
        {stage === 'enable'
          ? <button type="button" className="fg-btn fg-btn-primary" onClick={onEnable} disabled={!quiet}>
              {quiet ? 'Turn on' : <><CheckIcon size={20} weight="bold" aria-hidden />Back on</>}
            </button>
          : <PrimaryAction stage={stage} t={t} count={count} noun={g.many} onTap={onDisable} onComplete={onDisabled} />}
        <button type="button" className="fg-btn fg-btn-ghost" onClick={() => { if (!busy.current) onClose() }}>Cancel</button>
      </div>
    </div>
  )
}

/** Zone strip: one quiet row of zones, each device a small upright mark, like a sound level.
 *  Only the group's zones are lit, so you see what is included without reading.
 *  Feedback: when disabled, the marks flatten and turn amber, zone by zone (sound goes down).
 *  Big groups show at most 8 marks per zone, so the strip stays calm. Reduced motion: colour only. */
function Zones({ groups, quiet, t }: { groups: Group[]; quiet: boolean; t: Timing }) {
  const per = marksPerZone(groups)
  const gap = gapFor(t, Object.values(per).reduce((a, b) => a + b, 0))
  const total = groups.reduce((a, g) => a + countOf(g), 0)
  let i = 0
  return (
    <div className="fg-zones" role="img" aria-label={`${total} devices in ${groups.map((g) => zonesText(g, true)).join(' and ')}, ${quiet ? 'disabled' : 'active'}`}>
      {ZONES.map((z) => {
        const n = per[z]
        return (
          <div key={z} className="fg-zone" data-target={n > 0 || undefined} data-off={(n > 0 && quiet) || undefined}>
            <span className="fg-zone-marks" data-dense={n > 4 || undefined}>
              {Array.from({ length: n }, (_, k) => {
                const idx = i++
                return (
                  <motion.span key={k} className="fg-mark" initial={false}
                    animate={{ scaleY: quiet && !t.reduced ? 0.3 : 1, backgroundColor: quiet ? '#f2b544' : '#f4f6fb' }}
                    transition={{ duration: t.d('fast'), ease: E.standard, delay: idx * gap }} />
                )
              })}
            </span>
            <span className="fg-zone-n n">{z}</span>
          </div>
        )
      })}
    </div>
  )
}

/** Turn-back-on time, set as an end time. The clock time is the answer the engineer needs ("when is it back?"),
 *  so it is the big number; the duration is secondary. Big − and + buttons work with gloves, unlike a wheel.
 *  Keyboard: arrows step 30 min, Home and End jump to the limits (WAI-ARIA spinbutton). */
function EndTime({ mins, setMins, locked, t }: { mins: number; setMins: (m: number) => void; locked: boolean; t: Timing }) {
  const [dir, setDir] = useState(1)
  const set = (m: number) => {
    const next = Math.min(MAX_MIN, Math.max(MIN_MIN, m))
    if (next === mins || locked) return
    setDir(next > mins ? 1 : -1)
    setMins(next)
  }
  return (
    <div className="fg-end">
      <div className="fg-end-read" role="spinbutton" tabIndex={locked ? -1 : 0} aria-label="Back on at"
        aria-valuenow={mins} aria-valuemin={MIN_MIN} aria-valuemax={MAX_MIN}
        aria-valuetext={`${clock(NOW + mins)}, in ${span(mins)}`}
        onKeyDown={(e) => {
          const k = e.key
          if (k === 'ArrowUp' || k === 'ArrowRight') set(mins + STEP_MIN)
          else if (k === 'ArrowDown' || k === 'ArrowLeft') set(mins - STEP_MIN)
          else if (k === 'Home') set(MIN_MIN)
          else if (k === 'End') set(MAX_MIN)
          else return
          e.preventDefault()
        }}>
        <small>Back on at</small>
        <RollingTime text={clock(NOW + mins)} dir={dir} t={t} />
        <small>in <span className="n">{span(mins)}</span></small>
      </div>
      <div className="fg-end-btns">
        <button type="button" className="fg-step" aria-label="30 minutes earlier" disabled={locked || mins <= MIN_MIN} onClick={() => set(mins - STEP_MIN)}>
          <MinusIcon size={22} weight="bold" aria-hidden />
        </button>
        <button type="button" className="fg-step" aria-label="30 minutes later" disabled={locked || mins >= MAX_MIN} onClick={() => set(mins + STEP_MIN)}>
          <PlusIcon size={22} weight="bold" aria-hidden />
        </button>
      </div>
    </div>
  )
}

/** Only the digits that change roll, in the direction of the change (later rolls up, earlier rolls down).
 *  Feedback: you see the time move, and how much of it moved. Reduced motion: a crossfade per digit. */
function RollingTime({ text, dir, t }: { text: string; dir: number; t: Timing }) {
  const dy = t.reduced ? 0 : 14 * dir
  return (
    <span className="fg-roll n" aria-hidden>
      {text.split('').map((ch, i) => (
        <span key={i} className="fg-roll-slot">
          <AnimatePresence mode="popLayout" initial={false} custom={dy}>
            <motion.span key={ch} custom={dy}
              variants={{ in: (y: number) => ({ y, opacity: 0 }), show: { y: 0, opacity: 1 }, out: (y: number) => ({ y: -y, opacity: 0 }) }}
              initial="in" animate="show" exit="out"
              transition={{ duration: t.d('fast'), ease: E.enter }}>
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

/** One button that changes its mind. On the group step it is a tap ("Disable group").
 *  On the confirm step the same button becomes a hold ("Hold to disable"): the shared word stays put
 *  and only the new words swap in, so the change is noticed without a second, competing button.
 *  Holding replaces the old key code: a small, deliberate effort that a stray tap cannot do. */
function PrimaryAction({ stage, t, count, noun, onTap, onComplete }: {
  stage: Stage; t: Timing; count: number; noun: string; onTap: () => void; onComplete: () => void
}) {
  const hold = stage === 'confirm'
  const p = useMotionValue(0)
  const anim = useRef<AnimationPlaybackControls | null>(null)
  const [phase, setPhase] = useState<'idle' | 'holding' | 'early' | 'done'>('idle')

  const start = () => {
    if (!hold || phase === 'done') return
    setPhase('holding')
    anim.current?.stop()
    // Feedback: the fill is the progress of your hold. Kept in every mode, including reduced and static:
    // it is information, not decoration.
    anim.current = animate(p, 1, {
      duration: (HOLD_MS / 1000) * (1 - p.get()), ease: 'linear',
      onComplete: () => { setPhase('done'); onComplete() },
    })
  }
  const stop = () => {
    if (phase !== 'holding') return
    anim.current?.stop()
    setPhase('early')
    // Letting go early drains the fill quickly: nothing happened, try again.
    anim.current = animate(p, 0, { duration: D.fast, ease: E.exit })
  }

  const label = !hold ? 'Disable group' : phase === 'done' ? 'Disabled' : phase === 'holding' ? 'Keep holding to disable' : 'Hold to disable'
  return (
    <div className="fg-primary-wrap">
      <button type="button" className="fg-btn fg-btn-primary fg-hold" data-done={phase === 'done' || undefined}
        aria-label={hold ? `Press and hold to disable ${count} ${noun}` : undefined}
        onClick={hold ? undefined : onTap}
        onPointerDown={hold ? (e) => { e.currentTarget.setPointerCapture(e.pointerId); start() } : undefined}
        onPointerUp={hold ? stop : undefined} onPointerCancel={hold ? stop : undefined}
        onKeyDown={hold ? (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start() } } : undefined}
        onKeyUp={hold ? (e) => { if (e.key === ' ' || e.key === 'Enter') stop() } : undefined}
        onContextMenu={(e) => e.preventDefault()}>
        {hold && <motion.span className="fg-hold-fill" style={{ scaleX: p }} aria-hidden />}
        {phase === 'done' && <CheckIcon size={20} weight="bold" aria-hidden className="fg-hold-check" />}
        <MorphLabel text={label} t={t} />
      </button>
      <AnimatePresence initial={false}>
        {phase === 'early' && (
          <motion.small key="early" className="fg-hold-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: t.d('fast'), ease: E.standard }}>
            Hold until the bar is full
          </motion.small>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Word-level label morph. Words that exist in both labels keep their identity and slide to their new place;
 *  the rest fade in or out. Transition: the button is clearly the same button, with a new meaning.
 *  Reduced motion: a plain crossfade, no sliding. */
function MorphLabel({ text, t }: { text: string; t: Timing }) {
  const words = text.split(' ')
  return (
    <span className="fg-morph">
      <AnimatePresence mode="popLayout" initial={false}>
        {words.map((w) => (
          <motion.span key={w.toLowerCase()} layout={t.reduced || t.off ? false : 'position'}
            initial={{ opacity: 0, y: t.reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: t.reduced ? 0 : -8, transition: { duration: t.d('fast') * 0.7, ease: E.exit } }}
            transition={{ duration: t.d('fast'), ease: E.enter, layout: { duration: t.d('fast'), ease: E.standard } }}>
            {w}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  )
}
