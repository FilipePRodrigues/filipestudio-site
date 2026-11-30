import { PIXEL_ARTS } from '../data/content.ts'

type PixelArt = (typeof PIXEL_ARTS)[number]

type PixelGalleryHeader = {
  pixelLabel: string
  title: string
  description: string
}

type PixelGalleryProps = {
  /** Override the header texts (defaults preserve current copy). */
  header?: Partial<PixelGalleryHeader>
  /** Override the list of arts (defaults to PIXEL_ARTS). */
  arts?: readonly PixelArt[]
}

const DEFAULT_HEADER: PixelGalleryHeader = {
  pixelLabel: '// pixel gallery',
  title: 'Um pouco de mim em pixels',
  description: 'Dev, atleta e criador — a mesma energia que eu levo pros projetos.',
}

/**
 * Legendas `fig. NN ·` da prancha (fase-2 §6 — "prancha de catálogo técnico").
 * Ordem idêntica a `PIXEL_ARTS` (content.ts intocado).
 */
const FIG_LABELS = [
  'codando',
  'treinando',
  'negociando',
  'correndo',
  'pensando',
  'apontando',
  'setup_codigo',
  'viagem',
  'planejando',
  'comemorando',
  'lifestyle',
  'headphone',
] as const

/**
 * Prancha de figuras estática (FS-010.8 — aposentadoria do Flight, plano §1.3).
 * 12 `figure` catalogadas `fig. 01 · codando` … `fig. 12 · headphone`, cada
 * frame com `data-image-reveal` (contrato motion §3.5). SEM `[data-flight-section]`:
 * a câmera 3D (`setupFlightScene`) foi removida de `motion.ts`.
 */
export function PixelGallery({ header, arts }: PixelGalleryProps = {}) {
  const resolvedHeader: PixelGalleryHeader = {
    pixelLabel: header?.pixelLabel ?? DEFAULT_HEADER.pixelLabel,
    title: header?.title ?? DEFAULT_HEADER.title,
    description: header?.description ?? DEFAULT_HEADER.description,
  }

  const resolvedArts: readonly PixelArt[] = arts ?? PIXEL_ARTS

  return (
    <section id="pixel-world" className="prancha" aria-label="Artes pixel do Filipe">
      <header className="prancha__head">
        <div className="min-w-0">
          <p className="kicker">{resolvedHeader.pixelLabel}</p>
          <h3 className="prancha__title">{resolvedHeader.title}</h3>
          <p className="prancha__sub">{resolvedHeader.description}</p>
        </div>
        <p className="micro prancha__count">// 12 figuras · catálogo pessoal</p>
      </header>

      {/* FS-020 opção A — faixa horizontal: região rolável focável (WCAG 2.1.1)
          + drag de mouse (~15 linhas). As 12 figure/figcaption ficam idênticas. */}
      <div
        className="prancha__grid prancha__grid--rail"
        role="region"
        tabIndex={0}
        aria-label="Galeria horizontal com 12 figuras — role para navegar ou arraste com o mouse"
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return
          const el = e.currentTarget
          const x = e.clientX
          const left = el.scrollLeft
          el.classList.add('is-dragging')
          const move = (ev: PointerEvent) => {
            el.scrollLeft = left - (ev.clientX - x)
          }
          const up = () => {
            el.classList.remove('is-dragging')
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerup', up)
            window.removeEventListener('pointercancel', up)
          }
          window.addEventListener('pointermove', move)
          window.addEventListener('pointerup', up)
          window.addEventListener('pointercancel', up)
        }}
        onKeyDown={(e) => {
          // Teclado no trilho: o passo nativo das setas (40px) é devolvido pelo
          // scroll-snap mandatory ao mesmo snap point — o trilho não andava.
          // Salto exato de 1 pitch (largura do frame + gap), sempre sobre um
          // snap point, e SEM animação: com scroll-behavior smooth as teclas
          // repetidas/Home/End se sobrepunham e não acumulavam (medido).
          const el = e.currentTarget
          const frames = el.querySelectorAll('figure')
          const pitch =
            frames.length > 1 ? frames[1].offsetLeft - frames[0].offsetLeft : el.clientWidth
          const max = el.scrollWidth - el.clientWidth
          const jump = (delta: number) => {
            e.preventDefault()
            const base = Math.round(el.scrollLeft / pitch) * pitch
            el.scrollTo({ left: Math.min(max, Math.max(0, base + delta)), behavior: 'instant' })
          }
          if (e.key === 'ArrowRight') jump(pitch)
          else if (e.key === 'ArrowLeft') jump(-pitch)
          else if (e.key === 'Home') {
            e.preventDefault()
            el.scrollTo({ left: 0, behavior: 'instant' })
          } else if (e.key === 'End') {
            e.preventDefault()
            el.scrollTo({ left: max, behavior: 'instant' })
          }
        }}
      >
        {resolvedArts.map((art, index) => (
          <figure key={art.id} className="prancha__frame" data-image-reveal>
            <img
              src={art.src}
              alt={art.alt}
              width={314}
              height={418}
              loading={index < 4 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <figcaption className="fig">
              {`fig. ${String(index + 1).padStart(2, '0')} · ${FIG_LABELS[index] ?? art.id}`}
            </figcaption>
          </figure>
        ))}
      </div>

      <p className="micro prancha__hint">{'// arraste · 12 figuras'}</p>
    </section>
  )
}
