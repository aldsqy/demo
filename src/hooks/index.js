import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'
const subscribe = (cb) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', cb)
  return () => media.removeEventListener('change', cb)
}

export const useReducedMotion = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)

/** `once` keeps the value true after the first sighting; otherwise it tracks visibility. */
export function useInView({ once = true, threshold = 0.18, rootMargin = '0px 0px -6% 0px' } = {}) {
  const [node, setNode] = useState(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) observer.disconnect()
        } else if (!once) setInView(false)
      },
      { threshold, rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, once, threshold, rootMargin])
  return [setNode, inView]
}

export function useCountUp(target, active, duration = 1600) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!active || reduced) return undefined
    let frame
    let start
    const step = (now) => {
      start ??= now
      const t = Math.min(1, (now - start) / duration)
      setValue(Math.round(target * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, active, duration, reduced])
  return reduced ? target : value
}

/** Steps 0..length-1 while active. Choosing a step restarts its timer. */
export function useCycle(length, ms, active = true) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!active || reduced) return undefined
    const id = setTimeout(() => setIndex((i) => (i + 1) % length), ms)
    return () => clearTimeout(id)
  }, [index, length, ms, active, reduced])
  return [index, setIndex]
}

export function useScrollState() {
  const [state, setState] = useState({ scrolled: false, progress: 0 })
  useEffect(() => {
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setState({ scrolled: window.scrollY > 8, progress: max > 0 ? window.scrollY / max : 0 })
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])
  return state
}

export function useViewportWidth() {
  const [width, setWidth] = useState(() => document.documentElement.clientWidth)
  useEffect(() => {
    const read = () => setWidth(document.documentElement.clientWidth)
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])
  return width
}

/** Close a floating layer on Escape or a press outside of it. */
export function useDismiss(open, onClose) {
  const ref = useRef(null)
  const close = useCallback(() => onClose(), [onClose])
  useEffect(() => {
    if (!open) return undefined
    const key = (e) => e.key === 'Escape' && close()
    const press = (e) => !ref.current?.contains(e.target) && close()
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', press)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', press)
    }
  }, [open, close])
  return ref
}
