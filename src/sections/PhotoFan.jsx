import { useRef, useState } from 'react'
import { useCycle, useInView, useViewportWidth } from '../hooks'
import { Glyph } from '../components/icons.jsx'
import { Badge, Words } from '../components/ui.jsx'
import { asset } from '../asset'

const slides = [
  { image: asset('img/city-2.webp'), alt: 'A bridge over a river at golden hour', tag: 'Mobile', project: 'Harbor app', emblem: 3, chips: ['iOS', 'Android flows', 'Prototype', '+2 more'] },
  { image: asset('img/city-4.webp'), alt: 'A clock tower above terracotta rooftops', tag: 'Framer', project: 'Ledger site', emblem: 7, chips: ['Animated', 'Easy updates', 'Responsive', '+2 more'] },
  { image: asset('img/city-1.webp'), alt: 'A domed landmark beside a river in morning light', tag: 'Website', project: 'Aster launch', emblem: 6, chips: ['Landing page', 'User flows', 'Framer build', '+3 more'] },
  { image: asset('img/city-3.webp'), alt: 'A needle tower against a pink evening sky', tag: 'Dashboard', project: 'Orbit panel', emblem: 2, chips: ['Charts', 'Data tables', 'Filters', '+4 more'] },
  { image: asset('img/city-5.webp'), alt: 'A harbour city with sailboats and green mountains', tag: 'System', project: 'Tide library', emblem: 0, chips: ['Tokens', 'Components', 'Handoff docs', '+3 more'] },
]

// Signed distance from the centre card, wrapped so the fan stays symmetric.
const offsetOf = (i, active) => ((i - active + 7) % 5) - 2

function geometry(vw) {
  const mobile = vw < 768
  const u = Math.min(vw, 1500)
  if (mobile) {
    const w = u * 0.64
    return { w: [w, w * 0.94, w * 0.9], x: [0, w * 0.98, w * 1.9], y: [0, 24, 60], r: [0, 7, 16], height: w * 1.2 + 24 }
  }
  const w = [u * 0.19, u * 0.205, u * 0.215]
  return { w, x: [0, u * 0.222, vw * 0.472], y: [0, u * 0.025, u * 0.11], r: [0, 8, 20], height: u * 0.11 + w[2] * 1.2 + 24 }
}

export default function PhotoFan() {
  const vw = useViewportWidth()
  const geo = geometry(vw)
  const [ref, inView] = useInView({ threshold: 0.25 })
  const [seen, visible] = useInView({ once: false, threshold: 0.4 })
  const [paused, setPaused] = useState(false)
  const [turn, setTurn] = useCycle(slides.length, 4200, visible && !paused)
  const active = (turn + 2) % slides.length
  const show = (i) => setTurn((i - 2 + slides.length) % slides.length)
  const drag = useRef(null)
  // A card that jumps from one end of the fan to the other is remounted so it
  // fades in at its new place instead of flying across the middle.
  const [history, setHistory] = useState({ now: active, jumps: slides.map(() => 0) })
  if (history.now !== active) {
    const jumps = history.jumps.map((n, i) => (Math.abs(offsetOf(i, active) - offsetOf(i, history.now)) > 2 ? n + 1 : n))
    setHistory({ now: active, jumps })
  }

  const onPointerUp = (e) => {
    const dx = e.clientX - (drag.current ?? e.clientX)
    drag.current = null
    if (Math.abs(dx) > 40) show((active + (dx < 0 ? 1 : 4)) % 5)
  }

  const slide = slides[active]
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Project types we design"
      className="section-y overflow-hidden"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') show((active + 1) % 5)
        if (e.key === 'ArrowLeft') show((active + 4) % 5)
      }}
    >
      <div ref={seen}>
        <Words lines={['Launching something soon?', 'We help you shape it.']} className="type-h1 px-4 pt-4 text-center lg:pt-8" />

        <div
          ref={ref}
          className="relative mt-12 touch-pan-y select-none lg:mt-16"
          style={{ height: Math.max(geo.height, geo.w[0] * 1.2 + 170) }}
          onPointerDown={(e) => { drag.current = e.clientX }}
          onPointerUp={onPointerUp}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          {slides.map((card, i) => {
            const offset = offsetOf(i, active)
            const far = Math.abs(offset)
            const sign = Math.sign(offset)
            const jumps = history.jumps[i]
            const width = geo.w[far]
            return (
              <button
                type="button"
                key={`${card.tag}-${jumps}`}
                onClick={() => show(i)}
                tabIndex={far === 0 ? 0 : -1}
                aria-label={`${card.tag}: ${card.project}`}
                className="absolute left-1/2 top-0 block overflow-hidden rounded-md bg-surface shadow-md"
                style={{
                  width,
                  height: width * 1.2,
                  zIndex: 5 - far,
                  transform: inView
                    ? `translate(${-width / 2 + sign * geo.x[far]}px, ${geo.y[far]}px) rotate(${sign * geo.r[far]}deg)`
                    : `translate(${-width / 2}px, 90px) rotate(0deg)`,
                  opacity: inView ? 1 : 0,
                  transition: `transform .9s var(--ease-out-soft) ${inView ? far * 70 : 0}ms, width .9s var(--ease-out-soft), height .9s var(--ease-out-soft), opacity .7s`,
                  animation: jumps ? 'fade-in .8s both' : undefined,
                }}
              >
                <img src={card.image} alt={card.alt} draggable="false" className={`size-full object-cover ${far === 0 ? 'animate-[kenburns_9s_ease-out_both]' : ''}`} />
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent transition-opacity duration-700 ${far === 2 ? 'opacity-100' : 'opacity-0'}`} />
                {far === 0 && inView && (
                  <span key={card.tag}>
                    <Badge className="absolute left-3 top-3 animate-[drop_.5s_.35s_both] bg-background/70 backdrop-blur-md">{card.tag}</Badge>
                    <span className="type-label absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 animate-[pop_.5s_.5s_var(--ease-out-soft)_both] items-center gap-2 whitespace-nowrap rounded-full bg-background/70 py-1 pl-4 pr-1 shadow-md backdrop-blur-md">
                      {card.project}
                      <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-on-secondary">
                        <Glyph n={card.emblem} className="size-4 animate-[spin_12s_linear_infinite]" />
                      </span>
                    </span>
                  </span>
                )}
              </button>
            )
          })}
          {/* result chips hang directly under the upright card */}
          <ul key={active} className="absolute left-1/2 flex -translate-x-1/2 flex-wrap content-start gap-1.5" style={{ top: geo.w[0] * 1.2 + 10, width: Math.max(geo.w[0], 200) }} aria-live="polite">
            {slide.chips.map((chip, i) => (
              <li key={chip} className={`animate-[rise_.45s_both] ${i === 1 ? 'mr-[30%]' : ''}`} style={{ animationDelay: `${250 + i * 90}ms` }}>
                <Badge className={i === 3 ? 'border border-line-strong' : 'bg-surface text-muted'}>{chip}</Badge>
              </li>
            ))}
          </ul>

          {/* scrub indicator: sits under the chips, between the lower outer cards */}
          <div className="absolute left-1/2 flex -translate-x-1/2 items-end justify-center" style={{ top: geo.w[0] * 1.2 + 114 }}>
            {slides.map((card, i) => (
              <button key={card.tag} type="button" onClick={() => show(i)} aria-label={`Show ${card.tag}`} aria-current={i === active} className="group flex h-11 w-7 items-end justify-center">
                <span className={`block transition-all duration-500 ease-out-soft ${i === active ? 'h-7 w-0.5 bg-ink' : 'h-3.5 w-px bg-line-strong group-hover:h-5 group-hover:bg-ink'}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
