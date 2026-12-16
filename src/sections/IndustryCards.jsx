import { ClientMark } from '../components/icons.jsx'
import { Button, Marker, Reveal, Words } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'
import { asset } from '../asset'

const industries = [
  {
    label: 'Fintech',
    text: 'Clear onboarding and dashboards for finance products where every number has to make sense.',
    image: asset('img/work-tower.webp'),
    alt: 'A glass office tower beside a tree-lined plaza',
    mark: 0,
  },
  {
    label: 'Logistics',
    text: 'Dense operational data arranged into calm tables, filters and mobile screens for busy teams.',
    image: asset('img/work-campus.webp'),
    alt: 'Aerial view of a logistics and technology campus',
    mark: 2,
  },
  {
    label: 'Developer tools',
    text: 'Documentation-friendly sites and component libraries your engineers can extend without starting over.',
    image: asset('img/work-facade.webp'),
    alt: 'A curved building facade with vertical fins',
    mark: 5,
  },
]

export default function IndustryCards() {
  const modal = useModal()
  const view = (label) => modal('info', { title: `Design for ${label.toLowerCase()}`, text: 'Case studies are placeholders in this demo. Book a call to talk through how we would approach your product.' })
  return (
    <section id="industries" aria-label="Industries we design for">
      <div className="frame section-y">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Words lines={['Built for teams that need design', 'without hiring a whole department.']} className="type-h2" />
          <Reveal variant="right" delay={250}>
            <Button icon="arrowRight" onClick={() => modal('book')}>See our approach</Button>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {industries.map((item, i) => {
            const wide = i === 2
            return (
              <Reveal as="li" key={item.label} delay={i * 150} className={wide ? 'md:max-lg:col-span-2' : ''}>
                {/* A fixed text height keeps the three text/photo splits aligned. */}
                <article className={`group flex h-full flex-col bg-surface ${wide ? 'md:max-lg:flex-row' : ''}`}>
                  <div className={`flex flex-col items-start p-6 md:h-[232px] xl:h-[220px] ${wide ? 'md:max-lg:h-auto md:max-lg:w-1/2' : ''}`}>
                    <p className="type-body-sm font-mono uppercase text-muted">{item.label}</p>
                    <p className="type-body-lg relative mt-4 pl-4">
                      <Marker className="absolute left-0 top-[9px] transition-transform duration-500 group-hover:rotate-45" />
                      {item.text}
                    </p>
                    <Button icon="arrowRight" className="ml-4 mt-4" onClick={() => view(item.label)}>View approach</Button>
                  </div>
                  <div className={`relative aspect-[4/3] overflow-hidden md:aspect-[5/4] ${wide ? 'md:max-lg:aspect-[4/3] md:max-lg:w-1/2' : ''}`}>
                    <Reveal variant="clip" delay={300 + i * 150} className="absolute inset-0">
                      <img src={item.image} alt={item.alt} loading="lazy" className="size-full scale-105 object-cover transition-transform duration-[1400ms] ease-out-soft group-hover:scale-[1.14]" />
                    </Reveal>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/75 to-transparent p-6 pt-16 text-on-primary">
                      <ClientMark n={item.mark} className="transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
                    </div>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
