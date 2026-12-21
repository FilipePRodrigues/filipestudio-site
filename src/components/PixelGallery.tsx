import { useRef } from 'react'
import { PIXEL_ARTS } from '../data/content.ts'

export function PixelGallery() {
  const track = useRef<HTMLDivElement>(null)
  function move(direction: number) {
    const row = track.current
    if (!row) return
    const end = row.scrollWidth - row.clientWidth
    const next = row.scrollLeft + direction * row.clientWidth
    row.scrollTo({ left: direction > 0 && row.scrollLeft >= end - 2 ? 0 :
      direction < 0 && row.scrollLeft <= 2 ? end : next })
  }
  return (
    <section id="pixel-world" className="reveal mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8" aria-labelledby="pixels-title">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <span className="pixel-label">Bastidores</span>
          <h2 id="pixels-title" className="luxury-title mt-3 text-3xl font-bold sm:text-4xl">Um pouco de mim em pixels</h2>
        </div>
        <div className="flex gap-2">
          <button className="social-link" aria-label="Artes anteriores" onClick={() => move(-1)}>←</button>
          <button className="social-link" aria-label="Próximas artes" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div className="art-track" ref={track}>
        {PIXEL_ARTS.map(art => <img width={512} height={512} key={art.id} loading="lazy" src={art.src} alt={art.alt} />)}
      </div>
    </section>
  )
}
