import { assetUrl } from '../lib/asset.ts'
import { LivingScene } from './LivingScene.tsx'
import { ArrowRight } from './icons.tsx'

const stories = {
  vendas: {
    label: 'Vendas e desenvolvimento',
    title: 'Antes do código,',
    emphasis: 'uma boa conversa.',
    body: 'Também sou vendedor. Antes de desenhar seu site, quero saber o que seus clientes perguntam e o que os faz hesitar. É daí que vêm os textos, as demonstrações e até o lugar do botão de contato.',
    link: '#contato',
    action: 'Conversar sobre meu projeto',
    alt: 'Notebook com código na tela, xícara e caderno em uma mesa com vista para Belo Horizonte.',
  },
  triatlo: {
    label: 'Belo Horizonte, MG',
    title: 'Entre um treino',
    emphasis: 'e outro.',
    body: 'Moro em BH e sou triatleta amador. Na piscina, na bike e na corrida, aprendi a prestar atenção nos pequenos ajustes. No estúdio, faço o mesmo quando testo seu site no celular e percorro o caminho que seu cliente vai fazer.',
    link: assetUrl('blog/constancia/'),
    action: 'Ler sobre treino e constância',
    alt: 'Igreja de São Francisco de Assis à margem da Lagoa da Pampulha, em Belo Horizonte.',
  },
}

export function StudioStory({ scene }: { scene: keyof typeof stories }) {
  const story = stories[scene]
  return (
    <section id={scene === 'vendas' ? 'beneficios' : 'sobre'} className="studio-story" aria-labelledby={scene + '-title'}>
      <div className="story-layout reveal">
        <div className="story-copy">
          <span className="pixel-label">{story.label}</span>
          <h2 id={scene + '-title'}>{story.title} <em>{story.emphasis}</em></h2>
          <p>{story.body}</p>
          <a data-cta-source="story" href={story.link}>{story.action} <ArrowRight /></a>
        </div>
        <LivingScene scene={scene} alt={story.alt} />
      </div>
    </section>
  )
}
