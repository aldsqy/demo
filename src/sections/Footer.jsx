import { useInView } from '../hooks'
import { Icon } from '../components/icons.jsx'
import { Badge, Reveal } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'

const columns = [
  ['Services', [['Website design', '#services'], ['Mobile apps', '#services'], ['Dashboards', '#services'], ['Framer builds', '#services'], ['Design to code', '#process'], ['Design systems', '#toolkit']]],
  ['Learn', [['Prototyping', '#toolkit'], ['Responsive design', '#toolkit'], ['Our process', '#process'], ['Handoff guide', '#process'], ['Design tokens', '#process'], ['React components', '#process'], ['Next.js builds', '#process'], ['Tailwind CSS', '#process']]],
  ['Studio', [['About'], ['Work', '#industries'], ['Approach', '#process'], ['Careers'], ['Journal', null, 'New'], ['Contact', 'book'], ['Book a call', 'book']]],
  ['Legal', [['Privacy'], ['Terms'], ['Cookies'], ['Accessibility']]],
]

function FooterLink({ label, to, chip }) {
  const modal = useModal()
  const inner = (
    <>
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">{label}</span>
      {chip && <Badge className="ml-2 bg-secondary py-0 text-on-secondary">{chip}</Badge>}
      <Icon name="arrowRight" className="ml-1.5 size-3 -translate-x-1 text-secondary opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
    </>
  )
  const look = 'group type-body inline-flex items-center text-muted transition-colors hover:text-ink max-lg:min-h-11'
  if (to?.startsWith('#')) return <a href={to} className={look}>{inner}</a>
  return (
    <button type="button" className={look} onClick={() => (to === 'book' ? modal('book') : modal('info', { title: label }))}>
      {inner}
    </button>
  )
}

export default function Footer() {
  const [ref, inView] = useInView()
  return (
    <footer className="bg-surface">
      {/* same framed column as every section, so the margins line up down the page */}
      <div className="frame pb-12 pt-12 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <Reveal className="col-span-2 flex flex-col items-start gap-4 md:col-span-4 lg:col-span-1">
            <a href="#main" className="type-wordmark">Demo</a>
            <p className="type-body">Design and build for SaaS teams, end to end.</p>
            <p className="type-body text-muted">
              Email us:{' '}
              <a href="mailto:hello@demo.example" className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-secondary">hello@demo.example</a>
            </p>
            <div className="flex w-[206px] items-center gap-3 rounded-sm border border-line bg-background px-3 py-2 transition-transform duration-300 hover:-translate-y-0.5">
              <span className="relative flex size-8 items-center justify-center">
                <Icon name="mail" />
                <span className="absolute right-0 top-0 size-2 rounded-full bg-success" />
                <span className="absolute right-0 top-0 size-2 animate-[ring_2s_ease-out_infinite] rounded-full bg-success" />
              </span>
              <span>
                <span className="type-caption block text-muted">Free to book</span>
                <span className="type-label block">Discovery call</span>
              </span>
            </div>
          </Reveal>

          {columns.map(([title, links], i) => (
            <Reveal key={title} delay={100 + i * 110}>
              <h2 className="type-h4">{title}</h2>
              <ul className="mt-4 space-y-2.5 max-lg:space-y-0">
                {links.map(([label, to, chip]) => (
                  <li key={label}><FooterLink label={label} to={to} chip={chip} /></li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <div ref={ref} className="mt-8 h-px bg-line-strong transition-transform duration-[1400ms] ease-out-soft" style={{ transform: inView ? 'scaleX(1)' : 'scaleX(0)' }} />
        <p className="type-body mt-8 flex flex-wrap items-center justify-center gap-1.5 text-center text-muted">
          © 2026 Demo. Designed and built with care
          <Icon name="heart" className="size-3.5 animate-[beat_1.8s_ease-in-out_infinite] fill-secondary text-secondary" />
          by one team.
        </p>
      </div>
    </footer>
  )
}
