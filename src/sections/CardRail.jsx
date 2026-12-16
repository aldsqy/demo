import { useCallback, useEffect, useRef } from 'react'
import { useCountUp, useCycle, useInView } from '../hooks'
import { Glyph, Icon } from '../components/icons.jsx'
import { Eyebrow, IconButton, Reveal, Words } from '../components/ui.jsx'
import { asset } from '../asset'

function TilesVisual({ inView }) {
  const [lit] = useCycle(8, 800, inView)
  const value = useCountUp(86, inView)
  return (
    <div>
      <ul className="grid grid-cols-4 gap-2">
        {[3, 0, 6, 2, 7, 9, 11, 8].map((glyph, i) => (
          <li key={glyph} className={`flex aspect-square items-center justify-center border transition-all duration-500 ${i === lit ? '-translate-y-1 border-secondary bg-inverse-line' : 'border-inverse-line text-inverse-muted'}`}>
            <Glyph n={glyph} className="size-5" />
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-end justify-between border-t border-inverse-line pt-4">
        <span className="type-body-sm text-inverse-muted">Sample reuse rate</span>
        <span className="type-display tabular-nums">{value}%</span>
      </div>
    </div>
  )
}

const dots = []
for (let y = 0; y < 17; y++) {
  for (let x = 0; x < 40; x++) {
    const land = Math.sin(x * 0.41 + 1) + Math.sin(y * 0.62 + x * 0.13) + Math.sin((x - y) * 0.27 + 2)
    if (land > 0.35) dots.push([x * 8 + 4, y * 8 + 4])
  }
}

function MapVisual({ inView }) {
  const [row] = useCycle(3, 1700, inView)
  return (
    <div>
      <svg viewBox="0 0 320 136" className="w-full" aria-hidden="true">
        {dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="currentColor" opacity="0.3" />)}
        {[[60, 44], [164, 68], [252, 36], [212, 100]].map(([x, y], i) => (
          <g key={x}>
            <circle cx={x} cy={y} r="4" fill="var(--color-secondary)" />
            <circle cx={x} cy={y} r="4" fill="none" stroke="var(--color-secondary)" className="animate-[ring_2.2s_ease-out_infinite]" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.5}s` }} />
          </g>
        ))}
      </svg>
      <ul className="mt-4 space-y-2">
        {[['Stage', 'Design review'], ['Reviewer', 'Product team'], ['Cadence', 'Weekly']].map(([k, v], i) => (
          <li key={k} className={`type-body-sm flex items-center justify-between rounded-md border bg-background px-2.5 py-2 text-ink transition-all duration-500 ${row === i ? 'translate-x-2 border-secondary' : 'border-line'} ${i === 2 ? 'opacity-60' : ''}`}>
            <span className="text-muted">{k}</span>
            <span className="flex items-center gap-2">{v}<Icon name="chevronDown" className="size-3" /></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PrototypeVisual() {
  return (
    <div className="relative animate-[float_5s_ease-in-out_infinite] rounded-md bg-background p-3 text-ink shadow-md">
      <p className="type-body-sm mb-2 flex items-center gap-2">
        <span className="flex size-[18px] items-center justify-center rounded-sm bg-primary text-[9px] font-medium text-on-primary">AS</span>
        Aster prototype <span className="text-muted">· v0.4</span>
      </p>
      <img src={asset('img/product.webp')} alt="A phone on a stone plinth showing an app screen" loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" />
      <div className="absolute -bottom-3 -right-2 flex items-center gap-3 rounded-md border border-line bg-background py-2 pl-3 pr-2 shadow-md">
        <span className="type-label">6 flows</span>
        <span className="type-button flex h-7 animate-[twinkle_2.4s_ease-in-out_infinite] items-center gap-1.5 bg-primary px-2.5 text-on-primary">Try it <Icon name="arrowRight" className="size-3" /></span>
      </div>
    </div>
  )
}

const checks = [['Home', '1440', 'Pass'], ['Pricing', '1024', 'Pass'], ['Signup', '768', 'Pass'], ['Dashboard', '390', 'Check']]

function TableVisual({ inView }) {
  const [step] = useCycle(checks.length + 2, 1000, inView)
  return (
    <div>
      <p className="type-body-sm flex items-center gap-2 text-muted">
        <span className="size-1.5 animate-[twinkle_1.6s_infinite] rounded-full bg-success" />
        Checking layouts on every size
      </p>
      <table className="type-body-sm mt-3 w-full">
        <thead>
          <tr className="text-left text-muted">
            <th className="py-2 font-normal">Screen</th>
            <th className="py-2 font-normal">Width</th>
            <th className="py-2 text-right font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {checks.map(([name, width, status], i) => (
            <tr key={name} className={`border-t border-line-strong transition-all duration-500 ${step === i ? 'bg-background' : ''} ${i === 3 ? 'opacity-50' : ''}`}>
              <td className="py-3 pl-1">{name}</td>
              <td className="py-3 tabular-nums">{width}px</td>
              <td className="py-3 pr-1 text-right">
                <span className={`inline-flex items-center gap-1.5 transition-opacity duration-300 ${step >= i ? 'opacity-100' : 'opacity-20'}`}>
                  <span className={`size-1.5 rounded-full ${status === 'Pass' ? 'bg-success' : 'bg-warning'}`} />
                  {status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const curve = 'M4 126C30 122 44 100 70 104S112 118 138 90S186 74 208 70S250 34 316 16'

function ChartVisual({ inView }) {
  return (
    <div>
      <p className="type-label">Design momentum</p>
      <p className="type-caption text-inverse-muted">Sample data · last 8 weeks</p>
      <div className="relative mt-4">
        <svg viewBox="0 0 320 140" className="w-full overflow-visible" role="img" aria-label="Sample chart rising over eight weeks">
          <defs>
            <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-secondary)" stopOpacity="0.45" />
              <stop offset="1" stopColor="var(--color-secondary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[20, 60, 100, 140].map((y) => <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="var(--color-inverse-line)" />)}
          <path d={`${curve}V140H4Z`} fill="url(#area)" className="transition-opacity delay-700 duration-1000" opacity={inView ? 1 : 0} />
          <path d={curve} fill="none" stroke="var(--color-secondary)" strokeWidth="2" pathLength="1" strokeDasharray="1" strokeDashoffset={inView ? 0 : 1} className="transition-[stroke-dashoffset] duration-[1800ms] ease-out-soft" />
          <g className="transition-opacity delay-[1600ms] duration-500" opacity={inView ? 1 : 0}>
            <circle cx="208" cy="70" r="4" fill="var(--color-on-primary)" />
            <circle cx="208" cy="70" r="4" fill="none" stroke="var(--color-on-primary)" className="origin-[208px_70px] animate-[ring_2s_ease-out_infinite]" />
          </g>
        </svg>
        <span className={`type-caption absolute left-[65%] top-[26%] -translate-x-1/2 whitespace-nowrap rounded-sm bg-background px-2 py-1 text-ink shadow-md transition-all delay-[1700ms] duration-500 ${inView ? 'opacity-100' : 'translate-y-2 opacity-0'}`}>
          +18 screens
        </span>
      </div>
    </div>
  )
}

const cards = [
  { eyebrow: 'System', title: 'Shared components', text: 'Consistent colors, type, spacing and components that keep every new screen on brand.', tone: 'bg-accent-deep text-on-primary', Visual: TilesVisual },
  { eyebrow: 'Feedback', title: 'Regular reviews', text: 'A simple process with check-ins at every stage, so your team always knows what is next.', tone: 'bg-surface text-ink', Visual: MapVisual },
  { eyebrow: 'Prototype', title: 'Clickable testing', text: 'Try the flow with real people and settle open questions before a line is developed.', tone: 'bg-primary text-on-primary', Visual: PrototypeVisual, light: true },
  { eyebrow: 'Responsive', title: 'Every screen size', text: 'Layouts that work well on desktop, tablet and mobile from the very first release.', tone: 'bg-surface text-ink', Visual: TableVisual },
  { eyebrow: 'Engagement', title: 'Flexible support', text: 'Work per project or month to month, with design and development help when you need it.', tone: 'bg-accent-deep text-on-primary', Visual: ChartVisual },
]

function FeatureCard({ card }) {
  const [ref, inView] = useInView({ once: false, threshold: 0.3 })
  const { Visual } = card
  const muted = card.tone.includes('surface') ? 'text-muted' : 'text-inverse-muted'
  return (
    <article ref={ref} className={`group flex h-full min-h-[440px] flex-col justify-between gap-6 p-6 ${card.tone}`}>
      <div className="transition-transform duration-500 ease-out-soft group-hover:-translate-y-1.5">
        <Visual inView={inView} />
      </div>
      <div>
        <Eyebrow className={muted}>{card.eyebrow}</Eyebrow>
        <h3 className="type-h3 mt-2">{card.title}</h3>
        <p className={`type-body mt-2 ${muted}`}>{card.text}</p>
      </div>
    </article>
  )
}

// Three copies of the list make the rail loop without ever hitting an end.
const COPIES = 3

export default function CardRail() {
  const rail = useRef(null)
  const drag = useRef(null)

  const stride = () => {
    const [a, b] = rail.current.children
    return b.offsetLeft - a.offsetLeft
  }

  const recentre = useCallback(() => {
    const el = rail.current
    if (!el || drag.current) return
    const set = stride() * cards.length
    if (el.scrollLeft < set * 0.6) el.scrollBy({ left: set, behavior: 'instant' })
    else if (el.scrollLeft > set * 1.8) el.scrollBy({ left: -set, behavior: 'instant' })
  }, [])

  useEffect(() => {
    // Start on the second card of the middle copy, aligned to the content edge,
    // so one card peeks in from the left.
    const place = () => {
      const list = rail.current
      const w = list.clientWidth
      const edge = w >= 1000 ? Math.max(16, (w - 1148) / 2) + 21 : w >= 750 ? 25 : 16
      list.style.scrollPaddingInlineStart = `${edge}px`
      list.scrollTo({ left: list.children[cards.length + 1].offsetLeft - edge, behavior: 'instant' })
    }
    place()
    let idle
    const el = rail.current
    const onScroll = () => {
      clearTimeout(idle)
      idle = setTimeout(recentre, 160)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      clearTimeout(idle)
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', place)
    }
  }, [recentre])

  const move = (direction) => rail.current.scrollBy({ left: direction * stride(), behavior: 'smooth' })

  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    rail.current.style.scrollSnapType = ''
    recentre()
  }

  return (
    <section id="toolkit" aria-label="What every project includes">
      <div className="frame pt-10 md:pt-12 lg:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Words lines={['One team, the full journey.', 'Nothing gets lost.']} className="type-h2" />
          <Reveal variant="right" className="flex gap-2">
            <IconButton label="previous" variant="tile" onClick={() => move(-1)}><Icon name="arrowLeft" /></IconButton>
            <IconButton label="next" variant="tile" onClick={() => move(1)}><Icon name="arrowRight" /></IconButton>
          </Reveal>
        </div>
      </div>
      <Reveal variant="right" delay={150} className="pb-10 pt-10 md:pb-12 md:pt-12 lg:pb-16 lg:pt-16">
        <ul
          ref={rail}
          tabIndex={0}
          aria-label="Feature cards"
          className="scrollbar-none relative flex cursor-grab snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain pb-1 active:cursor-grabbing"
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') return
            drag.current = { x: e.clientX, left: rail.current.scrollLeft }
            rail.current.style.scrollSnapType = 'none'
          }}
          onPointerMove={(e) => {
            if (drag.current) rail.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
          }}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
        >
          {Array.from({ length: COPIES }, (_, copy) =>
            cards.map((card) => (
              <li key={`${copy}-${card.title}`} className="w-[82%] shrink-0 snap-start select-none md:w-[44%] lg:w-[min(29%,328px)]" aria-hidden={copy !== 1}>
                <FeatureCard card={card} />
              </li>
            )),
          )}
        </ul>
      </Reveal>
    </section>
  )
}
