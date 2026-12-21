import { TECH_STACK } from '../data/content.ts'

export function TechStrip() {
  return (
    <section className="studio-stack mx-auto max-w-7xl px-5 sm:px-6 lg:px-8" aria-label="Tecnologias e ferramentas">
      <div>{TECH_STACK.map(tech => <span key={tech.id}>{tech.name}</span>)}</div>
    </section>
  )
}
