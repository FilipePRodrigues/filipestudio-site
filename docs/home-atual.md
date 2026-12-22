# Home atual do FilipeStudio

A base visual aprovada é a revisão 8352857. O ponto de entrada é src/main.tsx. A composição da Home e a navegação por hash ficam em src/App.tsx.

## Componentes

- BrandIntro apresenta a marca no acesso direto, com opção de pular. Hero usa Sculpture. O rastro de pixels é controlado por useMouseParallax.
- Services e Benefits usam PixelIcon. Benefits inclui a cena de vendas. StudioStory combina o texto com LivingScene nas duas ilustrações. As cenas usam WebP de 720 ou 1260 px com JPG de reserva. Preserve a proporção 3:2 e as coordenadas de animação de 1260 × 840.
- Process usa quatro cartões. Portfolio usa src/data/projects.ts. ProjectPage exibe cada estudo em projetos/<slug>/ com HTML gerado por scripts/project-pages.ts. Testimonials fica oculto sem depoimentos aprovados. Pricing mantém as ofertas de src/data/content.ts.
- A cena da Pampulha precede PixelGallery. FAQ e Contact encerram a Home. O formulário registra contatos quando a API está configurada. Sem API mantém WhatsApp e e-mail. Consulte [Captação](leads.md).
- BlogIndex e BlogPostView são carregados sob demanda. O blog usa blog/ e blog/<slug>/. Os links antigos com #/blog continuam acessíveis. Consulte [SEO e conteúdo](seo.md).

## Verificação manual

1. Abra a raiz sem fragmento, confira a transição da intro e a escultura, depois recarregue com #beneficios para testar a entrada direta.
2. Alterne o tema nas duas cenas. Verifique o vapor, os pássaros e o alinhamento das camadas. Repita com movimento reduzido.
3. Confira o menu móvel, os links do portfólio, a galeria, o acordeão e o foco do primeiro campo inválido. Não envie dados reais.
4. Confirme o retorno do blog à Home. Verifique que os estilos externos carregam tanto no servidor local quanto no build.

A suíte [Playwright](../tests/home-contract.e2e.spec.ts) cobre a Home atual e o blog. Consulte o [README](../README.md) para execução, capturas e comparação visual. O formulário usa dados fictícios e intercepta a abertura do WhatsApp.
