import { SITE_META } from '../lib/siteMeta.ts'
import { assetUrl } from '../lib/asset.ts'
import type {
  Benefit,
  FaqItem,
  Metric,
  PricingTier,
  ProcessStep,
  Service,
  TechItem,
} from '../types/index.ts'

export const BRAND = {
  name: 'Filipe',
  nameSuffix: 'Studio',
  fullName: 'FilipeStudio',
  tagline: 'Sites, landing pages e soluções digitais',
  email: 'fprodrigues2908@gmail.com',
  phoneDisplay: '(31) 99799-8171',
  whatsappNumber: '5531997998171',
  baseUrl: SITE_META.url,
} as const

export function whatsappLink(message: string): string {
  const text = encodeURIComponent(message)
  return `https://wa.me/${BRAND.whatsappNumber}?text=${text}`
}

export function mailtoLink(subject: string, body: string): string {
  return `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export const NAV_LINKS = [
  { href: '#servicos', label: 'Serviços' },
  { href: '#beneficios', label: 'Por quê' },
  { href: '#processo', label: 'Processo' },
  { href: '#portfolio', label: 'Portfólio' },
  { href: '#planos', label: 'Planos' },
  { href: '#faq', label: 'FAQ' },
] as const

export const PIXEL_ARTS = [
  { id: 'codando', src: assetUrl('/pixel/arts/filipe_pinheiro_01_codando.webp'), alt: 'Pixel art do Filipe Pinheiro codando no notebook — FilipeStudio' },
  { id: 'treinando', src: assetUrl('/pixel/arts/filipe_pinheiro_02_treinando.webp'), alt: 'Pixel art do Filipe treinando com halteres — rotina de atleta' },
  { id: 'negociando', src: assetUrl('/pixel/arts/filipe_pinheiro_03_negociando.webp'), alt: 'Pixel art do Filipe em conversa de negócios — processo de briefing' },
  { id: 'correndo', src: assetUrl('/pixel/arts/filipe_pinheiro_04_correndo.webp'), alt: 'Pixel art do Filipe correndo — disciplina e constância' },
  { id: 'pensando', src: assetUrl('/pixel/arts/filipe_pinheiro_05_pensando.webp'), alt: 'Pixel art do Filipe pensando em ideias de projeto' },
  { id: 'apontando', src: assetUrl('/pixel/arts/filipe_pinheiro_06_apontando.webp'), alt: 'Pixel art do Filipe apontando — apresentação de resultado' },
  { id: 'setup', src: assetUrl('/pixel/arts/filipe_pinheiro_07_setup_codigo.webp'), alt: 'Pixel art do setup de código do Filipe — desenvolvimento web' },
  { id: 'viagem', src: assetUrl('/pixel/arts/filipe_pinheiro_08_viagem.webp'), alt: 'Pixel art do Filipe em viagem — lifestyle e rotina' },
  { id: 'planejando', src: assetUrl('/pixel/arts/filipe_pinheiro_09_planejando.webp'), alt: 'Pixel art do Filipe planejando estratégia digital' },
  { id: 'comemorando', src: assetUrl('/pixel/arts/filipe_pinheiro_10_comemorando.webp'), alt: 'Pixel art do Filipe comemorando entrega de projeto' },
  { id: 'lifestyle', src: assetUrl('/pixel/arts/filipe_pinheiro_11_lifestyle.webp'), alt: 'Pixel art do Filipe em momento lifestyle' },
  { id: 'headphone', src: assetUrl('/pixel/arts/filipe_pinheiro_12_headphone.webp'), alt: 'Pixel art do Filipe com headphone — foco no trabalho' },
] as const

export const SERVICES: Service[] = [
  {
    id: 'institucionais',
    slug: 'sites-institucionais',
    title: 'Sites Institucionais',
    description:
      'Para empresas que precisam apresentar serviços, equipe e formas de contato em um só lugar.',
    icon: 'code',
    bullets: [
      'Visual alinhado à sua marca',
      'Navegação no celular e no computador',
      'Formulários e integrações',
    ],
  },
  {
    id: 'landing-pages',
    slug: 'landing-pages',
    title: 'Páginas de campanha',
    description:
      'Para quem anuncia uma oferta e precisa levar o visitante do primeiro clique ao pedido de orçamento.',
    icon: 'target',
    bullets: [
      'Apresentação da oferta e dos benefícios',
      'Integração com anúncios e gestão de contatos',
      'Botões de contato em pontos estratégicos',
    ],
  },
  {
    id: 'one-page',
    slug: 'one-page',
    title: 'Página única e portfólio',
    description:
      'Para profissionais que querem reunir trabalhos, apresentação e contato em um único link.',
    icon: 'browser',
    bullets: [
      'Apresentação dos seus serviços',
      'Seleção de trabalhos',
      'Link para compartilhar nas redes sociais',
    ],
  },
  {
    id: 'redesign',
    slug: 'redesign',
    title: 'Redesign & Otimização',
    description:
      'Para empresas cujo site ficou difícil de usar, demora para abrir ou já não representa a marca.',
    icon: 'growth',
    bullets: ['Análise de navegação e velocidade', 'Visual modernizado', 'Planejamento da migração'],
  },
  {
    id: 'seo',
    slug: 'seo-tecnico',
    title: 'Otimização para buscas',
    description:
      'Para quem tem um site e quer entender o que dificulta a leitura das páginas pelo Google.',
    icon: 'chart',
    bullets: ['Auditoria técnica completa', 'Informações para os buscadores', 'Relatórios de páginas encontradas pelo Google'],
  },
  {
    id: 'manutencao',
    slug: 'manutencao',
    title: 'Manutenção & Suporte',
    description:
      'Para quem precisa manter o site atualizado e ter a quem recorrer quando algo falha.',
    icon: 'battery',
    bullets: ['Atualizações e correções', 'Monitoramento e backups', 'Ajustes sob demanda'],
  },
]

export const BENEFITS: Benefit[] = [
  {
    id: 'performance',
    title: 'Carregamento rápido',
    description:
      'Otimizo imagens e scripts para que seu cliente consiga ler a oferta mesmo em uma conexão móvel.',
    icon: 'growth',
  },
  {
    id: 'responsivo',
    title: 'Em diferentes telas',
    description:
      'Testo a navegação, os botões e o formulário em telas de diferentes tamanhos.',
    icon: 'cursor',
  },
  {
    id: 'seo',
    title: 'Busca no Google',
    description:
      'Organizo títulos e descrições para que os buscadores entendam o conteúdo de cada página.',
    icon: 'wifi',
  },
  {
    id: 'design',
    title: 'Design exclusivo',
    description:
      'As cores, a tipografia e as imagens seguem a identidade da sua empresa.',
    icon: 'idea',
  },
  {
    id: 'prazos',
    title: 'Prazos definidos',
    description:
      'Você recebe um cronograma e acompanha o que está pronto e o que precisa da sua aprovação.',
    icon: 'trophy',
  },
  {
    id: 'suporte',
    title: 'Apoio após a entrega',
    description:
      'Depois da publicação, acompanho os ajustes conforme o suporte previsto na proposta.',
    icon: 'coffee',
  },
]

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'briefing',
    step: '01',
    title: 'Conversa inicial',
    description:
      'Você me conta o que vende, quem atende e qual ação espera que o visitante faça. Com isso, preparo o escopo, o prazo e o orçamento.',
  },
  {
    id: 'design',
    step: '02',
    title: 'Design',
    description:
      'Organizo os conteúdos e apresento o visual das páginas. Você revisa a proposta antes da programação.',
  },
  {
    id: 'dev',
    step: '03',
    title: 'Programação',
    description:
      'Desenvolvo as páginas e testo os links, formulários e integrações no celular e no computador.',
  },
  {
    id: 'entrega',
    step: '04',
    title: 'Entrega & Suporte',
    description:
      'Coloco o site no ar, mostro como usá-lo e acompanho os ajustes previstos no plano.',
  },
]

/** Métricas reais do trabalho — sem depoimentos inventados. */
export const METRICS: Metric[] = [
  {
    id: 'lighthouse',
    value: '95+',
    label: 'Lighthouse',
    detail: 'Performance e acessibilidade no verde (desktop e mobile).',
  },
  {
    id: 'exclusivo',
    value: '100%',
    label: 'Design exclusivo',
    detail: 'Zero template genérico — cada projeto com identidade própria.',
  },
  {
    id: 'mobile',
    value: 'Mobile-first',
    label: 'Responsivo',
    detail: 'Do celular ao ultrawide, testado em vários aparelhos.',
  },
  {
    id: 'suporte',
    value: '30–90d',
    label: 'Suporte incluído',
    detail: 'Acompanhamento pós-lançamento conforme o plano.',
  },
]

export const PRICING: PricingTier[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    description: 'Para apresentar a empresa e receber pedidos de orçamento em um site de até cinco páginas.',
    priceLabel: 'R$ 2.490',
    priceNote: 'a partir de',
    featured: false,
    features: [
      'Até 5 páginas',
      'Design responsivo',
      'Formulário de contato',
      'SEO básico',
      'Entrega em até 15 dias',
    ],
    ctaLabel: 'Consultar plano Essencial',
  },
  {
    id: 'profissional',
    name: 'Profissional',
    description: 'Para empresas com vários serviços que precisam de páginas próprias e atendimento por WhatsApp.',
    priceLabel: 'Sob consulta',
    priceNote: 'orçamento',
    featured: true,
    features: [
      'Até 12 páginas',
      'Design exclusivo',
      'SEO técnico completo',
      'Formulários e WhatsApp',
      'Suporte por 60 dias',
    ],
    ctaLabel: 'Pedir proposta personalizada',
  },
]

export const FAQS: FaqItem[] = [
  {
    id: 'tempo',
    question: 'Quanto tempo leva pra fazer um site?',
    answer:
      'Depende do tamanho. Landing page sai em 7 a 10 dias úteis. Site institucional leva de 2 a 4 semanas. Projeto customizado, de 4 a 8 semanas. Depois do briefing você recebe um cronograma fechado.',
  },
  {
    id: 'pagamento',
    question: 'Como funciona o pagamento?',
    answer:
      'Em etapas, sem susto: normalmente 40% na aprovação, 30% na entrega do design e 30% na publicação. Aceito Pix, transferência e cartão. Projeto maior? A gente combina um plano que cabe no seu bolso.',
  },
  {
    id: 'responsivo',
    question: 'O site vai ficar bom no celular?',
    answer:
      'Com certeza. Todo projeto é mobile-first e testado em vários aparelhos. Experiência no celular é prioridade — é de lá que vem a maior parte do tráfego.',
  },
  {
    id: 'conteudo',
    question: 'Você faz os textos?',
    answer:
      'Ajudando com copy orientada a conversão, sim. Se preferir, também trampo com redator especializado. O ideal é você trazer o material da marca (textos, fotos, logo) e eu traduzo isso em uma experiência que vende.',
  },
  {
    id: 'suporte',
    question: 'Tem suporte depois da entrega?',
    answer:
      'Tem. Todos os planos incluem suporte pós-lançamento (de 30 a 90 dias, conforme o plano) pra correções e ajustes. E tem plano mensal de manutenção se você quiser ficar tranquilo.',
  },
  {
    id: 'atendimento',
    question: 'Você atende fora de BH?',
    answer:
      'Sim! Trampo 100% remoto com clientes de qualquer lugar do Brasil (e do exterior). Comunicação por WhatsApp, e-mail e videochamada — clara e organizada.',
  },
]

export const TECH_STACK: TechItem[] = [
  { id: 'tailwind', name: 'Tailwind CSS' },
  { id: 'css', name: 'CSS' },
  { id: 'html', name: 'HTML' },
  { id: 'js', name: 'JavaScript' },
  { id: 'react', name: 'React' },
  { id: 'ts', name: 'TypeScript' },
  { id: 'uxui', name: 'UX / UI' },
  { id: 'figma', name: 'Figma' },
]

export const SOCIAL_LINKS = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/filipe-pinheiro-rodrigues-a7281134a/' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/lipe___dev/' },
  { id: 'github', label: 'GitHub', href: 'https://github.com/FilipePRodrigues' },
] as const
