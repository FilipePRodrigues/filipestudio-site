import { projects } from '../data/projects.ts'
import { assetUrl } from '../lib/asset.ts'

export function Portfolio() {
  return (
    <section id="portfolio" className="py-20 sm:py-28" aria-labelledby="portfolio-title">
      <div className="mx-auto max-w-6xl px-5">
        <div className="reveal text-center">
          <span className="pixel-label">Projetos selecionados</span>
          <h2 id="portfolio-title" className="luxury-title mt-3 text-4xl font-bold sm:text-5xl">Portfólio</h2>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Veja o desafio de cada projeto e as escolhas que fiz para resolvê-lo.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {projects.map(project => {
            const cover = project.gallery[0]
            const path = assetUrl('projetos/' + project.slug + '/')
            return (
              <article data-interest={project.slug} className="portfolio-card reveal" key={project.slug}>
                <a href={path} className="project-cover" aria-label={'Conhecer ' + project.title}>
                  <img src={assetUrl(cover.file)} width={cover.width} height={cover.height} alt={cover.alt} loading="lazy" decoding="async" />
                </a>
                <div className="project-copy">
                  <p className="project-meta">{project.category} · {project.year}</p>
                  <h3 className="mt-2 text-3xl font-bold tracking-tight">{project.title}</h3>
                  <p className="mt-3">{project.description}</p>
                  <ul className="project-tools" aria-label="Tecnologias">
                    {project.technologies.map(name => <li key={name}>{name}</li>)}
                  </ul>
                  <div className="project-links">
                    <a href={path}>Estudo de caso <span aria-hidden="true">→</span></a>
                    <a href={project.href} target="_blank" rel="noopener noreferrer">Visitar site ↗</a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
