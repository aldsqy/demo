import { useCountUp, useCycle, useInView } from '../hooks'
import { Glyph, Icon } from '../components/icons.jsx'
import { Badge, Button, Reveal } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'
import { asset } from '../asset'
import TrackerPanel from './TrackerPanel.jsx'

const box = 'relative w-full overflow-hidden rounded-md'
const panel = `${box} aspect-[1.35] max-sm:aspect-[1/1.05]`

const bars = [['Design tokens', 48, 0.46], ['Components', 32, 0.34], ['Screens built', 120, 0.9]]

function TickField({ side, run }) {
  return (
    <div aria-hidden="true" className={`absolute inset-y-6 flex w-6 flex-col justify-between ${side === 'left' ? 'left-4 items-start' : 'right-4 items-end'}`}>
      {Array.from({ length: 26 }, (_, i) => (
        <span key={i} className={`h-px w-full bg-secondary ${side === 'left' ? 'origin-left' : 'origin-right'} ${run ? 'animate-[tick_2.6s_ease-in-out_infinite]' : 'scale-x-50'}`} style={{ animationDelay: `${(side === 'left' ? i : 26 - i) * 90}ms` }} />
      ))}
    </div>
  )
}

function Bar({ label, total, fill, run, delay }) {
  const value = useCountUp(total, run, 1600 + delay)
  return (
    <div className="relative w-full overflow-hidden rounded-md border border-inverse-line px-4 py-3">
      <span className="absolute inset-y-0 left-0 bg-inverse-line transition-[width] duration-[1600ms] ease-out-soft" style={{ width: run ? `${fill * 100}%` : '0%', transitionDelay: `${delay}ms` }} />
      <p className="relative flex items-baseline justify-between gap-4">
        <span className="type-body-sm text-inverse-muted">{label}</span>
        <span className="type-h3 tabular-nums">{value}</span>
      </p>
    </div>
  )
}

function SystemPanel() {
  const [ref, inView] = useInView({ once: false, threshold: 0.35 })
  return (
    <div ref={ref} className={`${box} flex flex-col items-center justify-center gap-4 bg-primary py-6 text-on-primary sm:aspect-[1.35]`} role="img" aria-label="Sample design system totals: tokens plus components make screens">
      <TickField side="left" run={inView} />
      <TickField side="right" run={inView} />
      <div className="flex w-[64%] flex-col items-center gap-2">
        {bars.map(([label, total, fill], i) => (
          <div key={label} className="contents">
            {i > 0 && (
              <span className={`flex size-8 items-center justify-center rounded-full bg-background text-ink transition-all duration-700 ease-out-soft ${inView ? 'rotate-0 scale-100' : '-rotate-180 scale-0'}`} style={{ transitionDelay: `${i * 350}ms` }}>
                {i === 1 ? '+' : '='}
              </span>
            )}
            <Bar label={label} total={total} fill={fill} run={inView} delay={i * 350} />
          </div>
        ))}
      </div>
      <ul className="relative flex flex-wrap justify-center gap-2 px-12">
        {[['Color · Synced', 'bg-success'], ['Type · Synced', 'bg-success'], ['Icons · Review', 'bg-error']].map(([chip, dot], i) => (
          <li key={chip} className={`transition-all duration-500 ${inView ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: `${1100 + i * 140}ms` }}>
            <Badge className="border border-inverse-line">
              <span className={`size-1.5 rounded-full ${dot}`} />
              {chip}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  )
}

const files = ['Button.tsx', 'DataTable.tsx', 'PricingCard.tsx', 'tokens.css']

function HandoffPanel() {
  const [ref, inView] = useInView({ once: false, threshold: 0.35 })
  const [done] = useCycle(files.length + 3, 900, inView)
  const ready = done >= files.length
  return (
    <div ref={ref} className={`${box} aspect-[1.35] bg-surface max-sm:aspect-[1/1.12]`} role="img" aria-label="Sample handoff package listing components ready for developers">
      <img src={asset('img/doc-city.webp')} alt="" loading="lazy" className="size-full animate-[kenburns_16s_ease-in-out_infinite_alternate] object-cover" />
      <div className={`absolute left-1/2 top-1/2 w-[46%] min-w-52 -translate-x-1/2 rounded-md bg-background p-4 shadow-lg transition-all duration-1000 ease-out-soft ${inView ? '-translate-y-1/2 opacity-100' : '-translate-y-1/3 opacity-0'}`}>
        <p className="type-label flex items-center gap-2"><Glyph n={9} />Handoff package</p>
        <ul className="mt-3">
          {files.map((name, i) => (
            <li key={name} className="type-body-sm flex items-center justify-between border-t border-line py-2 font-mono">
              {name}
              {done > i ? <Icon name="check" className="size-3.5 animate-[pop_.3s_both] text-success" strokeWidth="2.4" /> : <span className="size-1.5 bg-line-strong" />}
            </li>
          ))}
        </ul>
        <p className="type-caption mt-2 flex items-center gap-2 text-muted" aria-live="off">
          <span className={`size-3 rounded-full border-2 ${ready ? 'border-success' : 'animate-[spin_.9s_linear_infinite] border-line-strong border-t-secondary'}`} />
          {ready ? 'Ready to hand off' : 'Packaging components'}
        </p>
      </div>
      {[['TSX', 'left-[9%] top-[18%] max-sm:left-[4%] max-sm:top-[6%]', '0s'], ['FIG', 'right-[9%] bottom-[16%] max-sm:right-[4%] max-sm:bottom-[4%]', '-2s']].map(([label, place, delay]) => (
        <span key={label} className={`type-label absolute animate-[float_4.5s_ease-in-out_infinite] rounded-md bg-background/65 px-4 py-2 max-sm:px-2.5 max-sm:py-1 shadow-md backdrop-blur-md ${place}`} style={{ animationDelay: delay }}>
          {label}
        </span>
      ))}
    </div>
  )
}

function EyebrowDash({ children }) {
  const [ref, inView] = useInView()
  return (
    <p ref={ref} className="type-eyebrow flex items-center gap-3">
      <span aria-hidden="true" className="flex items-center">
        <span className={`h-0.5 bg-ink transition-all duration-700 ease-out-soft ${inView ? 'w-5' : 'w-0'}`} />
        <span className={`h-px bg-line-strong transition-all delay-300 duration-700 ease-out-soft ${inView ? 'w-10' : 'w-0'}`} />
      </span>
      {children}
    </p>
  )
}

const rows = [
  {
    eyebrow: 'Clear process',
    title: 'Know what happens next at every single step',
    text: 'We start by understanding your product and users, then map flows, wireframe, design and build. You review the work at each stage, so decisions stay visible, feedback lands early and nothing arrives as a surprise at the end.',
    button: 'Explore the process',
    visual: <TrackerPanel className={panel} />,
  },
  {
    eyebrow: 'Design system',
    title: 'Build it once, then reuse it on every new screen',
    text: 'Every project comes with shared colors, type, spacing and components. New pages and features start from the same foundation, so your product keeps growing without looking like it was built by different people.',
    button: 'See design system',
    visual: <SystemPanel />,
  },
  {
    eyebrow: 'Dev handoff',
    title: 'Hand developers files they can build from',
    text: 'We organize design files, document components and turn them into clean, responsive front-end with React, Next.js and Tailwind CSS. Your engineers get accurate specs and reusable code instead of guessing from screenshots.',
    button: 'View handoff notes',
    visual: <HandoffPanel />,
  },
]

export default function FeatureRows() {
  const modal = useModal()
  return (
    <section id="process" aria-label="How we work">
      <div className="frame section-y">
        <h2 className="sr-only">How we work</h2>
        {rows.map((row, i) => {
          const flip = i % 2 === 1
          return (
            <article key={row.eyebrow} className={`flex flex-col gap-6 lg:justify-between ${flip ? 'lg:flex-row-reverse' : 'lg:flex-row'} ${i ? 'mt-12 border-t border-line pt-12 lg:mt-16 lg:pt-16' : ''}`}>
              <div className={`flex flex-col lg:justify-between ${flip ? 'lg:w-[32%]' : 'lg:w-[29%]'}`}>
                <EyebrowDash>{row.eyebrow}</EyebrowDash>
                <Reveal variant={flip ? 'right' : 'left'} className="mt-6 lg:mt-12">
                  <h3 className="type-h3">{row.title}</h3>
                  <p className="type-body mt-4 text-muted">{row.text}</p>
                  <Button
                    variant="outline"
                    size="lg"
                    icon="chevronRight"
                    className="mt-6"
                    onClick={() => modal('info', { title: row.eyebrow, text: row.text })}
                  >
                    {row.button}
                  </Button>
                </Reveal>
              </div>
              <Reveal variant="scale" delay={150} className="lg:w-[60%]">
                {row.visual}
              </Reveal>
            </article>
          )
        })}
      </div>
    </section>
  )
}
