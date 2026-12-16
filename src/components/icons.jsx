// Original thin-line icons, abstract tool glyphs and fictional client marks.

const paths = {
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c2.6 2.5 3.8 5.500 3.8 9s-1.2 6.500-3.8 9c-2.6-2.500-3.8-5.500-3.8-9S9.400 5.500 12 3',
  signIn: 'M14 4h5v16h-5M4 12h10M10.500 8.500L14 12l-3.500 3.500',
  arrowRight: 'M4 12h15M13.500 6.500L19 12l-5.500 5.500',
  arrowLeft: 'M20 12H5M10.500 6.500L5 12l5.500 5.500',
  chevronRight: 'M9 5.500l6.500 6.500L9 18.500',
  chevronDown: 'M5.500 9l6.500 6.500L18.500 9',
  menu: 'M4 8h16M4 16h16',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  shield: 'M12 3l7.500 3v5.500c0 4.600-3.100 8-7.500 9.500c-4.400-1.500-7.500-4.900-7.500-9.500V6zM8.800 12l2.200 2.200 4.200-4.400',
  badge: 'M12 3l2.300 1.700 2.800.1.9 2.700 2.200 1.700-.8 2.800.8 2.800-2.200 1.700-.9 2.700-2.800.1L12 21l-2.300-1.700-2.800-.1-.9-2.700-2.200-1.7.8-2.8-.8-2.8 2.2-1.7.9-2.7 2.8-.1zM8.800 12l2.200 2.200 4.200-4.400',
  document: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  lock: 'M6 10.500h12v10H6zM8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3M12 14.500v2.500',
  mail: 'M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500',
  heart: 'M12 20C6 16 3.500 12.800 3.500 9.400A4.400 4.400 0 0 1 12 7.600a4.400 4.400 0 0 1 8.5 1.8C20.500 12.800 18 16 12 20z',
}

export function Icon({ name, className = 'size-[18px]', strokeWidth = 1.4, ...rest }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...rest}>
      <path d={paths[name]} pathLength="1" />
    </svg>
  )
}

export function PlayIcon({ paused = true, className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      {paused ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}
    </svg>
  )
}

const glyphs = [
  <path key="0" d="M5 5h6v6H5zM13 13h6v6h-6z" />,
  <path key="1" d="M12 4l8 14H4z" />,
  <><circle cx="9" cy="12" r="5" /><circle cx="15" cy="12" r="5" /></>,
  <path key="3" d="M5 17V7h7a5 5 0 0 1 0 10z" />,
  <path key="4" d="M4 8c4-5 12 5 16 0M4 16c4-5 12 5 16 0" />,
  <path key="5" d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18" />,
  <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2.4" fill="currentColor" /></>,
  <path key="7" d="M12 3l9 9-9 9-9-9z" />,
  <path key="8" d="M4 18a8 8 0 0 1 16 0M8 18a4 4 0 0 1 8 0" />,
  <path key="9" d="M5 5h14v4H5zM5 15h9v4H5z" />,
  <path key="10" d="M6 20V4l12 8z M6 12h6" />,
  <path key="11" d="M12 4a8 8 0 1 0 8 8h-8z" />,
  <path key="12" d="M4 4l16 16M4 20l7-7M13 11l7-7" />,
]

export function Glyph({ n, className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" className={className} aria-hidden="true">
      {glyphs[n % glyphs.length]}
    </svg>
  )
}

const marks = [
  <path key="a" d="M3 18L10 4l4 8-3 6zM13 18l4-8 4 8z" />,
  <><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.6" /><circle cx="15.5" cy="8.5" r="3" /></>,
  <path key="c" d="M4 4h7v16H4zM13 4a8 8 0 0 1 0 16z" />,
  <path key="d" d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />,
  <path key="e" d="M3 7l9-4 9 4-9 4zM3 12l9 4 9-4v3l-9 4-9-4z" />,
  <path key="f" d="M4 20V4h4l8 10V4h4v16h-4L8 10v10z" />,
  <path key="g" d="M12 3a9 9 0 0 1 9 9h-5a4 4 0 0 0-4-4zM12 21a9 9 0 0 1-9-9h5a4 4 0 0 0 4 4z" />,
  <path key="h" d="M4 4h16v4H8v3h10v4H8v5H4z" />,
  <><rect x="3" y="3" width="8" height="8" /><circle cx="17" cy="7" r="4" /><circle cx="7" cy="17" r="4" /><rect x="13" y="13" width="8" height="8" /></>,
  <path key="j" d="M2 15c4 0 4-7 10-7s6 7 10 7v3c-6 0-6-7-10-7S8 18 2 18z" />,
]

export const clientNames = ['Vantora', 'quillbase', 'HALDEN', 'Mirafold', 'ostrio', 'NIMBRA', 'Ferrow', 'Kovaly', 'pellio', 'Brightmoor']

const styles = [
  'font-semibold tracking-tight', 'font-medium', 'text-[13px] font-bold tracking-[0.18em]', 'font-heading text-[19px]',
  'font-bold tracking-tight', 'text-[13px] font-medium tracking-[0.22em]', 'font-heading italic text-[19px]',
  'font-semibold', 'font-medium tracking-tight', 'font-heading text-[18px]',
]

export function ClientMark({ n, className = '' }) {
  const i = n % clientNames.length
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap text-base ${className}`}>
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">{marks[i]}</svg>
      <span className={styles[i]}>{clientNames[i]}</span>
    </span>
  )
}
