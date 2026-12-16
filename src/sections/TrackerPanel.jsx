import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { useInView, useReducedMotion } from '../hooks'
import { Glyph, Icon } from '../components/icons.jsx'

/* One screen, five stages. Every block is a single element for the whole loop: a loose note
   becomes a flow node, a wireframe block, then real UI. All tracks share one clock, so the
   scene can pause anywhere. Distances are in cqw (1 = 1% of the panel width). */

const steps = ['Discover', 'Flows', 'Wireframe', 'Design', 'Launch']

/* ---------- geometry ---------- */

// note: [centre x, centre y, width, height, tilt], node: [centre x, centre y], ui: [left, top, width, height]
const wide = {
  height: 74.07,
  node: [15.5, 8],
  frame: [14, 5, 72, 55.5],
  bar: 6,
  strip: [7, 86, 65.4],
  blocks: {
    home: { note: [21, 16.5, 22, 13, -5], node: [15, 23], ui: [18, 20.5, 29, 13.5] },
    photos: { note: [78, 21.5, 25, 21, 4], node: [72, 15], ui: [50, 19, 32, 22.5] },
    rooms: { note: [50, 15, 21, 13, 3], node: [41, 18], ui: [18, 45, 20, 12] },
    pay: { note: [76, 49.5, 20, 12.5, -4], node: [59.5, 50], ui: [62, 45, 20, 12] },
    book: { note: [47, 43, 21, 13, -3], node: [85, 44], ui: [18, 36, 14.5, 5.4] },
    dates: { note: [17, 44, 21, 13, 4], node: [34, 46], ui: [40, 45, 20, 12] },
  },
  edges: [
    ['home', 'rooms', 'across'], ['rooms', 'photos', 'across'], ['rooms', 'dates', 'down'],
    ['dates', 'pay', 'across'], ['pay', 'book', 'across'],
  ],
}

const compact = {
  height: 105,
  node: [33, 13],
  frame: [7, 5, 86, 84],
  bar: 10.5,
  strip: [2, 96, 93.5],
  blocks: {
    home: { note: [25, 16, 38, 20, -5], node: [25, 18], ui: [13, 20, 74, 9] },
    photos: { note: [74, 44, 40, 30, 3], node: [25, 47], ui: [13, 46, 74, 23.5] },
    rooms: { note: [73, 15, 37, 19, 4], node: [75, 15], ui: [13, 73.5, 23.4, 11.5] },
    pay: { note: [73, 76, 35, 18, -4], node: [75, 77], ui: [63.6, 73.5, 23.4, 11.5] },
    book: { note: [27, 74, 37, 19, -3], node: [25, 74], ui: [13, 32, 31, 10] },
    dates: { note: [25, 45, 36, 19, 4], node: [74, 46], ui: [38.3, 73.5, 23.4, 11.5] },
  },
  edges: [
    ['home', 'rooms', 'across'], ['home', 'photos', 'down'], ['rooms', 'dates', 'down'],
    ['dates', 'pay', 'down'], ['pay', 'book', 'back'],
  ],
}

const u = (n) => `${+n.toFixed(3)}cqw`
const box = (x, y, w, h) => ({ left: u(x), top: u(y), width: u(w), height: u(h) })
const centre = ([x, y, w, h]) => [x + w / 2, y + h / 2]
const at = ([x, y], dx = 0, dy = 0) => `${u(x + dx)} ${u(y + dy)}`

/** The painted area of a block, a little larger than its biggest pose so springs can overshoot. */
const bounds = ({ note, ui }, node) => [Math.max(note[2], node[0], ui[2]) + 3, Math.max(note[3], node[1], ui[3]) + 3]

function edgePath({ blocks, node: [w, h] }, [from, to, way]) {
  const [ax, ay] = blocks[from].node
  const [bx, by] = blocks[to].node
  if (way === 'down') {
    const [y1, y2] = [ay + h / 2, by - h / 2]
    const mid = (y1 + y2) / 2
    return `M${ax} ${y1}C${ax} ${mid} ${bx} ${mid} ${bx} ${y2}`
  }
  const side = way === 'back' ? -w / 2 : w / 2
  const [x1, x2] = [ax + side, bx - side]
  const mid = (x1 + x2) / 2
  return `M${x1} ${ay}C${mid} ${ay} ${mid} ${by} ${x2} ${by}`
}

/* ---------- easing ---------- */

/** A damped spring sampled into `linear()`. Higher `swing` overshoots more. */
function spring(swing) {
  if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) return 'cubic-bezier(0.2, 0.7, 0.15, 1)'
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40
    return i === 40 ? 1 : +(1 - Math.exp(-6.4 * t) * (Math.cos(swing * t) + (6.4 / swing) * Math.sin(swing * t))).toFixed(4)
  })
  return `linear(${points.join(', ')})`
}

const soft = spring(4)
const settle = spring(6.5)
const pop = spring(9.5)
const glide = 'cubic-bezier(0.5, 0, 0.15, 1)'
const arc = 'cubic-bezier(0.25, 0.1, 0.35, 1)'
const pull = 'cubic-bezier(0.5, 0, 0.25, 1)'
const spread = 'cubic-bezier(0.4, 0.1, 0.5, 1)'
const sway = 'ease-in-out'

/* ---------- timeline, in seconds ---------- */

const GRAB = 2
const FLOWS = 3.3
const WIREFRAME = 8.1
const DRAWN = 9.2
const DESIGN = 12.2
const ASK = 13.9
const FIX = 15.9
const APPROVE = 16.8
const LAUNCH = 18.9
const BOOK = 21
const LEAVE = 23.2
const TOTAL = 25
const STILL = 23.1

// when each block gathers into the flow, drops into the frame and floats off again
const cues = {
  home: [3.34, 9.22, 23.3],
  rooms: [3.22, 9.4, 23.42],
  photos: [3.5, 9.3, 23.2],
  dates: [FLOWS, 9.48, 23.48],
  pay: [3.42, 9.57, 23.36],
  book: [3.62, 9.36, 23.26],
}
// when the walkthrough reaches each block, following the edges
const visits = { home: 5.5, rooms: 6.05, photos: 6.7, dates: 6.75, pay: 7.25, book: 7.75 }
const pulses = [[5.55, 0.5], [6.15, 0.55], [6.15, 0.6], [6.75, 0.5], [7.25, 0.5]]

/** Each track is [element, property, first value, ...[start, duration, next value, easing]]. */
function tracks(view) {
  const { blocks, node, frame, strip } = view
  const [fx, fy, fw, fh] = frame
  const list = []
  const add = (...track) => list.push(track)

  const photo = centre(blocks.photos.ui)
  const button = centre(blocks.book.ui)
  const paintAt = [photo[0] - 7, photo[1] + 2]
  const pressAt = [button[0] + 3, button[1] + 1]
  const publishAt = [fx + fw - (view === wide ? 5.5 : 10), fy + view.bar / 2 + 0.8]
  const wave = ([x, y], r) => `circle(${u(r)} at ${u(x)} ${u(y)})`

  Object.entries(blocks).forEach(([id, pose], i) => {
    const [gather, drop, leave] = cues[id]
    const [bw, bh] = bounds(pose, node)
    const middle = centre(pose.ui)
    const local = ([x, y]) => [x - middle[0] + bw / 2, y - middle[1] + bh / 2]
    const clip = (w, h) => `inset(${u((bh - h) / 2)} ${u((bw - w) / 2)} round 4px)`
    const tilt = `${pose.note[4]}deg`
    const held = id === 'dates'

    add(id, 'translate', at(pose.note),
      held ? [GRAB + 0.35, 0.9, at(pose.node), pull] : [gather, 1, at(pose.node), settle],
      [drop, 0.95, at(middle), settle], [leave, 1.45, at(pose.note), soft])
    add(id, 'rotate', tilt,
      ...(held
        ? [[GRAB, 0.25, '1deg', arc], [GRAB + 0.35, 0.5, '7deg', arc], [GRAB + 0.85, 0.4, '2deg', arc], [FLOWS, 0.8, '0deg', pop]]
        : [[gather, 0.9, '0deg', settle]]),
      [leave, 1.5, tilt, settle])

    const bump = visits[id]
    const presses = id === 'book'
      ? [[FIX, 0.12, '0.93', arc], [FIX + 0.12, 0.75, '1', pop], [BOOK, 0.12, '0.94', arc], [BOOK + 0.12, 0.7, '1', pop]]
      : id === 'photos'
        ? [[DESIGN, 0.12, '0.975', arc], [DESIGN + 0.12, 0.8, '1', pop]]
        : []
    add(id, 'scale', '1',
      ...(held ? [[GRAB, 0.3, '1.07', pop], [FLOWS, 0.5, '1', pop]] : [[gather - 0.16, 0.16, '0.95', arc], [gather, 0.7, '1', pop]]),
      [bump, 0.14, '1.06', arc], [bump + 0.14, 0.6, '1', pop],
      [drop - 0.16, 0.16, '1.04', arc], [drop, 0.7, '1', settle],
      ...presses)

    const lean = i % 2 ? -0.5 : 0.5
    add(`${id}-box`, 'translate', '0 0', [0, GRAB / 2, at([lean / 2, lean]), sway], [GRAB / 2, GRAB / 2, '0 0', sway])
    add(`${id}-box`, 'clipPath', clip(pose.note[2], pose.note[3]),
      [gather, 0.85, clip(...node), settle], [drop, 0.95, clip(pose.ui[2], pose.ui[3]), settle],
      [leave, 1.2, clip(pose.note[2], pose.note[3]), soft])

    // words leave before the paper changes shape and arrive once it has
    add(`${id}-words`, 'opacity', 1, [gather - 0.1, 0.18, 0, sway], [leave + 0.25, 0.4, 1, sway])
    add(`${id}-label`, 'opacity', 0, [gather + 0.25, 0.3, 1, sway], [drop - 0.12, 0.18, 0, sway])
    add(`${id}-note`, 'opacity', 1, [gather + 0.6, 0, 0], [leave, 0, 1])
    add(`${id}-node`, 'opacity', 0, [gather + 0.08, 0.26, 1, sway], [drop + 0.6, 0, 0])
    add(`${id}-wire`, 'opacity', 0, [drop - 0.1, 0.26, 1, sway], [DESIGN + 1.8, 0, 0])
    add(`${id}-ui`, 'opacity', 0, [DESIGN - 0.1, 0, 1], [leave + 0.02, 0.26, 0, sway])
    add(`${id}-ui`, 'clipPath', wave(local(paintAt), 0), [DESIGN + 0.06, 1.7, wave(local(paintAt), 78), spread])
    add(`${id}-bar`, 'scale', '0 1', [drop + 0.5, 0.6, '1 1', soft])
  })

  // flow lines draw, carry a walkthrough, then run out ahead of the new frame
  view.edges.forEach((_, i) => {
    add(`edge-${i}`, 'strokeDashoffset', 1.1, [4.15 + i * 0.2 + (i > 2 ? 0.1 : 0), 0.55, 0, arc], [WIREFRAME + 0.35 + i * 0.08, 0.45, -1.1, pull])
    add(`pulse-${i}`, 'strokeDashoffset', 0.35, [...pulses[i], -1.1, sway])
  })

  // the frame is drawn by the cursor, corner to corner
  const draw = [WIREFRAME + 0.1, DRAWN - WIREFRAME - 0.1]
  add('select', 'opacity', 0, [WIREFRAME, 0.05, 1, sway], [DRAWN + 1, 0.35, 0, sway])
  add('select-fill', 'clipPath', 'inset(0 100% 100% 0)', [...draw, 'inset(0 0% 0% 0)', pull])
  add('select-x', 'scale', '0 1', [...draw, '1 1', pull])
  add('select-y', 'scale', '1 0', [...draw, '1 1', pull])
  add('select-right', 'translate', '0 0', [...draw, at([fw, 0]), pull])
  add('select-bottom', 'translate', '0 0', [...draw, at([0, fh]), pull])
  add('handle', 'scale', '0', [DRAWN, 0.5, '1', pop])

  add('frame', 'opacity', 0, [DRAWN - 0.05, 0.3, 1, sway], [LEAVE + 0.1, 0.6, 0, sway])
  add('frame', 'scale', '1', [LEAVE, 1, '0.95', glide])
  add('nav-wire', 'opacity', 0, [DRAWN + 0.5, 0.4, 1, sway], [DESIGN + 1.8, 0, 0])
  add('nav-ui', 'clipPath', wave([paintAt[0] - fx, paintAt[1] - fy], 0), [DESIGN + 0.06, 1.7, wave([paintAt[0] - fx, paintAt[1] - fy], 78), spread])

  // the top bar: file name and status first, browser address once live
  const below = at([0, 1.6])
  const above = at([0, -1.6])
  const swap = (name, from, to) => {
    add(name, 'opacity', 0, [from, 0.25, 1, sway], [to - 0.02, 0.2, 0, sway])
    add(name, 'translate', below, [from, 0.6, '0 0', pop], [to - 0.02, 0.22, above, arc])
  }
  swap('file', DRAWN + 0.3, LAUNCH + 0.12)
  swap('draft', DRAWN + 0.45, ASK - 0.7)
  swap('review', ASK - 0.55, APPROVE + 0.35)
  swap('publish', APPROVE + 0.5, LAUNCH + 0.2)
  swap('live', LAUNCH + 0.35, TOTAL - 0.3)
  add('publish', 'scale', '1', [LAUNCH, 0.12, '0.9', arc], [LAUNCH + 0.12, 0.5, '1', pop])
  ;[0, 1, 2].forEach((i) => add(`dot-${i}`, 'scale', '0', [LAUNCH + 0.28 + i * 0.07, 0.55, '1', pop], [TOTAL - 0.2, 0.1, '0', sway]))
  add('address', 'clipPath', 'inset(0 50% round 2px)', [LAUNCH + 0.4, 0.8, 'inset(0 0% round 2px)', soft], [TOTAL - 0.2, 0.1, 'inset(0 50% round 2px)', sway])

  // daylight in the photo
  add('sun', 'translate', '0px 34px', [DESIGN + 0.45, 1.7, '0px 0px', soft], [LAUNCH + 0.4, 3.6, '0px -5px', sway])
  add('hill-back', 'translate', '0px 16px', [DESIGN + 0.3, 1.3, '0px 0px', settle])
  add('hill-front', 'translate', '0px 24px', [DESIGN + 0.42, 1.4, '0px 0px', settle])

  // one review note, one fix, one approval
  add('comment', 'scale', '0', [ASK, 0.65, '1', pop], [APPROVE + 1.15, 0.25, '0', 'cubic-bezier(0.5, 0, 0.9, 0.4)'])
  add('trim', 'clipPath', 'inset(0 0% 0 0 round 4px)', [APPROVE + 0.05, 0.6, 'inset(0 var(--trim) 0 0 round 4px)', settle])
  add('ask', 'opacity', 1, [APPROVE, 0.16, 0, sway])
  add('ok', 'opacity', 0, [APPROVE + 0.12, 0.2, 1, sway])
  add('ok', 'translate', below, [APPROVE + 0.12, 0.55, '0 0', pop])
  add('tick', 'strokeDashoffset', 1.1, [APPROVE + 0.3, 0.35, 0, arc])

  const press = [pressAt[0] - blocks.book.ui[0], pressAt[1] - blocks.book.ui[1]]
  add('accent', 'clipPath', wave(press, 0), [FIX + 0.06, 0.6, wave(press, 34), arc])
  add('cta', 'translate', '0 0', [BOOK + 0.1, 0.3, at([0, -3]), arc])
  add('cta', 'opacity', 1, [BOOK + 0.1, 0.2, 0, sway])
  add('booked', 'translate', at([0, 3]), [BOOK + 0.2, 0.6, '0 0', pop])
  add('booked', 'opacity', 0, [BOOK + 0.2, 0.2, 1, sway])

  // going live: a short dip, then the whole screen comes forward and the light warms up
  add('scene', 'scale', '1', [LAUNCH + 0.04, 0.16, '0.985', arc], [LAUNCH + 0.2, 1, '1.025', settle], [LEAVE, 1.5, '1', glide])
  add('scene', 'translate', '0 0', [4, 4, at([0, 0.35]), sway], [10, 4.5, at([0, -0.35]), sway], [19.5, 4.5, '0 0', sway])
  add('glow', 'opacity', 0.55, [LAUNCH + 0.1, 1.2, 1, sway], [LEAVE, 1.5, 0.55, sway])

  // the cursor: x and y ease differently, so free moves bend and drags stay exact
  const grip = [3, 2.5]
  const from = [blocks.dates.note[0] + grip[0], blocks.dates.note[1] + grip[1]]
  const to = [blocks.dates.node[0] + grip[0], blocks.dates.node[1] + grip[1]]
  const route = [
    [0.7, 1.2, from, glide, arc],
    [GRAB + 0.35, 0.9, to, pull, pull],
    [FLOWS + 0.35, 1, [to[0] + 9, to[1] - 10], glide, arc],
    [5, 1.5, [to[0] + 9.8, to[1] - 9], sway, sway],
    [6.7, 1.15, [fx, fy], glide, arc],
    [...draw, [fx + fw, fy + fh], pull, pull],
    [DRAWN + 0.3, 1, [fx + fw - 4, fy + fh - 7], sway, arc],
    [DESIGN - 1.15, 1, paintAt, arc, glide],
    [DESIGN + 0.5, 1.1, [photo[0] + 9, photo[1] + 9], arc, glide],
    [ASK + 0.95, 0.9, pressAt, glide, arc],
    [FIX + 0.5, 0.9, [pressAt[0] + 5, pressAt[1] + 5], arc, glide],
    [APPROVE + 0.95, 1, publishAt, glide, arc],
    [LAUNCH + 0.65, 1.2, pressAt, arc, glide],
    [BOOK + 0.75, 1.25, [106, view.height - 22], glide, arc],
  ]
  const park = [106, view.height - 22]
  add('cursor', 'translate', `${u(park[0])} 0`, ...route.map(([t, d, [x], ease]) => [t, d, `${u(x)} 0`, ease]))
  add('cursor-y', 'translate', `0 ${u(park[1])}`, ...route.map(([t, d, [, y], , ease]) => [t, d, `0 ${u(y)}`, ease]))

  const clicks = [[GRAB, FLOWS], [WIREFRAME, DRAWN], [DESIGN], [FIX], [LAUNCH], [BOOK]]
  add('pointer', 'scale', '1', ...clicks.flatMap(([down, up = down + 0.12]) => [[down - 0.06, 0.12, '0.84', arc], [up + 0.02, 0.5, '1', pop]]))
  add('ring', 'scale', '0.2', ...clicks.flatMap(([down]) => [[down, 0.6, '1', arc], [down + 0.6, 0, '0.2']]))
  add('ring', 'opacity', 0, ...clicks.flatMap(([down]) => [[down, 0, 0.8], [down, 0.6, 0, sway]]))

  // stage indicator
  const stops = [FLOWS, WIREFRAME + 0.1, DESIGN + 0.06, LAUNCH + 0.1]
  const stop = (i) => `${u(strip[0] + strip[1] * (0.1 + 0.2 * i))} ${u(strip[2])}`
  add('track', 'scale', '0 1', ...stops.map((t, i) => [t, 0.9, `${(i + 1) / 4} 1`, settle]), [LEAVE, 1.5, '0 1', glide])
  add('marker', 'translate', stop(0), ...stops.map((t, i) => [t, 0.9, stop(i + 1), settle]), [LEAVE, 1.5, stop(0), glide])
  add('marker', 'rotate', '45deg', ...stops.map((t, i) => [t, 0.9, `${135 + i * 90}deg`, settle]), [LEAVE, 1.5, '45deg', glide])
  steps.forEach((_, i) => {
    const on = i ? stops[i - 1] + 0.2 : LEAVE + 0.9
    const off = i < 4 ? stops[i] : LEAVE
    add(`step-${i}`, 'opacity', i ? 0 : 1, ...[[on, 0.4, 1, sway], [off, 0.4, 0, sway]].sort((a, b) => a[0] - b[0]))
  })

  return list
}

function animateAll(root, view) {
  return tracks(view).flatMap(([name, prop, first, ...moves]) => {
    let value = first
    const frames = [{ offset: 0, [prop]: value }]
    moves.forEach(([start, duration, next, easing = 'linear']) => {
      frames.push({ offset: start / TOTAL, [prop]: value, easing }, { offset: (start + duration) / TOTAL, [prop]: next })
      value = next
    })
    frames.push({ offset: 1, [prop]: value })
    return [...root.querySelectorAll(`[data-t="${name}"]`)].map((el) => el.animate(frames, { duration: TOTAL * 1000, iterations: Infinity }))
  })
}

const narrow = '(width < 640px)'
const subscribe = (cb) => {
  const media = window.matchMedia(narrow)
  media.addEventListener('change', cb)
  return () => media.removeEventListener('change', cb)
}

/* ---------- block faces ---------- */

const noteText = 'font-heading text-[2.4cqw] leading-[1.15] max-sm:text-[4.3cqw]'
const smallText = 'text-[max(10px,1.75cqw)] leading-[1.3] max-sm:text-[max(10px,3.2cqw)]'

function Line({ of, className }) {
  return <span data-t={`${of}-bar`} className={`block origin-left rounded-sm bg-line-strong ${className}`} />
}

const hills = {
  back: 'M-10 74C18 40 40 38 62 56S112 78 138 52S170 40 182 46V130H-10Z',
  front: 'M-10 96C22 70 52 74 84 90S140 104 182 78V130H-10Z',
}

function Photo() {
  return (
    <svg viewBox="0 0 160 112" preserveAspectRatio="xMidYMid slice" className="size-full bg-secondary/20">
      <g className="max-sm:translate-y-[16px]"><circle data-t="sun" cx="108" cy="40" r="17" className="fill-secondary" /></g>
      <path data-t="hill-back" d={hills.back} className="fill-secondary/45" />
      <g className="max-sm:translate-y-[-14px]"><path data-t="hill-front" d={hills.front} className="fill-accent-deep" /></g>
    </svg>
  )
}

function Sketch() {
  return (
    <svg viewBox="0 0 160 84" fill="none" strokeWidth="2.4" strokeLinecap="round" className="min-h-0 w-full flex-1 stroke-ink" aria-hidden="true">
      <circle cx="108" cy="30" r="14" className="stroke-secondary" />
      <path d="M6 62C24 34 42 32 62 48S100 66 124 46S146 38 154 42M8 76C40 62 60 66 88 72S134 74 154 64" />
    </svg>
  )
}

function Card({ icon, title, text }) {
  return (
    <div className="flex size-full items-center gap-[1.4cqw] rounded-md border border-line-strong px-[1.6cqw] max-sm:justify-center max-sm:px-0">
      <span className="flex size-[5cqw] shrink-0 items-center justify-center rounded-sm bg-secondary/15 text-secondary max-sm:hidden">
        <Glyph n={icon} className="size-[2.8cqw]" />
      </span>
      <span className={smallText}>
        <b className="block font-medium max-sm:font-normal">{title}</b>
        <span className="block text-muted max-sm:hidden">{text}</span>
      </span>
    </div>
  )
}

function CardWire({ id }) {
  return (
    <div className="flex size-full items-center gap-[1.4cqw] px-[1.6cqw] max-sm:justify-center max-sm:px-[3cqw]">
      <span className="size-[5cqw] shrink-0 rounded-sm bg-line-strong max-sm:hidden" />
      <span className="w-full">
        <Line of={id} className="h-[1.1cqw] w-4/5 max-sm:h-[2cqw] max-sm:w-full" />
        <Line of={id} className="mt-[1.1cqw] h-[1.1cqw] w-1/2 max-sm:hidden" />
      </span>
    </div>
  )
}

const faces = {
  home: {
    note: 'Booking feels slow',
    node: ['Home', 9],
    wire: (
      <div className="flex size-full flex-col gap-[1.2cqw] pt-[0.8cqw] max-sm:pt-[1.6cqw]">
        <Line of="home" className="h-[2.6cqw] w-[94%] max-sm:h-[5cqw]" />
        <Line of="home" className="h-[2.6cqw] w-3/5 max-sm:hidden" />
        <Line of="home" className="mt-[0.8cqw] h-[1.1cqw] w-4/5 max-sm:hidden" />
      </div>
    ),
    ui: (
      <div>
        <p className="font-heading text-[4cqw] leading-[1.08] tracking-[-0.02em] max-sm:text-[7.2cqw]">Find a quiet place to stay</p>
        <p className={`mt-[1.2cqw] whitespace-nowrap text-muted max-sm:hidden ${smallText}`}>Small rooms, close to the sea.</p>
      </div>
    ),
  },
  photos: {
    note: 'Show photos first',
    sketch: true,
    node: ['Photos', 1],
    wire: (
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full stroke-line-strong" aria-hidden="true">
        <path d="M0 0L100 100M100 0L0 100" vectorEffect="non-scaling-stroke" />
      </svg>
    ),
    ui: <Photo />,
  },
  rooms: {
    note: 'Too many rooms to compare',
    tint: 'bg-secondary/25',
    node: ['Rooms', 7],
    wire: <CardWire id="rooms" />,
    ui: <Card icon={7} title="Rooms" text="Sea view" />,
  },
  dates: {
    note: 'Dates are hard to find',
    tint: 'bg-secondary/25',
    node: ['Dates', 6],
    wire: <CardWire id="dates" />,
    ui: <Card icon={6} title="Dates" text="Any night" />,
  },
  pay: {
    note: 'Let people pay at the end',
    node: ['Pay', 3],
    wire: <CardWire id="pay" />,
    ui: <Card icon={3} title="Pay" text="At the end" />,
  },
  book: {
    note: 'One clear button',
    tint: 'bg-secondary',
    node: ['Booked', 9],
    wire: <div className="flex size-full items-center justify-center"><Line of="book" className="h-[1.1cqw] w-3/5 max-sm:h-[2cqw]" /></div>,
    ui: (
      <div className={`relative size-full overflow-hidden rounded-md bg-primary font-medium ${smallText}`}>
        <span className="absolute inset-0 flex items-center justify-center text-on-primary">Book a stay</span>
        <span data-t="accent" className="absolute inset-0 bg-secondary text-on-secondary">
          <span data-t="cta" className="absolute inset-0 flex items-center justify-center">Book a stay</span>
          <span data-t="booked" className="absolute inset-0 flex items-center justify-center gap-[0.8cqw]">
            <Icon name="check" strokeWidth="2.6" className="size-[2cqw] max-sm:size-[3.6cqw]" />
            Booked
          </span>
        </span>
      </div>
    ),
  },
}

// faces that sit straight on the page rather than on a grey block
const bare = { home: 'bg-background' }

function Block({ id, pose, node }) {
  const { note, sketch, tint = '', node: [label, glyph], wire, ui } = faces[id]
  const [bw, bh] = bounds(pose, node)
  const solid = id === 'book'
  const size = ([w, h]) => ({ width: u(w), height: u(h) })
  const face = 'absolute inset-0 flex items-center justify-center'
  return (
    <div data-t={id} className="absolute left-0 top-0">
      <div data-t={`${id}-box`} className="absolute" style={box(-bw / 2, -bh / 2, bw, bh)}>
        <div data-t={`${id}-note`} className={`${face} bg-background`}>
          <div className={`absolute inset-0 ${tint}`} />
          <div data-t={`${id}-words`} className={`relative flex flex-col gap-[1cqw] p-[1.8cqw] max-sm:p-[3cqw] ${noteText}`} style={size(pose.note.slice(2))}>
            {sketch && <Sketch />}
            <p>{note}</p>
          </div>
        </div>
        <div data-t={`${id}-node`} className={`${face} ${solid ? 'bg-secondary text-on-secondary' : 'bg-background'}`}>
          <div data-t={`${id}-label`} className={`flex items-center gap-[1.1cqw] px-[1.6cqw] font-medium max-sm:gap-[2cqw] max-sm:px-[3.4cqw] ${smallText}`} style={size(node)}>
            <Glyph n={glyph} className={`size-[2.4cqw] shrink-0 max-sm:size-[4.4cqw] ${solid ? '' : 'text-secondary'}`} />
            {label}
          </div>
        </div>
        <div data-t={`${id}-wire`} className={`${face} ${bare[id] ?? 'bg-surface'}`}>
          <div style={size(pose.ui.slice(2))}>{wire}</div>
        </div>
        <div data-t={`${id}-ui`} className={`${face} bg-background`}>
          <div style={size(pose.ui.slice(2))}>{ui}</div>
        </div>
      </div>
    </div>
  )
}

/* ---------- the rest of the scene ---------- */

function Status({ name, dot, className = 'border border-line-strong', children }) {
  return (
    <span data-t={name} className={`absolute right-0 top-1/2 -mt-[1.9cqw] flex h-[3.8cqw] items-center gap-[0.9cqw] whitespace-nowrap rounded-sm px-[1.3cqw] max-sm:-mt-[3.4cqw] max-sm:h-[6.8cqw] max-sm:gap-[1.6cqw] max-sm:px-[2.2cqw] ${smallText} ${className}`}>
      {dot && <span className={`size-[0.9cqw] rounded-full max-sm:size-[1.7cqw] ${dot}`} />}
      {children}
    </span>
  )
}

function Frame({ view: { frame, bar } }) {
  return (
    <div data-t="frame" className="absolute rounded-md bg-background shadow-lg" style={box(...frame)}>
      <div className="absolute inset-x-0 top-0 border-b border-line" style={{ height: u(bar) }}>
        <div className="absolute inset-x-[1.8cqw] inset-y-0 max-sm:inset-x-[3cqw]">
          <span data-t="file" className={`absolute inset-y-0 left-0 flex items-center gap-[0.9cqw] font-medium max-sm:gap-[1.6cqw] ${smallText}`}>
            <Icon name="document" className="size-[2.2cqw] text-secondary max-sm:size-[4cqw]" />
            Home screen
          </span>
          <span className="absolute inset-y-0 left-0 flex items-center gap-[0.8cqw] max-sm:gap-[1.3cqw]">
            {[0, 1, 2].map((i) => <span key={i} data-t={`dot-${i}`} className="size-[1.2cqw] rounded-full bg-line-strong max-sm:size-[2cqw]" />)}
          </span>
          <span data-t="address" className={`absolute left-1/4 right-1/4 top-1/2 -mt-[1.8cqw] flex h-[3.6cqw] items-center justify-center gap-[0.7cqw] bg-surface text-muted max-sm:-mt-[3.2cqw] max-sm:h-[6.4cqw] max-sm:gap-[1.2cqw] ${smallText}`}>
            <Icon name="lock" className="size-[1.8cqw] max-sm:size-[3.4cqw]" />
            Your product
          </span>
          <Status name="draft">Draft</Status>
          <Status name="review" dot="bg-warning">In review</Status>
          <Status name="publish" className="bg-primary font-medium text-on-primary">Publish</Status>
          <Status name="live" dot="bg-success">Live</Status>
        </div>
      </div>
      <div className="max-sm:hidden">
        <div data-t="nav-wire" className="absolute inset-x-[4cqw] top-[8.6cqw] flex items-center gap-[2cqw]">
          <span className="mr-auto h-[1.8cqw] w-[8cqw] rounded-sm bg-line-strong" />
          {[0, 1, 2].map((i) => <span key={i} className="h-[1cqw] w-[4.5cqw] rounded-sm bg-line-strong" />)}
        </div>
        <div data-t="nav-ui" className="absolute inset-0">
          <div className={`absolute inset-x-[4cqw] top-[8.3cqw] flex items-center gap-[2.4cqw] bg-background text-muted ${smallText}`}>
            <span className="mr-auto flex items-center gap-[0.8cqw] font-medium text-ink"><span className="size-[1.6cqw] rounded-full bg-secondary" />Stay</span>
            <span>Rooms</span>
            <span>Dates</span>
            <span>Help</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Selection({ frame }) {
  const line = 'absolute left-0 top-0 bg-secondary'
  return (
    <div data-t="select" className="absolute" style={box(...frame)}>
      <span data-t="select-fill" className="absolute inset-0 bg-secondary/20" />
      <span data-t="select-x" className={`${line} h-px w-full origin-left`} />
      <span data-t="select-y" className={`${line} h-full w-px origin-top`} />
      <span data-t="select-right" className="absolute inset-y-0 left-0"><span data-t="select-y" className={`${line} h-full w-px origin-top`} /></span>
      <span data-t="select-bottom" className="absolute inset-x-0 top-0"><span data-t="select-x" className={`${line} h-px w-full origin-left`} /></span>
      {['-left-1 -top-1', '-right-1 -top-1', '-bottom-1 -left-1', '-bottom-1 -right-1'].map((corner) => (
        <span key={corner} data-t="handle" className={`absolute size-2 border border-secondary bg-background ${corner}`} />
      ))}
    </div>
  )
}

function Comment({ view: { blocks } }) {
  const [x, y, w, h] = blocks.book.ui
  return (
    <div
      data-t="comment"
      className={`absolute -mt-[2.7cqw] h-[5.4cqw] w-[24cqw] origin-left text-on-primary [--trim:5.5cqw] max-sm:-mt-[4.6cqw] max-sm:h-[9.2cqw] max-sm:w-[45cqw] max-sm:[--trim:11cqw] ${smallText}`}
      style={{ left: u(x + w + 1), top: u(y + h / 2) }}
    >
      <div data-t="trim" className="absolute inset-0 bg-background" />
      <div data-t="trim" className="absolute inset-[2px] flex items-center gap-[1cqw] bg-primary px-[1.4cqw] max-sm:gap-[1.6cqw] max-sm:px-[2.4cqw]">
        <span className="font-medium text-secondary">You</span>
        <span className="relative flex-1 whitespace-nowrap">
          <span data-t="ask">Can this stand out?</span>
          <span data-t="ok" className="absolute inset-0 flex items-center gap-[0.8cqw]">
            Approved
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="size-[2cqw] stroke-success max-sm:size-[3.8cqw]" aria-hidden="true">
              <path data-t="tick" d="M5 12.5l4.500 4.500L19 7.500" pathLength="1" strokeDasharray="1 2" />
            </svg>
          </span>
        </span>
      </div>
    </div>
  )
}

function Cursor() {
  return (
    <div data-t="cursor" className="absolute left-0 top-0">
      <div data-t="cursor-y" className="absolute left-0 top-0">
        <span data-t="ring" className="absolute -left-[3cqw] -top-[3cqw] size-[6cqw] rounded-full border-2 border-secondary max-sm:-left-[5cqw] max-sm:-top-[5cqw] max-sm:size-[10cqw]" />
        <div data-t="pointer" className="absolute left-0 top-0">
          <svg viewBox="0 0 16 18" className="absolute left-0 top-0 w-[max(16px,3cqw)] overflow-visible fill-secondary stroke-background" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M0 0L5.4 16L8.200 9.200L15.200 6.600Z" />
          </svg>
          <span className={`absolute left-[2.5cqw] top-[2.9cqw] whitespace-nowrap rounded-sm bg-secondary px-[0.9cqw] py-[0.3cqw] font-medium text-on-secondary max-sm:hidden ${smallText}`}>Designer</span>
        </div>
      </div>
    </div>
  )
}

function Stages({ strip: [x, w, y] }) {
  return (
    <>
      <div className="absolute h-px bg-inverse-line" style={{ left: u(x + w * 0.1), top: u(y), width: u(w * 0.8) }}>
        <span data-t="track" className="block h-full origin-left bg-secondary" />
      </div>
      <span data-t="marker" className="absolute left-0 top-0"><span className="absolute -left-1 -top-1 size-2 bg-secondary" /></span>
      <ol className="absolute grid grid-cols-5 text-center" style={{ left: u(x), top: u(y), width: u(w) }}>
        {steps.map((name, i) => (
          <li key={name} className="type-caption relative pt-2.5 text-inverse-muted">
            {name}
            <span data-t={`step-${i}`} className="absolute inset-x-0 text-on-primary">{name}</span>
          </li>
        ))}
      </ol>
    </>
  )
}

export default function TrackerPanel({ className }) {
  const [ref, inView] = useInView({ once: false, threshold: 0.35 })
  const reduced = useReducedMotion()
  const view = useSyncExternalStore(subscribe, () => window.matchMedia(narrow).matches) ? compact : wide
  const root = useRef(null)
  const clock = useRef(0)

  useLayoutEffect(() => {
    const players = animateAll(root.current, view)
    const running = inView && !reduced
    players.forEach((player) => {
      if (!running) player.pause()
      player.currentTime = reduced ? STILL * 1000 : clock.current
    })
    return () => {
      if (running) clock.current = players[0].currentTime ?? 0
      players.forEach((player) => player.cancel())
    }
  }, [view, inView, reduced])

  return (
    <div
      ref={ref}
      className={`${className} @container select-none bg-accent-deep text-on-primary`}
      role="img"
      aria-label="Loose notes become a user flow, then a wireframe, a finished design and a live product: discover, flows, wireframe, design, launch"
    >
      <div ref={root} aria-hidden="true" className="absolute inset-0">
        <div data-t="glow" className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_112%,--alpha(var(--color-secondary)/55%),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle,var(--color-inverse-line)_1px,transparent_1.4px)] bg-[length:4cqw_4cqw] bg-center max-sm:bg-[length:6cqw_6cqw]" />
        <div data-t="scene" className="absolute inset-0 text-ink">
          <Selection frame={view.frame} />
          <Frame view={view} />
          <svg viewBox={`0 0 100 ${view.height}`} fill="none" className="absolute inset-0 size-full" strokeWidth={view === wide ? 0.32 : 0.55}>
            {view.edges.map((edge, i) => (
              <g key={i}>
                <path data-t={`edge-${i}`} d={edgePath(view, edge)} pathLength="1" strokeDasharray="1 2" className="stroke-inverse-muted" />
                <path data-t={`pulse-${i}`} d={edgePath(view, edge)} pathLength="1" strokeDasharray="0.3 2" className="stroke-secondary [stroke-width:0.7] max-sm:[stroke-width:1.2]" />
              </g>
            ))}
          </svg>
          {Object.entries(view.blocks).map(([id, pose]) => <Block key={id} id={id} pose={pose} node={view.node} />)}
          <Comment view={view} />
          <Cursor />
        </div>
        <Stages strip={view.strip} />
      </div>
    </div>
  )
}
