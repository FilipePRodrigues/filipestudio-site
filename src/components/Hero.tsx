import { Sculpture } from './Sculpture.tsx'

export function Hero() {
  return (
    <section id="topo" aria-labelledby="hero-title">
      <div className="studio-hero mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="studio-copy">
          <div className="availability">Disponível para novos projetos</div>
          <h1 id="hero-title">Sites que<br />transformam<br /><em>cliques em<br />clientes.</em></h1>
          <p>Sou Filipe, designer e desenvolvedor em BH. Crio sites que apresentam sua oferta e facilitam o pedido de orçamento.</p>
          <div className="studio-actions">
            <a data-cta-source="hero" href="#contato" className="btn-primary">Vamos conversar <span aria-hidden="true">↗</span></a>
            <a data-cta-source="hero" href="#portfolio" className="btn-secondary">Ver portfólio <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <Sculpture />
      </div>
    </section>
  )
}
