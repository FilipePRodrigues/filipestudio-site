import { useEffect } from 'react'
import { projects } from '../data/projects.ts'
import { assetUrl } from '../lib/asset.ts'
import { useTheme } from '../hooks/useTheme.ts'
import { useMouseParallax } from '../hooks/useMouseParallax.ts'
import { ThemeToggle } from './ThemeToggle.tsx'

export default function ProjectPage({ slug }: { slug: string }) {
  const { theme, toggleTheme } = useTheme()
  useMouseParallax(slug)
  const index = projects.findIndex(project => project.slug === slug)
  const project = projects[index]
  useEffect(() => {
    document.title = project ? project.title + ' — Estudo de caso | Filipe Studio' : 'Projeto não encontrado'
  }, [project])
  const back = assetUrl('#portfolio')
  if (!project) return <main className="case-page"><h1>Projeto não encontrado</h1><a href={back}>Voltar ao portfólio</a></main>
  const next = projects[(index + 1) % projects.length]
  const steps = [
    ['Contexto', project.context], ['Desafio', project.challenge],
    ['Objetivo', project.goal], ['Estratégia', project.strategy],
    ['Desenvolvimento', project.process], ['Solução', project.solution],
  ]
  return (
    <>
      <header>
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4" aria-label="Projeto">
          <a href={back}>← Voltar ao portfólio</a>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </nav>
      </header>
      <main className="case-page">
        <p className="project-meta">{project.category} · {project.year}</p>
        <h1>{project.title}</h1>
        <p className="max-w-2xl text-xl">{project.description}</p>
        <ul className="project-tools" aria-label="Tecnologias">
          {project.technologies.map(name => <li key={name}>{name}</li>)}
        </ul>
        <a className="mt-6 inline-block underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={project.href}>Visitar o site ↗</a>
        {project.gallery.map((image, i) => (
          <figure className="my-10" key={image.file}>
            <img src={assetUrl(image.file)} alt={image.alt} width={image.width} height={image.height}
              loading={i === 0 ? 'eager' : 'lazy'} className="w-full rounded-2xl" />
            <figcaption className="mt-3 text-sm">{image.alt}</figcaption>
          </figure>
        ))}
        <div className="grid gap-x-12 sm:grid-cols-2">
          {steps.map(([name, text]) => <section key={name}><h2>{name}</h2><p>{text}</p></section>)}
        </div>
        {project.results && <section><h2>Resultados</h2><p>{project.results}</p></section>}
        <section className="flex flex-wrap items-center justify-between gap-6">
          <a className="btn-primary" data-cta-source="case_study" href={assetUrl('#contato')}>Conversar sobre meu projeto</a>
          {next !== project && <a data-interest-target={next.slug} href={assetUrl('projetos/' + next.slug + '/')}>Próximo projeto · {next.title} →</a>}
        </section>
      </main>
      <canvas className="pixel-trail" aria-hidden="true" />
    </>
  )
}
