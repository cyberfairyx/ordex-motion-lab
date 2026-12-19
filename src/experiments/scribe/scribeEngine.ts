// Motion study 03: an AI scribe for GP consults (own concept; fictional patient, scripted AI).
// The problem: the doctor signs the AI's note and is responsible for it, but can't see which sentence was
// said and which one the AI concluded on its own. So they re-check everything, or trust it blindly.
// The motion's job is provenance: every heard line travels from where it was said into its place in the note,
// lines nobody said look and arrive differently, and Sign waits until those are checked.
//
// Built as a small imperative engine on the Web Animations API, ported 1:1 from the approved sketch
// (docs/proposals/scribe-sketch.html). The travel is a FLIP between two different layouts (transcript and note),
// which is simpler and more exact with measured rects than with React layout animations.
// React (ScribeDesktop.tsx) only mounts it and drives mode, speed and the case study's steps.

export type Mode = 'animated' | 'static' | 'reduced'
/** Steps as the case study names them. */
export type Step = 'consult' | 'write' | 'check' | 'sign'

export interface ScribeOptions { mode: Mode; speed: number; onStep: (s: Step) => void }
export interface Scribe { start: () => void; goTo: (s: Step) => void; setOptions: (o: Partial<ScribeOptions>) => void; destroy: () => void }

/** What moves per step, for the case study's spec overlay: [what, duration, curve]. */
export const spec: Record<Step, [string, string, string][]> = {
  consult: [['Live dot: a faint ring grows and fades', '2400ms loop', 'enter']],
  write: [
    ['Both panels glide to the next pair', '360ms', 'ease-out'],
    ['Spoken words highlight', '160ms in, 600ms out', 'ease-out'],
    ['Highlight lifts off and becomes the note line', '540ms', 'ease-in-out'],
    ['Inferred line fades in, nothing travels', '640ms', 'ease-out'],
  ],
  check: [
    ['Click a line: transcript glides to its source', '360ms', 'ease-out'],
    ['Checked: dashed edge turns solid, a check draws', '280ms', 'standard'],
    ['Sign becomes available: colour only', '320ms', 'enter'],
  ],
  sign: [
    ['The note shrinks into its new record entry', '620ms', 'enter'],
    ['The entry tints, then settles', '1400ms', 'enter'],
  ],
}

/* ---------- the consult and the note (fictional, scripted) ---------- */
type Who = 'p' | 'd'
const TRANSCRIPT: [Who, string, string][] = [
  ['p', '00:12', `<span class="sc-frag" data-f="s1">I’ve had a headache for three days now. It presses on both sides.</span>`],
  ['d', '00:31', `Any nausea, or trouble with bright light?`],
  ['p', '00:35', `<span class="sc-frag" data-f="s2">No, none of that.</span> <span class="sc-frag" data-f="s3">It’s mostly at the end of the workday.</span>`],
  ['d', '01:02', `Are you taking anything for it?`],
  ['p', '01:05', `<span class="sc-frag" data-f="s4">Paracetamol, two in the morning. It helps a little.</span>`],
  ['d', '01:40', `Let me check your blood pressure. <span class="sc-frag" data-f="o1">128 over 82</span>, that’s fine.`],
  ['d', '02:10', `Follow my finger. And squeeze my hands. <span class="sc-frag" data-f="o2">Good.</span>`],
  ['d', '02:40', `<span class="sc-frag" data-f="e1">Nothing worrying. I think it’s the stress at work.</span>`],
  ['d', '03:05', `<span class="sc-frag" data-f="p1">Take paracetamol up to three times a day, one gram.</span> <span class="sc-frag" data-f="p2">And take regular breaks from the screen.</span>`],
  ['d', '03:20', `<span class="sc-frag" data-f="p3">If it isn’t better in two weeks, come back.</span>`],
]
interface LineData { f: string; t: string; inf?: string }
interface Line extends LineData { el: HTMLElement; done: boolean; edited: boolean }
/** SOEP: the Dutch GP note format (Subjectief, Objectief, Evaluatie, Plan). */
const NOTE: { k: string; name: string; lines: LineData[] }[] = [
  { k: 'S', name: 'Subjectief', lines: [
    { f: 's1', t: 'Headache for 3 days, bilateral, pressing.' },
    { f: 's2', t: 'No nausea, no photophobia.' },
    { f: 's3', t: 'Worse at the end of the workday.' },
    { f: 's4', t: 'Paracetamol 1 g in the morning, partial relief.' }] },
  { k: 'O', name: 'Objectief', lines: [
    { f: 'o1', t: 'BP 128/82.' },
    // Inferred on purpose: scribes are known to turn "Good." into a full exam finding.
    { f: 'o2', t: 'Neurological exam: no abnormalities.', inf: 'Based on “Good.” Which tests and what they showed was not said.' }] },
  { k: 'E', name: 'Evaluatie', lines: [
    { f: 'e1', t: 'Tension-type headache (N02).', inf: 'Concluded from the symptoms. Not said as a diagnosis.' }] },
  { k: 'P', name: 'Plan', lines: [
    { f: 'p1', t: 'Paracetamol 1 g, up to 3x daily.' },
    { f: 'p2', t: 'Regular breaks from screen work.' },
    { f: 'p3', t: 'Back in 2 weeks if no improvement.' }] },
]

/* ---------- icons: Lucide (ISC), one size and stroke, only where they add meaning ---------- */
const ICON = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  pen: '<path d="M12 20h9"/><path d="M16.38 3.62a1 1 0 0 1 3 3L7.37 18.64a2 2 0 0 1-.86.5l-2.87.84a.5.5 0 0 1-.62-.62l.84-2.87a2 2 0 0 1 .5-.86z"/>',
  check: '<path d="M20 6 9 17l-5-5" pathLength="1"/>',
  pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
  filed: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4" pathLength="1"/>',
}
const ic = (n: keyof typeof ICON, cls = '') => `<svg class="sc-ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`

const EASE = 'cubic-bezier(.2,.7,.2,1)' // arriving, settles calmly
const EXIT = 'cubic-bezier(.4,0,1,1)' // leaving, gets out of the way
const ON_SCREEN = 'cubic-bezier(.45,0,.2,1)' // ease-in-out: starts and ends on screen

export function createScribe(app: HTMLElement, opts: ScribeOptions): Scribe {
  let run = 0
  let timer = 0
  let instant = false // jump to a step without playing what comes before it
  let lines: Line[] = []

  /* ---------- timing: one place that applies mode and speed ---------- */
  const D = (ms: number) => (instant || opts.mode === 'static' ? 0 : opts.mode === 'reduced' ? Math.min(ms, 180) : ms / opts.speed)
  /** Travel, glide and shrink only happen in full motion. Reduced motion keeps short crossfades. */
  const moves = () => !instant && opts.mode === 'animated'
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, D(ms)))
  const anim = (el: Element, kf: Keyframe[], ms: number, o: { easing?: string; fill?: FillMode } = {}) =>
    el.animate(kf, { duration: D(ms), easing: o.easing ?? EASE, fill: o.fill ?? 'none' }).finished.then(() => {}, () => {})
  const $ = <T extends Element = HTMLElement>(s: string) => app.querySelector(s) as T
  const $$ = (s: string) => [...app.querySelectorAll<HTMLElement>(s)]
  const h = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement }

  /* ---------- geometry: the app may be scaled down to fit the page ---------- */
  const scale = () => app.getBoundingClientRect().width / app.offsetWidth || 1
  const box = (r: DOMRect) => {
    const a = app.getBoundingClientRect(), s = scale()
    return { x: (r.left - a.left) / s, y: (r.top - a.top) / s, w: r.width / s, h: r.height / s }
  }
  // Eased scroll: panels glide to the next item instead of jumping (transition: you keep your place).
  function glide(panel: HTMLElement, el: Element) {
    const s = scale(), b = panel.getBoundingClientRect(), r = el.getBoundingClientRect()
    if (r.top >= b.top + 24 * s && r.bottom <= b.bottom - 24 * s) return Promise.resolve()
    const max = panel.scrollHeight - panel.clientHeight
    const to = Math.max(0, Math.min(panel.scrollTop + (r.top - b.top) / s - panel.clientHeight / 3, max))
    const from = panel.scrollTop, dur = moves() ? D(360) : 0
    if (!dur) { panel.scrollTop = to; return Promise.resolve() }
    return new Promise<void>((res) => {
      const t0 = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur)
        panel.scrollTop = from + (to - from) * (1 - Math.pow(1 - p, 3))
        if (p < 1) requestAnimationFrame(step); else res()
      }
      requestAnimationFrame(step)
    })
  }

  /* ---------- step 1: consult ---------- */
  function build() {
    app.innerHTML = `
      <div class="sc-bar">
        <div class="sc-pt"><b>M. de Graaf</b><span>Female, <span class="n">42</span> · Consult <span class="n">09:40</span></span></div>
        <div class="sc-sp"></div>
        <span class="sc-state" id="sc-state"><i></i><span id="sc-stxt">Recording</span></span>
        <button type="button" class="sc-btn" id="sc-end">End consult</button>
        <span class="sc-who">Dr. S. Bakker</span>
      </div>
      <aside class="sc-journal">
        <div class="sc-sec">Record</div>
        <div id="sc-entries">
          <div class="sc-entry"><span class="sc-d n">12 Nov</span><br>Knee pain<span class="sc-c">L15</span></div>
          <div class="sc-entry"><span class="sc-d n">3 Sep</span><br>Flu vaccination</div>
          <div class="sc-entry"><span class="sc-d n">28 Mar</span><br>Repeat prescription</div>
        </div>
      </aside>
      <section class="sc-tr">
        <div class="sc-sec sc-head">Transcript</div>
        <div class="sc-tr-body" id="sc-trb">
          <div class="sc-listen" id="sc-listen"><div>${ic('mic', 'sc-big')}<br>Listening<div class="sc-clock n" id="sc-clock">03:31</div>
            <p>The transcript stays hidden during the consult, so your eyes stay on the patient.</p></div></div>
        </div>
      </section>
      <section class="sc-note">
        <div class="sc-sec sc-head sc-note-h"><span>Note · AI draft</span><span class="sc-how" id="sc-how" hidden>Click a line to see where it was said</span></div>
        <div class="sc-note-body" id="sc-nb"><div class="sc-paper" id="sc-paper">
          ${NOTE.map((s) => `<div class="sc-soep"><div class="sc-k">${s.k}<small>${s.name}</small></div>
            <div class="sc-lines" data-k="${s.k}"><div class="sc-empty"></div><div class="sc-empty sc-s"></div></div></div>`).join('')}
        </div></div>
        <div class="sc-foot">
          <span class="sc-hint" id="sc-hint">The note is written when the consult ends.</span>
          <button type="button" class="sc-btn" id="sc-sign" disabled>${ic('pen')}Sign note</button>
        </div>
      </section>`

    // A clock that counts while listening: you can see it's working without reading anything.
    let sec = 211
    timer = window.setInterval(() => {
      sec++
      const c = $('#sc-clock'); if (c) c.textContent = `${String((sec / 60) | 0).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
    }, 1000)
    const token = run
    $('#sc-end').onclick = () => { void write(() => token === run) }
  }

  // Status swaps in place with a short fade; the live dot stops once recording stops.
  function setState(text: string) {
    $('#sc-state').classList.add('sc-off')
    $('#sc-stxt').textContent = text
    anim($('#sc-stxt'), [{ opacity: 0 }, { opacity: 1 }], 200)
  }

  /* ---------- linking: line <-> fragment ---------- */
  const frag = (f: string) => $(`.sc-frag[data-f="${f}"]`)
  function clearLinks() {
    $$('.sc-frag.is-said,.sc-frag.is-basis').forEach((f) => f.classList.remove('is-said', 'is-basis'))
    $$('.sc-ln.is-on').forEach((l) => l.classList.remove('is-on'))
  }
  // Click a note line: the transcript glides to the moment it was said (orientation: where did the AI get this).
  // Inferred lines show what they're based on with a dashed underline, never the "said" highlight.
  function showSource(line: Line) {
    clearLinks()
    line.el.classList.add('is-on')
    const f = frag(line.f)
    f.classList.add(line.inf ? 'is-basis' : 'is-said')
    void glide($('#sc-trb'), f); void glide($('#sc-nb'), line.el)
  }
  // Click a fragment: the note shows what was made of it (the same link, read the other way).
  function showLine(f: string) {
    const line = lines.find((l) => l.f === f)
    if (line && !line.el.classList.contains('is-pending')) showSource(line)
  }

  /* ---------- step 2: the note writes itself ---------- */
  async function write(ok: () => boolean) {
    opts.onStep('write')
    clearInterval(timer)
    // The consult is over: End consult steps out of the bar instead of sitting there disabled.
    const end = $('#sc-end')
    void anim(end, [{ opacity: 1 }, { opacity: 0 }], 180, { easing: EXIT }).then(() => { end.hidden = true })
    setState('Writing note')
    $('#sc-hint').textContent = 'Writing the note from the consult…'

    // Listening gives way to the transcript (crossfade, the content swaps in place).
    const trb = $('#sc-trb'), nb = $('#sc-nb')
    await anim($('#sc-listen'), [{ opacity: 1 }, { opacity: 0 }], 220, { easing: EXIT })
    if (!ok()) return
    trb.innerHTML = TRANSCRIPT.map(([w, t, x]) =>
      `<div class="sc-msg sc-from-${w}"><div class="sc-meta"><span>${w === 'p' ? 'Patient' : 'Doctor'}</span><span class="n">${t}</span></div><div class="sc-txt">${x}</div></div>`).join('')
    $$('.sc-frag').forEach((f) => { f.onclick = () => showLine(f.dataset.f!) })

    // Every line gets its place up front, as a quiet bar the length of its text. The note's shape is known
    // before it fills, so nothing shifts while words travel (transition, no layout jumps).
    lines = []
    for (const sec of NOTE) {
      const box = $(`.sc-lines[data-k="${sec.k}"]`)
      box.innerHTML = ''
      for (const d of sec.lines) {
        const el = h(`<div class="sc-ln is-pending ${d.inf ? 'is-inf' : ''}" tabindex="0"><span class="sc-t">${d.t}</span>${d.inf
          ? `<div class="sc-inf-row"><span class="sc-why">${d.inf}</span><button type="button" class="sc-ok">${ic('check')}Accept</button><button type="button" class="sc-ed">${ic('pencil')}<span>Edit</span></button></div>` : ''}</div>`)
        const line: Line = { ...d, el, done: false, edited: false }
        el.onclick = (e) => {
          const t = el.querySelector<HTMLElement>('.sc-t')!
          if (el.classList.contains('is-pending') || (e.target as Element).closest('button') || t.isContentEditable) return
          showSource(line)
        }
        el.onkeydown = (e) => { if (e.key === 'Enter' && e.target === el) el.click() }
        if (d.inf) {
          el.querySelector<HTMLElement>('.sc-ok')!.onclick = () => check(line, false)
          el.querySelector<HTMLElement>('.sc-ed')!.onclick = () => check(line, true)
        }
        box.appendChild(el)
        lines.push(line)
      }
    }
    await Promise.all([anim(trb, [{ opacity: 0 }, { opacity: 1 }], 320), anim($('#sc-paper'), [{ opacity: 0.3 }, { opacity: 1 }], 320)])
    await wait(250)

    for (const line of lines) {
      if (!ok()) return
      clearLinks()
      if (line.inf) {
        // Inferred: nobody said this, so nothing travels. It fades in slower, dashed and warm, and asks to be checked.
        await glide(nb, line.el)
        line.el.classList.remove('is-pending')
        await anim(line.el, [{ opacity: 0 }, { opacity: 1 }], 640, { easing: 'ease-out' })
        await wait(180)
        continue
      }
      // Heard: both panels settle on the pair first, then the words are marked, then they move. One thing at a time.
      const f = frag(line.f)
      await Promise.all([glide(trb, f), glide(nb, line.el)])
      f.classList.add('is-said')
      await wait(200)
      if (!ok()) return
      await travel(f, line)
      f.classList.remove('is-said') // lets go slowly (CSS), together with the landed line
      await wait(60)
    }
    if (!ok()) return
    clearLinks()
    setState('Draft ready')
    const how = $('#sc-how'); how.hidden = false
    anim(how, [{ opacity: 0 }, { opacity: 1 }], 300)
    $('#sc-sign').onclick = () => { void sign() }
    updateSign()
    opts.onStep('check')
  }

  // Travel: one shared element. The highlight lifts off the transcript, reshapes to the note line and lands
  // exactly on it, while the clinical wording fades in on the way. One continuous move, no second beat.
  async function travel(f: HTMLElement, line: Line) {
    const t = line.el.querySelector<HTMLElement>('.sc-t')!
    if (!moves()) {
      // Reduced motion: no travel. The source and the line light up together and the line fades in.
      line.el.classList.remove('is-pending'); line.el.classList.add('is-landed')
      await anim(t, [{ opacity: 0 }, { opacity: 1 }], 180)
      await wait(240)
      line.el.classList.remove('is-landed')
      return
    }
    const a = box(f.getClientRects()[0]), b = box(t.getBoundingClientRect())
    const fly = h(`<div class="sc-morph"><div class="sc-mbg"></div><div class="sc-mtx">${line.t}</div></div>`)
    // Laid out where it ends, then started from where the words are (FLIP).
    Object.assign(fly.style, { left: b.x + 'px', top: b.y + 'px', width: Math.ceil(b.w) + 1 + 'px' })
    app.appendChild(fly)
    const ms = 540
    await Promise.all([
      anim(fly, [{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], ms, { easing: ON_SCREEN }),
      anim(fly.querySelector('.sc-mbg')!, [{ transform: `scale(${a.w / b.w},${a.h / fly.offsetHeight})` }, { transform: 'none' }], ms, { easing: ON_SCREEN }),
      anim(fly.querySelector('.sc-mtx')!, [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], ms, { easing: 'linear' }),
    ])
    line.el.classList.remove('is-pending')
    line.el.classList.add('is-landed') // same highlight as the traveller, so the hand-off can't be seen
    fly.remove()
    await wait(120)
    line.el.classList.remove('is-landed') // then it fades out (CSS)
  }

  /* ---------- step 3: check what the AI concluded ---------- */
  // A check that draws itself once: quiet confirmation that the action landed (feedback).
  const drawCheck = (p: Element | null) => p && anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 280, { easing: 'cubic-bezier(.3,0,.2,1)' })

  function check(line: Line, edit: boolean) {
    const t = line.el.querySelector<HTMLElement>('.sc-t')!
    if (edit && !t.isContentEditable) {
      t.contentEditable = 'true'; t.focus(); line.edited = true
      document.getSelection()?.selectAllChildren(t)
      line.el.querySelector('.sc-ed')!.innerHTML = `${ic('check')}<span>Save</span>`
      t.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); check(line, false) } }
      return
    }
    t.contentEditable = 'false'
    line.done = true
    // Checked: the warm, dashed edge becomes a solid one. Same line, now yours.
    const row = line.el.querySelector('.sc-inf-row')!
    void anim(row, [{ opacity: 1 }, { opacity: 0 }], 160, { easing: EXIT }).then(() => {
      const chk = h(`<div class="sc-chk">${ic('check')}${line.edited ? 'Edited and checked by you' : 'Checked by you'}</div>`)
      row.replaceWith(chk)
      drawCheck(chk.querySelector('path'))
    })
    line.el.classList.remove('is-inf', 'is-on')
    line.el.classList.add('is-checked')
    anim(line.el, [{ background: '#f6ead9' }, { background: 'rgba(246,234,217,0)' }], 600)
    updateSign()
  }

  // Sign stays disabled until every marked line is checked. No counter in the button (a typical AI-product tell):
  // the marked lines are the to-do list, and the hint says it once in plain words.
  function updateSign() {
    const n = lines.filter((l) => l.inf && !l.done).length
    const btn = $<HTMLButtonElement>('#sc-sign'), hint = $('#sc-hint')
    const text = n > 0 ? 'Check the marked lines before you sign.' : 'Ready to sign.'
    if (hint.textContent !== text) { hint.textContent = text; anim(hint, [{ opacity: 0 }, { opacity: 1 }], 220) }
    if (btn.disabled && n === 0) {
      btn.disabled = false
      // Becoming available is a colour change only: the button doesn't move or bounce.
      anim(btn, [{ background: '#e7e5df', color: '#8b9296' }, { background: '#2c6b66', color: '#fff' }], 320)
    }
    btn.disabled = n > 0
  }

  /* ---------- step 4: sign, the note goes into the record ---------- */
  async function sign() {
    const btn = $<HTMLButtonElement>('#sc-sign'); btn.disabled = true
    opts.onStep('sign')
    clearLinks()
    const entry = h(`<div class="sc-entry"><span class="sc-d n">19 Dec</span><br>Tension-type headache<span class="sc-c">N02</span></div>`)
    entry.style.visibility = 'hidden'
    $('#sc-entries').prepend(entry)
    const paper = $('#sc-paper')
    if (moves()) {
      // The whole note shrinks into its new line in the record (transition: it wasn't deleted, it was filed).
      await anim(entry, [{ height: '0px', opacity: 0 }, { height: entry.offsetHeight + 'px', opacity: 1 }], 300)
      const a = box(paper.getBoundingClientRect()), b = box(entry.getBoundingClientRect())
      await anim(paper, [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${b.x - a.x}px,${b.y - a.y}px) scale(${b.w / a.w})`, opacity: 0.15 },
      ], 620, { fill: 'forwards' })
    } else {
      await anim(paper, [{ opacity: 1 }, { opacity: 0 }], 180, { fill: 'forwards' })
    }
    entry.style.visibility = ''
    anim(entry, [{ background: '#dbeae6' }, { background: 'rgba(219,234,230,0)' }], 1400)
    $('#sc-nb').innerHTML = `<div class="sc-signed"><div>${ic('filed', 'sc-big')}<b>Signed and filed</b>Dr. S. Bakker, <span class="n">09:58</span>. It’s in the record on the left.</div></div>`
    $('#sc-how').hidden = true
    anim($('#sc-nb').firstElementChild!, [{ opacity: 0 }, { opacity: 1 }], 300)
    drawCheck($('.sc-signed .sc-ic path:last-child'))
    setState('Signed')
    $('#sc-hint').textContent = ''
    btn.innerHTML = `${ic('check')}Signed`
    drawCheck(btn.querySelector('path'))
  }

  /* ---------- control ---------- */
  function start() {
    run++
    clearInterval(timer)
    instant = false
    // CSS transitions follow the same timing (highlight fade, hover): 0 in static, short in reduced.
    app.style.setProperty('--k', String(opts.mode === 'static' ? 0 : opts.mode === 'reduced' ? 0.3 : 1 / opts.speed))
    app.classList.toggle('sc-still', opts.mode !== 'animated')
    lines = []
    build()
    opts.onStep('consult')
  }
  // Jump to a step: everything before it happens instantly, the step itself plays.
  async function goTo(s: Step) {
    start()
    if (s === 'consult') return
    const token = run, ok = () => token === run
    if (s === 'write') { void write(ok); return }
    instant = true
    await write(ok)
    instant = false
    if (!ok() || s === 'check') return
    await wait(500)
    if (!ok()) return
    instant = true
    lines.filter((l) => l.inf).forEach((l) => check(l, false))
    instant = false
    await wait(500)
    if (ok()) void sign()
  }
  return {
    start,
    goTo: (s) => { void goTo(s) },
    setOptions: (o) => { Object.assign(opts, o) },
    destroy: () => { run++; clearInterval(timer); app.innerHTML = '' },
  }
}
