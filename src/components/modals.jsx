import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useCycle, useReducedMotion } from '../hooks'
import { Icon, PlayIcon } from './icons.jsx'
import { Button, IconButton, Marker } from './ui.jsx'
import { asset } from '../asset'

const ModalContext = createContext(() => {})
export const useModal = () => useContext(ModalContext)

function Dialog({ title, onClose, wide, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [])
  // The native dialog traps focus and returns it to the trigger on close.
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className={`m-auto max-h-[92dvh] w-[calc(100%-32px)] rounded-md bg-background p-0 text-ink shadow-lg backdrop:animate-[fade-in_.3s_both] backdrop:bg-overlay open:animate-[rise_.35s_var(--ease-out-soft)_both] ${wide ? 'max-w-[860px]' : 'max-w-[460px]'}`}
    >
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="type-h3">{title}</h2>
          <IconButton label="Close" onClick={() => ref.current.close()}>
            <Icon name="close" />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function Choices({ legend, name, options }) {
  return (
    <fieldset>
      <legend className="type-label mb-2">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, i) => (
          <label key={option} className="type-body-sm cursor-pointer rounded-sm border border-line-strong px-2.5 py-2 transition-colors hover:border-ink has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-2 has-focus-visible:outline-focus">
            <input type="radio" name={name} value={option} defaultChecked={i === 0} className="sr-only" />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Booking() {
  const [sent, setSent] = useState(false)
  if (sent) {
    return (
      <div className="animate-[rise_.4s_both] py-6 text-center" role="status">
        <span className="mx-auto mb-4 flex size-12 animate-[pop_.45s_var(--ease-out-soft)_both] items-center justify-center rounded-full bg-success text-on-secondary">
          <Icon name="check" className="size-6 [stroke-dasharray:1] [stroke-dashoffset:1] animate-[draw_.6s_.25s_ease-out_forwards]" strokeWidth="2" />
        </span>
        <p className="type-h3">Looks good.</p>
        <p className="type-body mt-2 text-muted">This is a demo form, so nothing was sent or stored. Connect your booking tool to make it live.</p>
      </div>
    )
  }
  const field = 'type-body w-full rounded-md border border-line bg-background px-2.5 py-2 transition-colors focus:border-primary'
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
      <p className="type-body text-muted">A free discovery call to talk through your product, your users and what you want to launch.</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="type-label space-y-1">Name<input required name="name" autoComplete="name" placeholder="Your name" className={field} /></label>
        <label className="type-label space-y-1">Work email<input required type="email" name="email" autoComplete="email" placeholder="you@company.com" className={field} /></label>
      </div>
      <Choices legend="What do you need?" name="need" options={['Website', 'Mobile app', 'Dashboard', 'Design to code']} />
      <Choices legend="Preferred time" name="time" options={['Morning', 'Afternoon', 'Flexible']} />
      <Button type="submit" size="lg" icon="arrowRight" className="w-full">Request call</Button>
    </form>
  )
}

const scenes = [
  { step: 'Discover', line: 'Understand the product and its users', image: asset('img/window.webp') },
  { step: 'Design', line: 'Map flows, wireframe, then polish', image: asset('img/product.webp') },
  { step: 'Build', line: 'Components your engineers can extend', image: asset('img/work-facade.webp') },
  { step: 'Launch', line: 'Ship it, then keep improving', image: asset('img/hero.webp') },
]
const SCENE_MS = 3200

function Showreel() {
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(!reduced)
  const [index, setIndex] = useCycle(scenes.length, SCENE_MS, playing)
  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-md bg-primary">
        {scenes.map((scene, i) => (
          <div key={scene.step} className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`} aria-hidden={i !== index}>
            <img
              src={scene.image}
              alt=""
              className="size-full object-cover"
              style={{ animation: `kenburns ${SCENE_MS * 1.6}ms ease-out both`, animationPlayState: playing ? 'running' : 'paused' }}
              key={i === index ? 'on' : 'off'}
            />
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/85 to-transparent p-6 pt-16 text-on-primary">
          <div key={index} className="animate-[rise_.6s_both]" aria-live="polite">
            <p className="type-eyebrow flex items-center gap-2"><Marker />{`0${index + 1}`} · {scenes[index].step}</p>
            <p className="type-h3 mt-1">{scenes[index].line}</p>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <IconButton label={playing ? 'Pause' : 'Play'} variant="tile" onClick={() => setPlaying((p) => !p)}>
          <PlayIcon paused={!playing} />
        </IconButton>
        <div className="grid flex-1 grid-cols-4 gap-1">
          {scenes.map((scene, i) => (
            <button key={scene.step} type="button" onClick={() => setIndex(i)} className="py-2 text-left" aria-label={`Show ${scene.step}`} aria-current={i === index}>
              <span className="block h-0.5 overflow-hidden bg-surface">
                <span
                  key={`${index}-${playing}`}
                  className="block h-full origin-left bg-secondary"
                  style={i < index ? undefined : i > index ? { transform: 'scaleX(0)' } : playing ? { animation: `progress ${SCENE_MS}ms linear both` } : { transform: 'scaleX(0.04)' }}
                />
              </span>
              <span className={`type-caption mt-1 block ${i === index ? 'text-ink' : 'text-muted'}`}>{scene.step}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ModalProvider({ children }) {
  const [modal, setModal] = useState(null)
  const open = useCallback((type, detail) => setModal({ type, ...detail }), [])
  const close = () => setModal(null)
  return (
    <ModalContext.Provider value={open}>
      {children}
      {modal?.type === 'book' && <Dialog title="Book a discovery call" onClose={close}><Booking /></Dialog>}
      {modal?.type === 'reel' && <Dialog title="How a project moves" onClose={close} wide><Showreel /></Dialog>}
      {modal?.type === 'info' && (
        <Dialog title={modal.title} onClose={close}>
          <p className="type-body text-muted">{modal.text ?? 'This page is a placeholder in the demo site. Add your own content before launch.'}</p>
          <Button className="mt-6" icon="arrowRight" onClick={() => open('book')}>Book call</Button>
        </Dialog>
      )}
    </ModalContext.Provider>
  )
}
