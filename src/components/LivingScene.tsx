import { useEffect, useRef } from 'react'
import { assetUrl } from '../lib/asset.ts'

type Context = CanvasRenderingContext2D
const { sin, cos, PI } = Math

function coffee(ctx: Context, t: number) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.shadowColor = '#fff4d6'
  ctx.shadowBlur = 5
  for (let i = 0; i < 3; i++) {
    const phase = t * 2 + i * 2.1
    for (let j = 0; j < 28; j++) {
      const u = j / 28
      const x = (v: number) => 415 + i * 9 + v * (9 * sin(phase - v * 8) + 10 * sin(t + i))
      ctx.strokeStyle = `rgba(255,250,236,${.24 * (1-u) * (1 + sin(phase - u * 6))})`
      ctx.lineWidth = 1.8 + u * 6
      ctx.beginPath()
      ctx.moveTo(x(u), 297 - j * 2.6)
      ctx.lineTo(x(u + 1/28), 297 - (j+1) * 2.6)
      ctx.stroke()
    }
  }
  ctx.restore()
}

function lake(ctx: Context, t: number) {
  for (let i = 0; i < 48; i++) {
    const p = t * 1.6 + i * 3.7
    const y = 232 + i * 2.85
    ctx.fillStyle = `rgba(255,240,169,${.44 * (1 + sin(p)) / 2})`
    ctx.fillRect(158 + 16 * sin(i * 33) + 6 * cos(p), y, 12 + 9 * sin(p), 1.1)
  }
  for (let i = 0; i < 5; i++) {
    const x = (t * 26 + 220 - i * 26) % 490 - 30
    const y = 48 + sin(i * 5) * 11 + sin(t + i) * 3 - x * .064
    const wing = 4 * sin(t * 6 + i * 3) - 1
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(.7 + .16 * (i % 3), .8)
    ctx.globalAlpha = Math.min(1, Math.max(0,(360-x)/90))
    ctx.fillStyle = '#282443'
    ctx.beginPath()
    ctx.moveTo(-9,wing)
    ctx.quadraticCurveTo(-3,wing-1,0,0)
    ctx.quadraticCurveTo(4,wing-1,9,wing)
    ctx.quadraticCurveTo(4,wing+1,0,2.5)
    ctx.fill()
    ctx.restore()
  }
}

// Feather the edges of each moving canopy where it meets the stationary branches.
function canopy(image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const patch = document.createElement('canvas')
  patch.width = w*2
  patch.height = h*2
  const c = patch.getContext('2d')!
  // Normalize both responsive sources to the original animation coordinates.
  c.drawImage(image, -x*2, -y*2, 1260, 840)
  c.globalCompositeOperation = 'destination-in'
  c.scale(w,h)
  const edge = c.createRadialGradient(1,1,.54,1,1,1)
  edge.addColorStop(0,'black')
  edge.addColorStop(1,'transparent')
  c.fillStyle = edge
  c.fillRect(0,0,2,2)
  return (ctx: Context, angle: number) => {
    ctx.save()
    ctx.translate(x+w,y+h*.5)
    ctx.rotate(angle)
    ctx.drawImage(patch,-w,-h*.5,w,h)
    ctx.restore()
  }
}

export function LivingScene({ scene, alt }: { scene: 'triatlo' | 'vendas'; alt: string }) {
  const picture = useRef<HTMLImageElement>(null)
  const layer = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const img = picture.current!
    const ctx = layer.current?.getContext('2d')
    if (!ctx) return
    const water = scene === 'triatlo'
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let visible = false
    let frame = 0
    let last = 0
    let branches: ReturnType<typeof canopy>[] = []
    ctx.setTransform(2,0,0,2,0,0)
    function render(now: number) {
      frame = requestAnimationFrame(render)
      if (!ctx || now-last < 32) return
      last = now
      const t = now/1000
      ctx.clearRect(0,0,630,420)
      branches.forEach((draw,i) => draw(ctx, .014*sin(t*1.5+i) + .005*sin(t*3.4+i)))
      for (let i=0; i<7; i++) {
        const p = (t*.14 + i*.37)%1
        ctx.save()
        ctx.translate(340 + i*37 + p*22 + 8*sin(t*2+i), (water ? 24 : 52) + p*105)
        ctx.rotate(i + p*9)
        ctx.globalAlpha = .85*sin(PI*p)
        ctx.fillStyle = water ? '#83559c' : '#ce519e'
        ctx.beginPath()
        ctx.ellipse(0,0,2.5,1.3,0,0,2*PI)
        ctx.fill()
        ctx.restore()
      }
      if (water) lake(ctx,t)
      else coffee(ctx,t)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0,0,630,420)
      if (!visible || !motion.matches || !img.naturalWidth || document.hidden) return
      if (!branches.length) branches = water
        ? [canopy(img,295,0,154,61),canopy(img,427,0,118,53),canopy(img,544,124,80,62)]
        : [canopy(img,268,0,166,85),canopy(img,422,66,130,77),canopy(img,12,239,124,105)]
      frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(img)
    img.addEventListener('load',sync)
    motion.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      img.removeEventListener('load',sync)
      motion.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
    }
  }, [scene])
  return (
    <div className="story-art">
      <picture>
        <source
          type="image/webp"
          srcSet={`${assetUrl('/studio-' + scene + '-720.webp')} 720w, ${assetUrl('/studio-' + scene + '-1260.webp')} 1260w`}
          sizes="(max-width: 840px) 110vw, (max-width: 1560px) 63vw, 880px"
        />
        <img ref={picture} src={assetUrl('/studio-' + scene + '.jpg')} width="1260" height="840"
          alt={alt} loading="lazy" decoding="async" />
      </picture>
      <canvas ref={layer} width="1260" height="840" aria-hidden="true" />
    </div>
  )
}
