import { assetUrl } from '../lib/asset.ts'
import { SERVICES } from '../data/content.ts'
import { FeatureHeading } from './FeatureHeading.tsx'

export function Services() {
  return (
    <section id="servicos" className="relative py-20 sm:py-28" aria-labelledby="servicos-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <span className="pixel-label">Serviços</span>
          <h2
            id="servicos-title"
            className="section-title luxury-title mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white"
          >
            O que eu faço por você
          </h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Você quer divulgar uma oferta, apresentar sua empresa ou melhorar o site que já tem?
          </p>
          <a href={assetUrl('servicos/')} className="mt-4 inline-block font-semibold underline underline-offset-4">Comparar serviços →</a>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 reveal-stagger">
          {SERVICES.map((service) => (
            <div key={service.id} className="tilt-panel reveal">
              <article data-interest={service.slug} className="service-card h-full">
                <a href={assetUrl('servicos/' + service.slug + '/')} className="block hover:underline">
                  <FeatureHeading kind="service" icon={service.icon} title={service.title} />
                </a>
                <p className="mt-3 text-slate-600 dark:text-slate-300">{service.description}</p>
                <ul className="mt-4 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                  {service.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span className="mt-0.5 font-pixel text-[10px] text-roxo" aria-hidden="true">
                        ►
                      </span>
                      {bullet}
                    </li>
                  ))}
                </ul>
                <a data-cta-source="services" href="#contato" className="mt-5 inline-flex py-2 font-semibold text-[var(--accent)] hover:underline">
                  Pedir orçamento<span className="sr-only"> para {service.title}</span> →
                </a>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
