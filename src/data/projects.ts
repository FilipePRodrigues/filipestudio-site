import { SITE_META } from '../lib/siteMeta.ts'
export interface Project {
  slug: string
  title: string
  category: string
  year: number
  description: string
  technologies: string[]
  href: string
  gallery: { file: string; alt: string; width: number; height: number }[]
  context: string
  challenge: string
  goal: string
  strategy: string
  process: string
  solution: string
  results?: string
}

// Somente projetos liberados. A lista também define as páginas geradas no build.
// Hora Certa fica em drafts/ até o lançamento.
export const projects: Project[] = [
  {
    slug: 'preco-absurdo',
    title: 'Preço Absurdo',
    category: 'Plataforma de ofertas',
    year: 2026,
    description: 'Uma busca para comparar ofertas de várias lojas, consultar cupons e acompanhar o preço de um produto.',
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    href: 'https://www.precoabsurdo.com.br',
    gallery: [{ file: 'portfolio-precoabsurdo.jpg', width: 1280, height: 720, alt: 'Vitrine de ofertas do Preço Absurdo' }],
    context: 'Sou um dos parceiros do Preço Absurdo. A plataforma reúne produtos e cupons de lojas que participam de redes de afiliados.',
    challenge: 'Cada loja organiza o catálogo de um jeito. Um tênis pode aparecer em moda, esportes ou calçados, o que dificulta comparar opções.',
    goal: 'Permitir que o visitante encontre produtos de várias lojas usando os mesmos filtros e avalie quando vale a pena comprar.',
    strategy: 'Separamos as ofertas em destaque dos produtos monitorados. Assim, quem quer acompanhar um preço pode consultar o histórico sem depender de uma promoção ativa.',
    process: 'Mapeamos as categorias de cada loja, agrupamos variações do mesmo produto e definimos critérios de seleção para cada parceiro.',
    solution: 'A plataforma importa catálogos, registra mudanças de preço e permite filtrar por loja e categoria. Ao escolher uma oferta, o visitante segue para a loja parceira.',
  },
  {
    slug: 'filipe-studio',
    title: 'Filipe Studio',
    category: 'Site institucional',
    year: 2026,
    description: 'Meu próprio site reúne trabalhos, serviços e planos para que você possa avaliar uma proposta antes de pedir um orçamento.',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS'],
    href: SITE_META.url,
    gallery: [{ file: 'portfolio-filipestudio.webp', width: 1280, height: 800, alt: 'Versão anterior da página inicial do Filipe Studio' }],
    context: 'Como desenvolvedor e vendedor em Belo Horizonte, queria mostrar meu trabalho e responder às perguntas que recebo antes de um orçamento.',
    challenge: 'As ilustrações e a abertura animada fazem parte da identidade do estúdio. No celular, a abertura atrasava a leitura do título principal.',
    goal: 'Manter a personalidade do site e facilitar o caminho entre conhecer um serviço e conversar sobre o projeto.',
    strategy: 'Organizei a página pelas decisões de quem contrata. O visitante pode conhecer os serviços, conferir projetos, comparar planos e escolher como entrar em contato.',
    process: 'Testei a navegação em dez larguras e nos dois temas. Antecipei o carregamento da fonte do título e encurtei a abertura no celular.',
    solution: 'As cenas de Belo Horizonte usam imagens adaptadas à tela. A escultura pausa fora da área visível e o site respeita a preferência por menos movimento.',
    results: 'Na auditoria local de dezembro de 2026, a nota de desempenho móvel da Home no Lighthouse passou de 77 para 100. O tempo de renderização do maior elemento caiu de 4,7 s para 0,8 s no teste de laboratório.',
  },
]
