import { useEffect, useState } from 'react'
import { useInView, useReducedMotion } from '../hooks'
import { ClientMark, clientNames, Glyph, Icon, PlayIcon } from '../components/icons.jsx'
import { Button, Eyebrow, Marker, Reveal, Tertiary, Words } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'
import { asset } from '../asset'

function LogoMarquee() {
  return (
    <div className="fade-ends group mx-auto mt-12 w-full overflow-hidden lg:w-[84%]">
      <p className="sr-only">Sample client logos: {clientNames.join(', ')}</p>
      <div className="flex w-max animate-[marquee_42s_linear_infinite] group-hover:[animation-play-state:paused]" aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex items-center">
            {clientNames.map((name, i) => (
              <li key={name} className="px-6 text-muted transition-colors hover:text-ink lg:px-8">
                <ClientMark n={i} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

function VideoCard() {
  const modal = useModal()
  return (
    <article className="group relative aspect-[4/5] overflow-hidden bg-surface">
      <img
        src={asset('img/hero.webp')}
        alt="A founder on a rooftop at sunset, checking their product on a phone"
        className="size-full origin-bottom animate-[kenburns_18s_ease-in-out_infinite_alternate] object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-25% via-overlay via-47% to-transparent to-70%" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-[sweep_9s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-on-primary/15 to-transparent" />
      {[[18, 70, 0], [70, 62, 1.6], [42, 80, 3.1], [83, 45, 4.4], [30, 38, 5.7]].map(([x, y, delay]) => (
        <span key={delay} aria-hidden="true" className="absolute size-1 animate-[mote_7s_linear_infinite] rounded-full bg-on-primary opacity-0" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }} />
      ))}
      <p className="type-h3 absolute inset-x-6 top-[45%] text-center text-on-primary transition-transform duration-500 group-hover:-translate-y-1">Design meets code</p>
      <button type="button" onClick={() => modal('reel')} aria-label="Play: how a project moves" className="absolute right-6 top-6 flex size-11 items-center justify-center rounded-full">
        <span className="absolute inset-1 animate-[ring_2.2s_ease-out_infinite] rounded-full border border-on-primary" />
        <span className="relative flex size-8 items-center justify-center rounded-full bg-background text-ink shadow-sm transition-transform duration-300 group-hover:scale-110">
          <PlayIcon className="ml-0.5 size-3.5" />
        </span>
      </button>
    </article>
  )
}

const HUB = [200, 150]
const nodes = [[52, 56], [134, 30], [252, 36], [346, 72], [362, 164], [318, 250], [204, 270], [88, 244], [36, 150]]
const spoke = ([x, y], i) => {
  const mx = (HUB[0] + x) / 2 + (HUB[1] - y) * (i % 2 ? 0.22 : -0.22)
  const my = (HUB[1] + y) / 2 + (x - HUB[0]) * (i % 2 ? 0.22 : -0.22)
  return `M${HUB[0]} ${HUB[1]}Q${mx} ${my} ${x} ${y}`
}

function NetworkCard() {
  const reduced = useReducedMotion()
  const [ref, inView] = useInView()
  return (
    <article ref={ref} className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden bg-accent-deep p-6 text-on-primary">
      <svg viewBox="0 0 400 300" className="absolute inset-x-0 top-[6%] w-full transition-transform duration-700 ease-out-soft group-hover:scale-105" role="img" aria-label="Diagram of one design system connecting nine product surfaces">
        <g fill="none" stroke="var(--color-inverse-line)">
          <circle cx={HUB[0]} cy={HUB[1]} r="54" />
          <circle cx={HUB[0]} cy={HUB[1]} r="94" strokeDasharray="2 6" className="origin-[200px_150px] animate-[spin_60s_linear_infinite]" />
          <circle cx={HUB[0]} cy={HUB[1]} r="134" />
        </g>
        {nodes.map((node, i) => (
          <g key={node.join()}>
            <path
              d={spoke(node, i)}
              pathLength="1"
              fill="none"
              stroke="var(--color-on-primary)"
              strokeOpacity="0.28"
              strokeDasharray="1"
              strokeDashoffset={inView ? 0 : 1}
              style={{ transition: `stroke-dashoffset 1.3s ${i * 110}ms var(--ease-out-soft)` }}
            />
            <rect x={node[0] - 5} y={node[1] - 5} width="10" height="10" fill="var(--color-on-primary)" className="animate-[twinkle_3.6s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.4}s` }} />
            {inView && !reduced && (
              <circle r="2.4" fill="var(--color-secondary)">
                <animateMotion dur={`${2.6 + (i % 3) * 0.7}s`} begin={`${1 + i * 0.33}s`} repeatCount="indefinite" path={spoke(node, i)} keyPoints={i % 2 ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" />
              </circle>
            )}
          </g>
        ))}
        <circle cx={HUB[0]} cy={HUB[1]} r="12" fill="none" stroke="var(--color-secondary)" className="origin-[200px_150px] animate-[ring_2.4s_ease-out_infinite]" />
        <circle cx={HUB[0]} cy={HUB[1]} r="11" fill="var(--color-secondary)" />
      </svg>
      <Eyebrow className="relative text-inverse-muted">What Demo connects</Eyebrow>
      <h3 className="type-h3 relative mt-2">One system, every screen</h3>
    </article>
  )
}

const jobs = [
  { ask: 'Redesign our onboarding flow.', steps: ['Mapping user flows', 'Sketching wireframes', 'Polishing screens', 'Ready for your review'] },
  { ask: 'Turn this sketch into screens.', steps: ['Reading the sketch', 'Laying out components', 'Building a prototype', 'Ready for your review'] },
  { ask: 'Build the pricing page.', steps: ['Structuring the content', 'Designing the layout', 'Writing React components', 'Ready for your review'] },
]

/** Types the request, walks through its steps, then moves to the next request. */
function useAgent(active) {
  const reduced = useReducedMotion()
  const [state, setState] = useState({ job: 0, chars: 0, step: 0 })
  useEffect(() => {
    if (!active || reduced) return undefined
    const { job, chars, step } = state
    const typing = chars < jobs[job].ask.length
    const id = setTimeout(
      () => {
        if (typing) setState({ job, chars: chars + 1, step: 0 })
        else if (step < 3) setState({ job, chars, step: step + 1 })
        else setState({ job: (job + 1) % jobs.length, chars: 0, step: 0 })
      },
      typing ? 45 : step === 3 ? 2400 : 1300,
    )
    return () => clearTimeout(id)
  }, [state, active, reduced])
  return reduced ? { job: 0, chars: jobs[0].ask.length, step: 3 } : state
}

function AgentCard() {
  const [ref, inView] = useInView({ once: false })
  const { job, chars, step } = useAgent(inView)
  const { ask, steps } = jobs[job]
  const typing = chars < ask.length
  return (
    <article ref={ref} className="@container flex aspect-[4/5] flex-col overflow-hidden bg-primary p-6 text-on-primary md:max-lg:aspect-auto">
      <p className="type-body-sm mt-2 flex items-center gap-2 text-inverse-muted">
        <span aria-hidden="true" className="relative size-4 animate-[spin_5s_linear_infinite]">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 size-[3px] rounded-full bg-on-primary" style={{ opacity: 0.2 + i * 0.1, transform: `translate(-50%,-50%) rotate(${i * 45}deg) translateY(-6px)` }} />
          ))}
        </span>
        <Marker pulse />
        Demo assistant is working
      </p>
      <p className="type-h3 mt-6 min-h-[2.4em]">
        <span className="sr-only">“{ask}”</span>
        <span aria-hidden="true">
          “{ask.slice(0, chars)}
          {typing ? <span className="animate-[blink_.9s_steps(1)_infinite] text-secondary">|</span> : '”'}
        </span>
      </p>
      <div className="mt-auto border-t border-inverse-line pt-4">
        <p key={`${job}-${step}-${typing}`} className="type-body-sm flex animate-[rise_.35s_both] items-center gap-2 text-inverse-muted">
          {step === 3 && !typing ? <Icon name="check" className="size-3.5 text-success" strokeWidth="2" /> : <span className="size-2.5 animate-[spin_.9s_linear_infinite] rounded-full border border-inverse-line border-t-secondary" />}
          {typing ? 'Reading your request' : steps[step]}
        </p>
        <div className="mt-3 h-0.5 bg-inverse-line">
          <div className="h-full origin-left bg-secondary transition-transform duration-700 ease-out-soft" style={{ transform: `scaleX(${typing ? 0.04 : (step + 1) / 4})` }} />
        </div>
      </div>
      <ul className="mt-auto flex justify-between gap-1.5 py-4" aria-label="Connected tools">
        {[0, 7, 2, 6, 3, 11].map((glyph, i) => (
          <li
            key={glyph}
            className={`flex aspect-square w-8 items-center justify-center border transition-all duration-500 @max-[240px]:w-6 ${!typing && i <= step * 2 - 1 ? '-translate-y-1 border-secondary text-on-primary' : 'border-inverse-line text-inverse-muted'}`}
          >
            <Glyph n={glyph} />
          </li>
        ))}
      </ul>
      <div className="border-t border-inverse-line pt-2">
        <Tertiary className="text-inverse-muted hover:text-on-primary" onClick={() => document.getElementById('process')?.scrollIntoView()}>See the process</Tertiary>
      </div>
    </article>
  )
}

export default function Hero() {
  const modal = useModal()
  return (
    <section id="top" aria-label="Introduction">
      <div className="frame pb-8 pt-12 lg:pt-16">
        <div className="mx-auto flex flex-col items-center text-center">
          <p className="type-body-sm flex animate-[drop_.7s_.15s_var(--ease-out-soft)_both] items-center gap-2 font-mono text-muted">
            <Marker pulse />
            Free discovery calls are open
          </p>
          <Words as="h1" lines={['We turn ideas into polished products.']} accent={['polished']} className="type-h1 mt-8" delay={200} />
          <Reveal as="p" delay={650} className="type-body-lg mt-6 text-muted">
            Design and front-end from first sketch to launch.
          </Reveal>
          <Reveal delay={780} className="mt-8 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
            <Button size="lg" icon="arrowRight" className="min-w-32" onClick={() => modal('book')}>Book call</Button>
            <Button size="lg" variant="soft" icon="arrowRight" className="min-w-32" href="#industries">See work</Button>
          </Reveal>
        </div>

        <Reveal variant="fade" delay={900}>
          <LogoMarquee />
        </Reveal>

        <div className="mt-16 grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          <Reveal variant="clip"><VideoCard /></Reveal>
          <Reveal variant="clip" delay={160}><NetworkCard /></Reveal>
          <Reveal variant="clip" delay={320} className="md:max-lg:col-span-2"><AgentCard /></Reveal>
        </div>
      </div>
    </section>
  )
}
