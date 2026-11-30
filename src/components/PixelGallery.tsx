import { useEffect, useRef } from 'react'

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

  const railRef = useRef<HTMLDivElement>(null)

  /**
   * FS-021 — indicador de progresso `NN / 12` + barra.
   *
   * Um único listener de `scroll` no trilho (passive + throttle de rAF) serve os
   * TRÊS modos (nativo, scrub e reduced-motion): no scrub é o próprio GSAP quem
   * escreve `scrollLeft`, então o mesmo caminho vale. Leitura uma vez no mount
   * (o browser pode restaurar rolagem antes do React montar).
   *
   * Contrato de dados lido aqui (escrito por `motion.ts`):
   *   - `data-pin-start` / `data-pin-end` — início/fim do pin, em scrollY;
   *   - `data-pin-active` — '1' enquanto o pin está ativo;
   *   - classe `is-scrub` em `section#pixel-world` — modo pin ativo.
   */
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const host = rail.closest<HTMLElement>('#pixel-world') ?? rail
    const num = host.querySelector<HTMLElement>('[data-progress-num]')
    const fill = host.querySelector<HTMLElement>('[data-progress-fill]')
    if (!num || !fill) return

    let raf = 0
    const update = () => {
      raf = 0
      const distance = Math.max(0, rail.scrollWidth - rail.clientWidth)
      const p = distance > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / distance)) : 0
      // NN = clamp(1 + round(p × 11), 1, 12) — monótono 01 → 12 nos dois extremos
      const nn = Math.min(12, Math.max(1, 1 + Math.round(p * 11)))
      num.textContent = String(nn).padStart(2, '0')
      fill.style.transform = `scaleX(${p})`
    }
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(update)
    }
    rail.addEventListener('scroll', schedule, { passive: true })
    update()
    return () => {
      rail.removeEventListener('scroll', schedule)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [resolvedArts])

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
          + drag de mouse (~15 linhas). As 12 figure/figcaption ficam idênticas.
          FS-021 — no modo scrub (pin desktop) o scroll da página é o ÚNICO
          driver: `is-scrub` desliga o drag e redireciona o teclado para a página. */}
      <div
        ref={railRef}
        className="prancha__grid prancha__grid--rail"
        role="region"
        tabIndex={0}
        aria-label="Galeria horizontal com 12 figuras — role para navegar ou arraste com o mouse"
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return
          const el = e.currentTarget
          // FS-021 (ajuste sobre a spec): NENHUM handler de drag durante o pin.
          // O movimento é puramente automático pela rolagem — o scroll é o único
          // driver. Fora do pin (mobile/reduced-motion) o drag do FS-020 permanece.
          // `is-scrub` mora na SECTION (motion.ts), não no trilho.
          const host = el.closest<HTMLElement>('#pixel-world') ?? el
          if (host.classList.contains('is-scrub')) return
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
          // `is-scrub` mora na SECTION (motion.ts) — contrato lido aqui.
          const host = el.closest<HTMLElement>('#pixel-world') ?? el

          // ── FS-021 · modo scrub (pin desktop): as teclas rolam a PÁGINA, que
          // driveia o trilho (scrollLeft é só SAÍDA). Como end == distância total
          // do trilho, 1 px de rolagem = 1 px de trilho → 1 tecla = 1 pitch exato.
          if (host.classList.contains('is-scrub')) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault()
              window.scrollBy({ top: e.key === 'ArrowRight' ? pitch : -pitch, behavior: 'instant' })
            } else if (e.key === 'Home') {
              e.preventDefault()
              const y = Number(host.dataset.pinStart ?? el.dataset.pinStart)
              if (Number.isFinite(y)) window.scrollTo({ top: y, behavior: 'instant' })
            } else if (e.key === 'End') {
              e.preventDefault()
              const y = Number(host.dataset.pinEnd ?? el.dataset.pinEnd)
              if (Number.isFinite(y)) window.scrollTo({ top: y, behavior: 'instant' })
            }
            return
          }

          // ── modo nativo (mobile / reduced-motion / <1024): idêntico ao FS-020.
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

      {/* FS-021 — rodapé da prancha: hint por modo + indicador de progresso.
          O indicador é `aria-hidden`: feedback denso (~60×/s durante o scrub);
          a acessibilidade do bloco segue no trilho (role/tabindex/aria-label). */}
      <div className="prancha__foot">
        <p className="micro prancha__hint">
          <span className="prancha__hint__native">{'// arraste · 12 figuras'}</span>
          <span className="prancha__hint__scrub">{'// role · 12 figuras'}</span>
        </p>
        <div className="prancha__progress" aria-hidden="true">
          <span className="prancha__progress__num" data-progress-num>
            01
          </span>
          <span className="prancha__progress__total">/ 12</span>
          <span className="prancha__progress__track">
            <span className="prancha__progress__fill" data-progress-fill />
          </span>
        </div>
      </div>
    </section>
  )
}
