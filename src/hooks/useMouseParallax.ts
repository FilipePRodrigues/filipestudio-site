import { useEffect } from 'react'

const grid = 10
const colors = ['#9963ff', '#618fff', '#27cfe8']

export function useMouseParallax(trigger?: unknown): void {
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const canvas = document.querySelector<HTMLCanvasElement>('.pixel-trail')
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const cells = new Map<number, {x: number; y: number; start: number; life: number; color: string; alpha: number}>()
    let frame = 0
    let last: {x: number; y: number; time: number} | undefined
    const leave = () => { last = undefined }

    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      leave()
      cells.clear()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    const resize = () => {
      reset()
      // One canvas pixel per CSS pixel keeps the grid crisp and inexpensive.
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const draw = (now: number) => {
      for (const [key, cell] of cells) {
        const age = Math.max(0, (now - cell.start) / cell.life)
        ctx.clearRect(cell.x, cell.y, grid, grid)
        if (age >= 1) {
          cells.delete(key)
          continue
        }
        ctx.globalAlpha = cell.alpha * (1 - age) ** 2
        ctx.fillStyle = cell.color
        ctx.fillRect(cell.x, cell.y, 5, 5)
      }
      frame = cells.size ? requestAnimationFrame(draw) : 0
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const { clientX: x, clientY: y } = event
      const time = performance.now()
      const from = last && time - last.time < 100 ? last : { x, y }
      const distance = Math.hypot(x - from.x, y - from.y)
      if (from === last && distance < 9) return
      const steps = Math.min(18, Math.max(1, Math.ceil(distance / grid)))
      const quiet = event.target instanceof Element && event.target.closest('a,button,input,select,textarea')
      for (let i = 1; i <= steps; i++) {
        const col = Math.floor((from.x + (x - from.x) * i / steps) / grid)
        const row = Math.floor((from.y + (y - from.y) * i / steps) / grid)
        for (let j = 0; j < 2; j++) {
          const offset = () => j ? Math.round((Math.random() - .5) * 6) : 0
          const px = (col + offset()) * grid
          const py = (row + offset()) * grid
          if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) continue
          cells.set(py * canvas.width + px, {
            x: px, y: py, start: time, life: 290 + Math.random() * 260,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: (quiet ? .42 : 1) * (j ? .09 + Math.random() * .12 : .30),
          })
        }
      }
      last = {x, y, time}
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const disconnect = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', resize)
      window.removeEventListener('blur', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
      reset()
    }
    function sync() {
      disconnect()
      if (!media.matches) return
      resize()
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('resize', resize)
      window.addEventListener('blur', leave)
      document.documentElement.addEventListener('pointerleave', leave)
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      media.removeEventListener('change', sync)
      disconnect()
    }
  }, [trigger])
}
