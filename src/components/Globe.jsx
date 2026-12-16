import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks'

const rad = Math.PI / 180
const toXYZ = (lat, lon) => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)]

// Fibonacci sphere, thinned into invented "land" clusters.
const points = Array.from({ length: 1500 }, (_, i) => {
  const y = 1 - (i / 1499) * 2
  const r = Math.sqrt(1 - y * y)
  const t = i * 2.399963
  const p = [Math.cos(t) * r, y, Math.sin(t) * r]
  const land = Math.sin(p[0] * 4.1 + 1.3) + Math.sin(p[1] * 5.2 - p[2] * 2.3) + Math.sin(p[2] * 3.7 + p[0] * 2.9 + 2)
  return { p, land, hot: i % 89 === 0 }
}).filter((d) => d.land > 0.35)

// One constellation of markets per selector row.
const routes = [
  [[38, -20], [12, 24], [46, 52]],
  [[-8, 70], [30, 110], [50, 40]],
  [[52, 130], [10, 160], [-28, 120]],
  [[20, -140], [44, -88], [-12, -60]],
  [[-32, -30], [8, -74], [36, -36]],
]

export default function Globe({ focus = 0, className = '' }) {
  const canvasRef = useRef(null)
  const focusRef = useRef(focus)
  const reduced = useReducedMotion()
  focusRef.current = focus

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let size = 0
    let frame = 0
    let yaw = 0
    let visible = false
    let last = 0

    const draw = (time) => {
      const delta = Math.min(50, time - (last || time))
      last = time
      const route = routes[focusRef.current % routes.length]
      const goal = -route[0][1] * rad - 0.35
      const diff = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw))
      yaw += diff * 0.02 + (reduced ? 0 : delta * 0.00003)
      const sway = reduced ? 0 : Math.sin(time / 4200) * 0.25
      const tilt = 0.38
      const cy = Math.cos(yaw + sway), sy = Math.sin(yaw + sway), ct = Math.cos(tilt), st = Math.sin(tilt)
      const R = size * 0.46
      const project = ([x, y, z]) => {
        const x1 = x * cy + z * sy
        const z1 = -x * sy + z * cy
        const y2 = y * ct - z1 * st
        return [size / 2 + x1 * R, size / 2 - y2 * R, y * st + z1 * ct]
      }
      const line = (list, color) => {
        for (const front of [false, true]) {
          ctx.strokeStyle = color
          ctx.globalAlpha = front ? 0.22 : 0.07
          ctx.beginPath()
          let pen = false
          for (const p of list) {
            const [x, y, z] = project(p)
            if (z >= 0 === front) {
              if (pen) ctx.lineTo(x, y)
              else ctx.moveTo(x, y)
              pen = true
            } else pen = false
          }
          ctx.stroke()
        }
      }

      const style = getComputedStyle(canvas)
      const ink = style.color
      const accent = style.getPropertyValue('--color-secondary')
      ctx.clearRect(0, 0, size, size)
      ctx.lineWidth = 1
      for (let lon = 0; lon < 360; lon += 30) line(Array.from({ length: 61 }, (_, i) => toXYZ(-90 + i * 3, lon)), ink)
      for (let lat = -60; lat <= 60; lat += 30) line(Array.from({ length: 73 }, (_, i) => toXYZ(lat, i * 5)), ink)

      for (const d of points) {
        const [x, y, z] = project(d.p)
        ctx.globalAlpha = z > 0 ? 0.25 + z * 0.55 : 0.08
        ctx.fillStyle = d.hot ? accent : ink
        const s = d.hot ? 3.4 : 1.7
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
      }

      for (let i = 1; i < route.length; i++) {
        const a = toXYZ(...route[0]), b = toXYZ(...route[i])
        const arc = Array.from({ length: 41 }, (_, k) => {
          const t = k / 40
          const v = a.map((c, j) => c * (1 - t) + b[j] * t)
          const len = Math.hypot(...v)
          const lift = 1 + Math.sin(t * Math.PI) * 0.16
          return v.map((c) => (c / len) * lift)
        })
        ctx.strokeStyle = accent
        ctx.lineWidth = 1.4
        ctx.globalAlpha = 0.9
        ctx.beginPath()
        arc.map(project).forEach(([x, y, z], k) => (k && z > -0.15 ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.stroke()
        const [x, y, z] = project(arc[Math.floor(((time / 2200 + i * 0.4) % 1) * 40)])
        if (z > -0.1) {
          ctx.fillStyle = ink
          ctx.beginPath()
          ctx.arc(x, y, 2.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      for (const stop of route) {
        const [x, y, z] = project(toXYZ(...stop))
        if (z < 0) continue
        const pulse = (time / 1600) % 1
        ctx.fillStyle = accent
        ctx.globalAlpha = 1
        ctx.fillRect(x - 3, y - 3, 6, 6)
        ctx.strokeStyle = accent
        ctx.globalAlpha = 1 - pulse
        ctx.strokeRect(x - 3 - pulse * 8, y - 3 - pulse * 8, 6 + pulse * 16, 6 + pulse * 16)
      }
      ctx.globalAlpha = 1
      if (visible && !reduced) frame = requestAnimationFrame(draw)
    }

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      size = canvas.clientWidth
      canvas.width = canvas.height = size * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    }
    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(canvas)
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      last = 0
      cancelAnimationFrame(frame)
      if (visible) frame = requestAnimationFrame(draw)
    })
    viewObserver.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      viewObserver.disconnect()
    }
  }, [reduced])

  return <canvas ref={canvasRef} className={`aspect-square text-on-primary ${className}`} role="img" aria-label="Rotating globe showing products reaching several markets" />
}
