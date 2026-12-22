import { SERVICES } from './content.ts'

const details = [
  {
    id: 'institucionais', title: 'Criação de sites institucionais em Belo Horizonte',
    intro: 'Apresente sua empresa a quem acabou de receber uma indicação e quer entender se você atende à necessidade dele.',
    problem: 'Uma oficina pode oferecer revisão, diagnóstico e manutenção preventiva. Se o visitante só encontra uma lista de serviços sem explicação, precisa ligar até para saber por onde começar.',
    solution: 'Organizo as páginas pelas dúvidas que aparecem na venda. Cada serviço mostra o que está incluído, quem atende e como pedir uma proposta.',
    process: 'Mapeamos os serviços e a área de atendimento. Você aprova a navegação e o visual antes da implementação. Na entrega, testamos os contatos em tela pequena.',
    question: 'Preciso ter todos os textos prontos?', answer: 'Podemos começar com uma lista dos serviços e as dúvidas mais comuns. Na proposta, definimos quem escreve e quem revisa cada página.',
    example: 'Veja como o próprio estúdio apresenta serviços e planos em um único endereço.',
  },
  {
    id: 'landing-pages', title: 'Landing pages para campanhas em BH',
    intro: 'Leve quem clicou no anúncio direto à oferta e deixe claro o que acontece depois do pedido de contato.',
    problem: 'Se o anúncio oferece uma avaliação e a página abre com o histórico da empresa, a pessoa precisa procurar a oferta que motivou o clique.',
    solution: 'Alinho o título ao anúncio, explico as condições da oferta e reduzo o formulário aos dados que a equipe precisa para responder.',
    process: 'Revisamos a campanha, escolhemos a ação principal e desenhamos a sequência da página. Antes de divulgar, verificamos o envio e a medição da conversão.',
    question: 'Posso usar a mesma página para anúncios diferentes?', answer: 'Sim, quando a oferta é a mesma. Se mudam o público, a condição ou o pedido final, vale avaliar versões separadas.',
    example: 'Veja a lógica de orçamento e de confirmação do formulário do estúdio.',
  },
  {
    id: 'one-page', title: 'Site de página única e portfólio',
    intro: 'Reúna apresentação, trabalhos selecionados e contato em um link para compartilhar depois de uma conversa.',
    problem: 'Quem recebe vários links pelo WhatsApp pode perder justamente o trabalho mais parecido com o projeto que tem em mente.',
    solution: 'Seleciono com você os exemplos mais relevantes e organizo cada um por desafio, decisão e entrega. A navegação leva direto ao que interessa.',
    process: 'Escolhemos o material autorizado, montamos a ordem de leitura e revisamos o corte das imagens no celular antes de publicar.',
    question: 'Dá para incluir estudos de caso depois?', answer: 'Sim. A página pode começar com uma seleção curta e receber links para estudos detalhados à medida que você tiver material aprovado.',
    example: 'Explore a seleção de projetos da Home e os links para estudos completos.',
  },
  {
    id: 'redesign', title: 'Redesign e otimização de sites',
    intro: 'Atualize a experiência de quem visita o seu site preservando o que os clientes já reconhecem na marca.',
    problem: 'Quando o botão de orçamento fica difícil de encontrar no celular, mudar apenas as cores deixa o problema no mesmo lugar.',
    solution: 'Reviso os caminhos até o contato, reorganizo as informações e ajusto imagens e componentes que atrasam ou atrapalham a leitura.',
    process: 'Registramos o estado inicial, priorizamos os pontos de atrito e comparamos as mesmas telas e ações depois da mudança.',
    question: 'É preciso refazer o site inteiro?', answer: 'Depende da estrutura atual. Uma revisão inicial permite separar os ajustes pontuais das partes que precisam de reconstrução.',
    example: 'Conheça as decisões de navegação e desempenho do redesenho do Filipe Studio.',
  },
  {
    id: 'seo', title: 'SEO técnico para empresas de Belo Horizonte',
    intro: 'Facilite a descoberta das páginas que explicam seus serviços e onde você atende.',
    problem: 'Duas páginas com o mesmo título ou um serviço acessível apenas depois de um clique podem dificultar a descoberta do conteúdo certo.',
    solution: 'Verifico os endereços, os títulos, os links internos e o conteúdo entregue ao navegador. Para negócios locais, organizo as informações reais de atendimento.',
    process: 'Faço o diagnóstico, classifico correções por impacto e verifico como o HTML e o mapa do site ficaram após os ajustes.',
    question: 'O trabalho garante a primeira posição no Google?', answer: 'Não. A entrega melhora as condições técnicas de indexação. A posição depende também da concorrência, do conteúdo e da intenção da busca.',
    example: 'Veja como o estúdio organizou os serviços e projetos em páginas próprias.',
  },
  {
    id: 'manutencao', title: 'Manutenção e suporte para sites',
    intro: 'Mantenha ofertas, formulários e páginas de serviço atualizados conforme a operação da empresa muda.',
    problem: 'Um telefone antigo ou um formulário que deixou de funcionar pode interromper o atendimento sem dar nenhum sinal para a equipe.',
    solution: 'Organizo uma lista de correções e verificações dos fluxos mais importantes, com prioridade para falhas que impedem o cliente de entrar em contato.',
    process: 'Levantamos a tecnologia e os acessos necessários, combinamos o escopo e validamos cada ajuste antes de disponibilizá-lo ao público.',
    question: 'Você atende sites feitos por outra pessoa?', answer: 'Primeiro verifico a plataforma, o código disponível e as condições de acesso. Com isso consigo dizer quais ajustes posso assumir.',
    example: 'Veja um exemplo de site com formulário, navegação e blog que precisam funcionar juntos.',
  },
]

export const servicePages = details.map(detail => ({
  ...SERVICES.find(service => service.id === detail.id)!,
  ...detail,
}))
