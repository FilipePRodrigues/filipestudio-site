import { useEffect, useRef } from 'react'

const { cos, sin, hypot, PI } = Math

// Each ring is perpendicular to the tangent of the knot at its center.
const rings = Array.from({ length: 288 }, (_, i) => {
  const t = i * PI / 144
  const x = 72 * (sin(t) + 2 * sin(2*t))
  const y = 72 * (cos(t) - 2 * cos(2*t)) + 36
  const dx = cos(t) + 4*cos(2*t), dy = -sin(t) + 4*sin(2*t), dz = -3.6*cos(3*t)
  return {
    x, y, z: -86.4 * sin(3*t),
    dx, dy, dz, radiusScale: 67 / hypot(dx, dy, dz),
    color: `hsl(${231 - x*.23 + y*.06} 98% ${67 - sin(3*t)*9}%)`,
  }
})

export function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const mouse = matchMedia('(hover: hover) and (pointer: fine)')
    let x = 0, y = 0, tx = 0, ty = 0
    let frame = 0, previous = 0, phase = 0
    let visible = false
    let paper = ''

    const draw = (now: number) => {
      frame = 0
      const elapsed = Math.min(50, now - previous)
      previous = now
      const ease = 1 - Math.exp(-elapsed / 175)
      x += (tx - x) * ease
      y += (ty - y) * ease
      if (motion.matches) phase += elapsed * .00048
      else phase = x = y = 0
      const yaw = x * .43 + .10 * sin(phase)
      const pitch = -y * .34 + .07 * sin(phase * .8)
      const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch)
      const rotate = (u: number, v: number, w: number) => {
        const depth = a*w - b*u
        return { x: a*u + b*w, y: c*v - d*depth, z: d*v + c*depth }
      }
      const projected = rings.map(r => ({
        ...rotate(r.x,r.y,r.z), normal: rotate(r.dx,r.dy,r.dz), radiusScale: r.radiusScale, color: r.color,
      })).sort((p,q) => p.z - q.z)

      const size = canvas.width
      ctx.clearRect(0,0,size,size)
      ctx.save()
      ctx.translate(size/2,size/2)
      ctx.scale(size/620,size/620)
      ctx.translate(x*9,y*7 + 7*sin(phase))
      ctx.rotate(.33 + .06*sin(phase*.7))
      ctx.lineWidth = 1.55
      ctx.fillStyle = paper
      for (const ring of projected) {
        const n = ring.normal
        const radius = ring.radiusScale * Math.abs(n.z)
        ctx.beginPath()
        ctx.ellipse(ring.x,ring.y,radius,67,Math.atan2(n.y,n.x),0,2*PI)
        ctx.globalAlpha = .15
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.strokeStyle = ring.color
        ctx.stroke()
      }
      ctx.restore()
      if (visible && motion.matches) frame = requestAnimationFrame(draw)
    }
    const refresh = () => {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden) return
      paper = getComputedStyle(canvas).getPropertyValue('--paper').trim()
      const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))
      if (size !== canvas.width) canvas.width = canvas.height = size
      draw(performance.now())
    }
    const center = () => { tx = ty = 0 }
    const move = (e: PointerEvent) => {
      if (!visible || !motion.matches || !mouse.matches || e.pointerType !== 'mouse') return
      const rect = canvas.getBoundingClientRect()
      const limit = (v: number) => Math.max(-1, Math.min(1, v))
      tx = limit((e.clientX - rect.left - rect.width/2) / (rect.width*.85))
      ty = limit((e.clientY - rect.top - rect.height/2) / (rect.height*.85))
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) center()
      refresh()
    })
    const resize = new ResizeObserver(refresh)
    const theme = new MutationObserver(refresh)
    visibility.observe(canvas)
    resize.observe(canvas)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    document.addEventListener('visibilitychange', refresh)
    motion.addEventListener('change', refresh)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', center)
    document.documentElement.addEventListener('pointerleave', center)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      theme.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      motion.removeEventListener('change', refresh)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', center)
      document.documentElement.removeEventListener('pointerleave', center)
    }
  }, [])
  return <div className="sculpture" aria-hidden="true"><canvas ref={ref} width="620" height="620" /></div>
}
