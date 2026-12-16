import { useState } from 'react'
import { useCountUp, useCycle, useInView, useReducedMotion } from '../hooks'
import { Glyph, Icon } from '../components/icons.jsx'
import { Button, Eyebrow, Marker, Reveal, Words } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'
import Globe from '../components/Globe.jsx'
import { asset } from '../asset'

const features = [
  ['Websites that explain clearly', 'Landing pages and marketing sites that show what your product does and guide visitors toward signing up.'],
  ['Mobile apps that feel natural', 'Intuitive flows and interfaces for iOS and Android, shaped around what your users need to do first.'],
  ['Dashboards read at a glance', 'Data-focused layouts with clear charts, tables and filters, so people find the number they need quickly.'],
  ['Framer sites you can edit', 'Responsive, animated websites your marketing team can update on their own, without writing any code.'],
  ['Design turned into code', 'Pixel-accurate slicing into reusable React and Tailwind CSS components your engineers can extend with confidence.'],
]
const ROW_MS = 6000

function SelectorAndGlobe() {
  const modal = useModal()
  const reduced = useReducedMotion()
  const [ref, inView] = useInView({ once: false, threshold: 0.3 })
  const [hover, setHover] = useState(false)
  const [active, setActive] = useCycle(features.length, ROW_MS, inView && !hover)
  const running = inView && !hover && !reduced

  return (
    <div ref={ref} className="grid gap-2.5 lg:grid-cols-[41fr_58fr]">
      <Reveal variant="left" className="flex flex-col justify-center bg-surface px-6 py-8 lg:px-12" onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}>
        <ul>
          {features.map(([title, text], i) => {
            const open = i === active
            return (
              <li key={title} className="relative border-t border-line-strong first:border-t-0">
                {open && (
                  <span
                    key={running ? 'run' : 'hold'}
                    aria-hidden="true"
                    className="absolute inset-x-0 -top-px h-0.5 origin-left bg-secondary"
                    style={running ? { animation: `progress ${ROW_MS}ms linear both` } : undefined}
                  />
                )}
                <h3>
                  <button type="button" aria-expanded={open} onClick={() => setActive(i)} className={`type-h3 flex min-h-11 w-full items-center gap-3 py-4 text-left transition-colors hover:text-ink ${open ? 'text-ink' : 'text-muted'}`}>
                    <Marker className={`transition-all duration-300 ${open ? 'rotate-45' : 'opacity-40'}`} />
                    {title}
                  </button>
                </h3>
                <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-soft ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`} inert={!open}>
                  <div className="overflow-hidden">
                    <p className="type-body pb-4 pl-[18px] text-muted">{text}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </Reveal>

      <Reveal variant="right" delay={120} className="relative flex min-h-[440px] flex-col justify-between overflow-hidden bg-accent-deep p-8 text-on-primary max-md:min-h-[360px] max-md:p-6">
        <div className="flex flex-1 items-center justify-center">
          <Globe focus={active} className="w-full max-w-[290px]" />
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div key={active} className="animate-[rise_.5s_both]">
            <p className="type-caption flex items-center gap-2 text-inverse-muted">
              <Marker />0{active + 1} / 0{features.length}
            </p>
            <p className="type-h3 mt-2">{features[active][0]}</p>
          </div>
          <Button variant="inverse" icon="arrowRight" onClick={() => modal('book')}>Explore this service</Button>
        </div>
      </Reveal>
    </div>
  )
}

const COLS = 18
const cells = Array.from({ length: COLS * 7 }, (_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  const noise = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
  return { col, row, level: Math.min(1, 0.06 + (col / COLS) * 0.72 + noise * 0.38 - (row > 4 ? 0.18 : 0)) }
})

function HeatmapTile() {
  const [ref, inView] = useInView({ threshold: 0.35 })
  const value = useCountUp(84, inView, 2000)
  return (
    <article ref={ref} className="flex aspect-[4/5] flex-col bg-primary p-6 text-on-primary">
      <p className="type-body-sm mt-4 text-inverse-muted">Project Aster · 12 weeks</p>
      <div className="mt-4 grid w-[88%] gap-[3px] self-center" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }} role="img" aria-label="Sample activity heatmap rising over three months">
        {cells.map(({ col, row, level }, i) => (
          <span key={i} className="relative aspect-square bg-inverse-line">
            <span
              className="absolute inset-0 bg-secondary transition-[opacity,transform] duration-500 hover:!scale-150"
              style={{ opacity: inView ? Math.max(0, level) : 0, transform: inView ? 'scale(1)' : 'scale(0.2)', transitionDelay: `${(col + row) * 55}ms` }}
            />
          </span>
        ))}
      </div>
      <div className="type-caption mt-2 flex w-[88%] justify-between self-center text-inverse-muted">
        <span>Oct</span><span>Nov</span><span>Dec</span>
      </div>
      <p className="mt-6 flex items-baseline gap-2">
        <span className="type-h2 tabular-nums">{value}%</span>
        <span className="type-body-sm text-inverse-muted">screens ready</span>
      </p>
      <div className="mt-auto">
        <Eyebrow className="text-inverse-muted">Progress</Eyebrow>
        <h3 className="type-h3 mt-2">Momentum you can see</h3>
      </div>
    </article>
  )
}

const checklist = ['Reviewing current screens', 'Mapping the signup flow', 'Drafting new wireframes']

function PhotoTile() {
  const [ref, inView] = useInView({ once: false, threshold: 0.35 })
  const [done] = useCycle(checklist.length + 2, 1300, inView)
  return (
    <article ref={ref} className="group relative aspect-[4/5] overflow-hidden bg-surface text-on-primary">
      <img src={asset('img/window.webp')} alt="A product lead looking out over the city from an office window" loading="lazy" className="size-full object-cover transition-transform duration-[2000ms] ease-out-soft group-hover:scale-110" />
      <div className={`absolute left-4 top-4 w-[62%] min-w-40 rounded-md bg-overlay p-3 backdrop-blur-md transition-all duration-700 ease-out-soft ${inView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <p className="type-body-sm flex items-center gap-2"><Marker pulse />Demo is on it</p>
        <p className={`type-label ml-3 mt-2 rounded-md bg-background px-2.5 py-2 text-ink transition-all delay-300 duration-500 ${inView ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
          Can you tidy our signup flow before launch week?
        </p>
        <ul className="mt-2 space-y-1">
          {checklist.map((step, i) => {
            const checked = done > i
            return (
              <li key={step} className={`type-body-sm flex items-center gap-2 transition-opacity ${checked ? '' : 'text-inverse-muted'}`}>
                <span className={`flex size-3 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${checked ? 'border-success bg-success text-on-secondary' : 'border-inverse-muted'}`}>
                  {checked && <Icon name="check" className="size-2 animate-[pop_.3s_both]" strokeWidth="4" />}
                </span>
                {step}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 via-primary/50 to-transparent p-6 pt-16">
        <Eyebrow className="text-inverse-muted">Founders</Eyebrow>
        <h3 className="type-h3 mt-2">Extra design hands when you need them</h3>
      </div>
    </article>
  )
}

function IntegrationTile() {
  const [ref, inView] = useInView({ once: false, threshold: 0.3 })
  const [lit] = useCycle(24, 700, inView)
  const spot = [3, 17, 8, 21, 0, 14, 6, 23, 11, 19, 2, 15, 9, 22, 5, 16, 1, 20, 7, 18, 4, 13, 10, 24][lit]
  return (
    <article ref={ref} className="group flex aspect-[4/5] flex-col gap-8 bg-surface p-6 md:max-lg:aspect-auto">
      <ul className="mx-auto grid w-[90%] max-w-[300px] grid-cols-5 gap-2 pt-2" aria-label="Sample tool integrations">
        {Array.from({ length: 25 }, (_, i) => {
          const center = i === 12
          const ring = Math.max(Math.abs((i % 5) - 2), Math.abs(Math.floor(i / 5) - 2))
          return (
            <li
              key={i}
              className={`flex aspect-square items-center justify-center bg-background transition-all duration-500 ease-out-soft ${center ? 'z-10 animate-[float_4s_ease-in-out_infinite] text-secondary shadow-md' : i === spot ? '-translate-y-1 text-ink shadow-md' : 'text-muted hover:-translate-y-1 hover:text-ink'} ${inView ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}
              style={{ transitionDelay: i === spot || !inView ? '0ms' : `${ring * 120}ms` }}
            >
              {center ? <span className="size-4 bg-secondary" /> : <Glyph n={i * 5 + 1} />}
            </li>
          )
        })}
      </ul>
      <div className="mt-auto">
        <Eyebrow className="text-muted">Works with your tools</Eyebrow>
        <h3 className="type-h3 mt-2">Files and components that fit your workflow</h3>
      </div>
    </article>
  )
}

export default function FeatureBento() {
  return (
    <section id="services" aria-label="Services">
      <div className="frame section-y">
        <div className="grid gap-4 lg:grid-cols-[60fr_37fr] lg:justify-between lg:gap-x-[3%]">
          <Words lines={['Watch it take shape.', 'Week by week.']} accent={['Week', 'by', 'week.']} className="type-h2" />
          <Reveal as="p" delay={200} className="type-body-lg text-muted lg:pt-3">
            Follow every screen as it moves from user flows to wireframes, interfaces and front-end code. Regular feedback keeps your team aligned on what ships next and why.
          </Reveal>
        </div>
        <div className="mt-12">
          <SelectorAndGlobe />
          <div className="mt-2.5 grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
            <Reveal><HeatmapTile /></Reveal>
            <Reveal delay={140}><PhotoTile /></Reveal>
            <Reveal delay={280} className="md:max-lg:col-span-2"><IntegrationTile /></Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
