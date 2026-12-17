import { useInView } from '../hooks'
import { Icon } from '../components/icons.jsx'
import { Button, Reveal, Words } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'

const reassurance = ['Free discovery call', 'Per project or monthly', 'Documented handoff']
const cells = [
  ['shield', 'Design system'],
  ['globe', 'Responsive layouts'],
  ['badge', 'Tested prototypes'],
  ['document', 'Developer handoff'],
  ['lock', 'Clean code'],
]

export default function FinalCta() {
  const modal = useModal()
  const [ref, inView] = useInView({ threshold: 0.4 })
  const spotlight = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`)
    e.currentTarget.style.setProperty('--spot', '1')
  }
  return (
    <section id="contact" aria-label="Book a call">
      <div className="frame section-y">
        <div
          className="relative flex min-h-[430px] flex-col md:-mx-3 lg:-mx-5 items-center overflow-hidden border-t border-line px-4 pb-16 pt-[120px] text-center max-md:border-x max-md:pt-16"
          onPointerMove={spotlight}
          onPointerLeave={(e) => e.currentTarget.style.setProperty('--spot', '0')}
        >
          <div aria-hidden="true" className="dot-grid absolute inset-0" />
          <div
            aria-hidden="true"
            className="dot-grid-accent absolute inset-0 transition-opacity duration-500"
            style={{ opacity: 'var(--spot, 0)', maskImage: 'radial-gradient(170px at var(--x, 50%) var(--y, 50%), #000, transparent)' }}
          />
          <div aria-hidden="true" className="dot-grid-accent roam absolute inset-0 opacity-60" />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(52%_52%_at_50%_52%,var(--color-background)_40%,transparent)]" />

          <Words lines={['Launch with clarity.']} accent={['clarity.']} className="type-display relative" />
          <Reveal delay={300} className="relative mt-8 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">
            <Button size="lg" icon="arrowRight" onClick={() => modal('book')}>Book call</Button>
            <Button size="lg" variant="soft" href="#industries">See work</Button>
          </Reveal>
          <ul ref={ref} className="relative mt-4 flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
            {reassurance.map((item, i) => (
              <li key={item} className="type-body-sm flex items-center gap-1.5 text-muted">
                <Icon
                  name="check"
                  className="size-3.5 text-success [stroke-dasharray:1]"
                  strokeWidth="2.2"
                  style={{ strokeDashoffset: inView ? 0 : 1, transition: `stroke-dashoffset .7s ${500 + i * 220}ms` }}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <ul className="grid grid-cols-2 border-t border-line max-md:border-x md:-mx-3 md:grid-cols-6 lg:-mx-5 lg:grid-cols-5 lg:border-b">
          {cells.map(([icon, label], i) => (
            <Reveal
              as="li"
              key={label}
              delay={i * 110}
              className={`group flex h-[87px] items-center justify-center gap-2.5 border-line px-2 max-lg:border-b lg:border-l lg:first:border-l-0 ${i === 4 ? 'max-md:col-span-2' : 'max-md:odd:border-r'} ${i < 3 ? 'md:max-lg:col-span-2' : 'md:max-lg:col-span-3'} ${i === 2 || i === 4 ? '' : 'md:max-lg:border-r'}`}
            >
              <Icon name={icon} strokeWidth="1.1" className="draw size-8 shrink-0 transition-transform duration-500 ease-out-soft group-hover:-translate-y-1 group-hover:text-secondary" />
              <span className="type-label">{label}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
