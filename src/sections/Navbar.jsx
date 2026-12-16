import { useCallback, useEffect, useState } from 'react'
import { useDismiss, useScrollState } from '../hooks'
import { Icon } from '../components/icons.jsx'
import { Button, IconButton, Marker } from '../components/ui.jsx'
import { useModal } from '../components/modals.jsx'

const items = [
  { label: 'Services', href: '#services', menu: ['Website design', 'Mobile app design', 'Dashboard design', 'Framer development', 'Design to code'] },
  { label: 'Solutions', href: '#industries', menu: ['For SaaS founders', 'For product managers', 'For engineering teams', 'For marketing teams'] },
  { label: 'Process', href: '#process' },
  { label: 'Resources', href: '#toolkit' },
  { label: 'Pricing', href: '#contact' },
]

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section').forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])
  return active
}

function Menu({ children, className = '' }) {
  return (
    <ul className={`absolute top-full z-10 min-w-52 animate-[menu-in_.2s_var(--ease-out-soft)_both] rounded-md border border-line bg-background p-1 shadow-md ${className}`}>
      {children}
    </ul>
  )
}

function NavItem({ item, active, open, setOpen, index }) {
  const close = useCallback(() => setOpen((o) => (o === item.label ? null : o)), [item.label, setOpen])
  const ref = useDismiss(open, close)
  return (
    <li
      ref={ref}
      className="relative animate-[drop_.6s_var(--ease-out-soft)_both]"
      style={{ animationDelay: `${120 + index * 60}ms` }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(item.menu ? item.label : null)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && close()}
    >
      <a
        href={item.href}
        aria-haspopup={item.menu ? 'true' : undefined}
        aria-expanded={item.menu ? open : undefined}
        aria-current={active ? 'location' : undefined}
        onClick={() => setOpen(null)}
        onFocus={() => setOpen(item.menu ? item.label : null)}
        className={`type-nav group relative block py-5 transition-colors hover:text-ink ${active || open ? 'text-ink' : 'text-muted'}`}
      >
        {item.label}
        <span className={`absolute inset-x-0 bottom-3.5 h-px origin-left bg-ink transition-transform duration-300 ease-out-soft group-hover:scale-x-100 ${active ? 'scale-x-100' : 'scale-x-0'}`} />
      </a>
      {item.menu && open && (
        <Menu className="-left-3">
          {item.menu.map((entry, i) => (
            <li key={entry} className="animate-[rise_.3s_both]" style={{ animationDelay: `${i * 35}ms` }}>
              <a href={item.href} onClick={() => setOpen(null)} className="group type-body-sm flex items-center justify-between gap-4 rounded-sm px-2 py-2 hover:bg-surface">
                {entry}
                <Icon name="arrowRight" className="size-3 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
              </a>
            </li>
          ))}
        </Menu>
      )}
    </li>
  )
}

function Language() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss(open, close)
  return (
    <div ref={ref} className="relative">
      <IconButton label="Choose language" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="globe" />
      </IconButton>
      {open && (
        <Menu className="right-0">
          <li>
            <button type="button" onClick={close} className="type-body-sm flex w-full items-center justify-between rounded-sm bg-surface px-2 py-2">
              English <Icon name="check" className="size-3.5" />
            </button>
          </li>
          <li className="type-body-sm px-2 py-2 text-muted">More languages soon</li>
        </Menu>
      )}
    </div>
  )
}

export default function Navbar() {
  const modal = useModal()
  const active = useActiveSection()
  const { scrolled, progress } = useScrollState()
  const [open, setOpen] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const signIn = () => modal('info', { title: 'Client portal', text: 'The client portal is invite only. Book a call and we will set yours up when the project starts.' })

  return (
    <header className={`sticky top-0 z-40 bg-background/95 backdrop-blur transition-shadow duration-300 ${scrolled ? 'shadow-sm' : ''}`}>
      <div className="frame">
        <div className="flex h-[63px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-4 xl:px-6">
          <a href="#main" className="type-wordmark group inline-flex animate-[drop_.6s_var(--ease-out-soft)_both] items-center justify-self-start" aria-label="Demo, back to top">
            Demo
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-5 xl:gap-8">
              {items.map((item, i) => (
                <NavItem key={item.label} item={item} index={i} active={active === item.href} open={open === item.label} setOpen={setOpen} />
              ))}
            </ul>
          </nav>

          <div className="flex animate-[drop_.6s_.4s_var(--ease-out-soft)_both] items-center justify-end justify-self-end">
            <div className="hidden items-center lg:flex">
              <Language />
              <IconButton label="Sign in" className="ml-1 xl:ml-4" onClick={signIn}>
                <Icon name="signIn" />
              </IconButton>
              <Button variant="outline" size="sm" className="ml-2 min-w-[92px] xl:ml-3 xl:min-w-[104px]" onClick={() => modal('book')}>Book call</Button>
            </div>
            <Button size="sm" className="ml-2 min-w-[104px] max-md:hidden" onClick={() => modal('book')}>Start project</Button>
            <IconButton label={drawer ? 'Close menu' : 'Open menu'} aria-expanded={drawer} className="ml-2 lg:hidden" onClick={() => setDrawer((d) => !d)}>
              <Icon name={drawer ? 'close' : 'menu'} />
            </IconButton>
          </div>
        </div>

        {drawer && (
          <nav aria-label="Mobile" className="max-h-[calc(100dvh-63px)] overflow-y-auto pb-6 lg:hidden">
            <ul>
              {items.map((item, i) => (
                <li key={item.label} className="animate-[rise_.4s_both] border-t border-line" style={{ animationDelay: `${i * 45}ms` }}>
                  <a href={item.href} onClick={() => setDrawer(false)} className="type-body-lg flex min-h-11 items-center justify-between">
                    {item.label}
                    <Icon name="arrowRight" className="size-3.5 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="animate-[rise_.4s_.25s_both] border-t border-line pt-2">
              <p className="type-body-sm flex min-h-11 items-center gap-2 text-muted"><Icon name="globe" />English</p>
              <button type="button" onClick={() => { setDrawer(false); signIn() }} className="type-body-sm flex min-h-11 w-full items-center gap-2 text-muted">
                <Icon name="signIn" />Sign in
              </button>
              <Button variant="outline" className="mt-2 w-full" onClick={() => { setDrawer(false); modal('book') }}>Book call</Button>
              <Button className="mt-2.5 w-full" onClick={() => { setDrawer(false); modal('book') }}>
                <Marker />Start project
              </Button>
            </div>
          </nav>
        )}
      </div>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left bg-secondary" style={{ transform: `scaleX(${progress})` }} />
    </header>
  )
}
