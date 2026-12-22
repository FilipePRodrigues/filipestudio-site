import { LivingScene } from './LivingScene.tsx'
import { servicePages } from '../data/servicePages.ts'
import { projects } from '../data/projects.ts'
import { assetUrl } from '../lib/asset.ts'
import { ThemeToggle } from './ThemeToggle.tsx'
import { useTheme } from '../hooks/useTheme.ts'
import { useMouseParallax } from '../hooks/useMouseParallax.ts'

export default function Directory({path}: {path:string}) {
  const {theme,toggleTheme} = useTheme()
  useMouseParallax(path)
  const service = servicePages.find(s => path === 'servicos/' + s.slug)
  const lake = service?.id === 'seo' || service?.id === 'institucionais'
  const catalog = path === 'servicos'
  const collection = catalog ? servicePages : projects
  return <>
    <header><nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4" aria-label="Navegação">
      <a href={assetUrl(service ? 'servicos/' : '')}>← {service ? 'Todos os serviços' : 'Filipe Studio'}</a>
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
    </nav></header>
    <main className="case-page" id="conteudo">
      <p className="project-meta">Filipe Studio · Belo Horizonte, MG</p>
      {service ? <>
        <div className="service-intro">
          <div>
            <h1>{service.title}</h1>
            <p className="max-w-2xl text-xl">{service.intro}</p>
            <a className="btn-primary my-8" data-cta-source="service_intro" href={assetUrl('#contato')}>Pedir orçamento →</a>
          </div>
          <LivingScene scene={lake ? 'triatlo' : 'vendas'} alt={lake
              ? 'Lagoa da Pampulha e Igreja de São Francisco de Assis em Belo Horizonte'
              : 'Código no notebook à vista das montanhas de Belo Horizonte'} />
        </div>
        <section><h2>Onde o cliente encontra dificuldade</h2><p>{service.problem}</p></section>
        <section><h2>Como resolvo</h2><p>{service.solution}</p>
          <ul className="project-tools">{service.bullets.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section><h2>Etapas da entrega</h2><p>{service.process}</p></section>
        <section><h2>Na prática</h2><p>{service.example}</p>
          <a className="underline" href={assetUrl('projetos/filipe-studio/')}>Estudo de caso do Filipe Studio →</a>
        </section>
        <section><h2>{service.question}</h2><p>{service.answer}</p></section>
      </> : catalog || path === 'projetos' ? <>
        <h1>{catalog ? 'Serviços de desenvolvimento web' : 'Projetos do Filipe Studio'}</h1>
        {collection.map(item => <section key={item.slug} data-interest={item.slug}>
          <h2><a href={assetUrl(path + '/' + item.slug + '/')}>{item.title} →</a></h2>
          <p>{item.description}</p>
        </section>)}
      </> : <>
        <h1>Página não encontrada</h1>
        <p>O endereço pode ter mudado. Encontre o que procura nos <a className="underline" href={assetUrl('servicos/')}>serviços</a> ou no <a className="underline" href={assetUrl('blog/')}>blog</a>.</p>
      </>}
      <a href={assetUrl('#contato')} data-cta-source="directory_end" className="btn-primary mt-8">Conversar sobre meu projeto →</a>
    </main>
    <canvas className="pixel-trail" aria-hidden="true" />
  </>
}
