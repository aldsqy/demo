import { useInView } from '../hooks'
import { Icon } from './icons.jsx'

export function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, style, children, ...rest }) {
  const [ref, inView] = useInView({ threshold: 0.12 })
  return (
    <Tag ref={ref} data-reveal={variant} data-in={inView || undefined} style={{ '--delay': `${delay}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

/** Headline whose words rise one after another. `accent` words take the secondary colour. */
export function Words({ as: Tag = 'h2', lines, accent = [], className, delay = 0 }) {
  const [ref, inView] = useInView()
  let index = 0
  return (
    <Tag ref={ref} data-words="" data-in={inView || undefined} className={className} aria-label={lines.join(' ')}>
      {lines.map((line) => (
        <span key={line} className="block" aria-hidden="true">
          {line.split(' ').map((word, i) => {
            const wait = delay + 70 * index++
            return (
              <span key={`${word}-${i}`}>
                <span className="word">
                  <span style={{ '--delay': `${wait}ms` }} className={accent.includes(word) ? 'text-secondary' : ''}>{word}</span>
                </span>{' '}
              </span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  inverse: 'bg-background text-ink hover:bg-surface',
  soft: 'bg-surface text-ink hover:bg-line-strong',
  outline: 'border border-line-strong bg-background text-ink hover:border-ink',
}
const sizes = { sm: 'h-[34px] px-4', md: 'h-9 px-4', lg: 'h-[39px] px-4' }

export function Button({ variant = 'primary', size = 'md', icon, href, className = '', children, ...rest }) {
  const Tag = href ? 'a' : 'button'
  return (
    <Tag
      href={href}
      type={href ? undefined : 'button'}
      className={`group type-button relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap transition-[background-color,border-color,transform] duration-200 active:scale-[0.97] max-lg:min-h-11 ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
      {icon && <Icon name={icon} className="size-3.5 transition-transform duration-300 ease-out-soft group-hover:translate-x-1" />}
    </Tag>
  )
}

export function IconButton({ label, variant = 'bare', className = '', children, ...rest }) {
  const look = variant === 'tile' ? 'size-9 border border-line-strong hover:bg-surface' : 'size-8 hover:bg-surface'
  return (
    <button type="button" aria-label={label} title={label} className={`inline-flex shrink-0 items-center justify-center transition-colors max-lg:min-h-11 max-lg:min-w-11 ${look} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Badge({ className = '', children, ...rest }) {
  return (
    <span className={`type-caption inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-1 ${className}`} {...rest}>
      {children}
    </span>
  )
}

export function Marker({ pulse = false, className = '' }) {
  return <span aria-hidden="true" className={`inline-block size-1.5 shrink-0 bg-secondary ${pulse ? 'animate-[marker_2.4s_ease-in-out_infinite]' : ''} ${className}`} />
}

export function Eyebrow({ className = '', children }) {
  return (
    <p className={`type-eyebrow flex items-center gap-2 ${className}`}>
      <Marker />
      {children}
    </p>
  )
}

export function Tertiary({ className = '', children, ...rest }) {
  return (
    <button type="button" className={`group type-button inline-flex items-center gap-2 py-2 transition-colors max-lg:min-h-11 ${className}`} {...rest}>
      {children}
      <Icon name="arrowRight" className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  )
}
