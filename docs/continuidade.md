# Continuidade do Filipe Studio

Atualizado em 21/12/2026. Branch local `refactor/technical-stability`, baseada em `8352857`. Confira o Git antes de retomar.

## Estado do projeto

- **1.1 — Sincronização.** Base alinhada com a main. Backup e stash preservados. Não reaplique o stash antigo sobre a versão publicada. Mantenha os originais de `generated_images/` fora do versionamento.
- **1.2 — Limpeza técnica.** Removidos GSAP, componentes e estilos antigos. O responsável executou instalação com lockfile, lint, 10 testes e build com sucesso nessa etapa.
- **1.3 — Responsividade e acessibilidade.** Ajustados menu móvel, foco, atalho para o conteúdo, campos do formulário e e-mail do rodapé. Confira a [estrutura atual da Home](home-atual.md) e as [instruções do projeto](../AGENTS.md).

## Validação da etapa 1.3

- Lint e build passaram. O Vite avisou sobre o script clássico `gtag-init.js`.
- Home, blog e artigo foram medidos nos dois temas, de 320 a 1920 px. Sem estouro horizontal detectado nas 54 combinações. Testados Escape, retorno ao desktop, atalho do blog e formulário vazio.
- Quatro testes passaram. Seis ficaram bloqueados por falta de permissão para abrir o servidor local. O servidor da suíte Playwright também não iniciou. Revalidar em ambiente compatível antes da publicação.

## 1.4 — Performance local

- O blog carrega o conteúdo Markdown apenas nas rotas correspondentes. O arquivo JS principal passou de 71,66 para 66,23 kB sem compressão. React permanece separado. O HTML do build pré-carrega apenas React entre os módulos JS.
- As duas cenas juntas passaram de 987.257 bytes em JPG para 689.284 em WebP de 1260 px ou 242.698 em 720 px. Os JPGs seguem como alternativa. O navegador escolheu 1260 px no teste de 390 px. A economia depende da densidade e da largura da tela.
- Antecipada a descoberta das fontes e adiada a inicialização do Analytics. A escultura reaproveita cálculos dos anéis e pausa com a aba oculta.
- Lint, build e git diff --check passaram. Persiste o aviso do Vite sobre gtag-init.js. Conferidos carregamento das cenas e largura da página em 390 e 1440 px, navegação e títulos do blog. Quatro testes passaram e seis seguem bloqueados por EPERM no servidor local.
- Lighthouse não abriu a porta de depuração do Chrome. Faltam as auditorias mobile e desktop sobre o build de produção. Metas de desempenho de 90 no celular e 95 no desktop, demais categorias 95. Sem dados de campo para confirmar LCP ≤ 2,5 s, INP ≤ 200 ms e CLS ≤ 0,1.

## 1.5 — Testes automatizados

- A suíte Playwright atual tem 19 testes. Inclui Home, blog, CTAs, links, menu, temas, FAQ, galeria, formulário sem envio real e dez larguras entre 320 e 2560 px. O [README](../README.md) explica como usar o servidor já aberto e separar capturas de comparação por pixels.
- O teste de importação do blog simula a resposta HTTP dentro do subprocesso, sem modificar a lógica de produção. Os 10 testes unitários passaram. Lint, build, verificação de tipos do aplicativo e da suíte e git diff --check passaram.
- No navegador integrado, conferidos FAQ por teclado, âncoras internas, atributos das imagens, Home em 390 e 1440 px e largura em 2560 px. Sem erros de console observados nessa amostra.
- A descoberta dos testes passou. A execução com a URL local de 5175 parou antes do primeiro cenário por ausência do Chromium 1255. O Chromium 1248 disponível não abriu por restrição do macOS neste ambiente. Nenhuma comparação visual automática foi concluída.

## Revalidação local de 21/12/2026

Lint, build, tipos da suíte, 10 testes unitários e git diff --check passaram. Comparação com o código de 8352857 compilado pelo mesmo Vite e dependências disponíveis da versão atual (o lock antigo exige GSAP 3.15.1 ausente no cache). Prévia local no Vite, sem Analytics, sem limitação de rede ou CPU, uma carga por versão e largura, cache compartilhado. Valores de laboratório via PerformanceObserver, sem equivalência com Lighthouse ou dados de campo.

| Largura | LCP anterior | LCP atual | CLS em ambas |
| --- | ---: | ---: | ---: |
| 390 px | 2.588 ms | 2.388 ms | 0 |
| 1440 px | 2.392 ms | 2.392 ms | 0 |

Home, benefícios, portfólio, sobre e contato mantiveram as dimensões em 390 e 1440 px. Posição horizontal, tamanho e fonte dos títulos coincidiram nos dois temas. Nas dez larguras por tema não houve rolagem horizontal da página. Uma medição de nav excedeu a coluna durante redimensionamento rápido em 1366 px, sem reprodução em largura fixa nos dois temas. Sem erros observados no console da comparação.

## Validação unificada

O Chromium 1255 já está instalado. Os 19 erros da execução anterior no Mac indicaram conexão recusada na porta 5175. O novo comando `npm run validate` prepara sua própria prévia. Neste ambiente passaram lint, 10 testes unitários e build. A abertura da porta 4174 foi bloqueada por EPERM. Os relatórios ficam em `output/validate/` por execução.

## Execução no Mac em 21/12/2026

Relatórios em `output/validate/2026-12-21T19-03-52.972Z/`. Lint, 10 testes unitários, build e prévia passaram. Playwright passou nos 19 cenários sem instabilidade ou omissões. Foram geradas 20 capturas, sem comparação automática com referências por pixels.

| Lighthouse | Performance | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 77 | 100 | 100 | 100 | 4,7 s | 0 | 250 ms |
| Desktop | 97 | 100 | 100 | 100 | 1,2 s | 0 | 0 ms |

A execução das auditorias passou, mas performance e LCP mobile ficaram fora das metas. O LCP é o título inicial. O Lighthouse aponta atraso de renderização e CSS externo de fontes bloqueante. TBT é métrica de laboratório. INP de campo continua sem dados.

## 1.4.1 — Otimização mobile validada em laboratório

Pré-carregamento da Inter, CSS de fontes assíncrono, menor prioridade do Analytics e canvas oculto até a saída da intro. Até 740 px a intro dura 1,16 s em vez de 1,98 s e o título entra sem esperar uma transição de opacidade. Novo teste de abertura móvel automática. Lint, testes unitários e build passaram. A prévia local foi bloqueada por EPERM na porta 4174.

## Validação final da 1.4.1

Execução local em `output/validate/2026-12-21T19-13-57.900Z/`. Lint, build, 10 testes unitários e 20 cenários Playwright aprovados. As 20 imagens estáticas com movimento reduzido coincidem com as da rodada anterior nos dois temas e larguras de 390 e 1440 px. Não cobrem a fluidez da animação.

Mobile passou de 77 para 100, LCP de 4,7 para 0,8 s e TBT de 250 para 40 ms. Desktop manteve 97, LCP de 1,2 s e TBT zero. CLS zero e notas 100 em acessibilidade, boas práticas e SEO nos dois perfis. LCP mede a renderização do título, que pode ocorrer sob a intro. Sem INP de campo.

## Fase 2 — Portfólio e conteúdo comercial

Fase 1 publicada na main remota em b7804ba pela PR 16. O Git da pasta original permanece em 8352857 com a Fase 1 no diretório de trabalho. Conferir a base antes do próximo commit.

Hora Certa foi retirado a pedido do responsável até o lançamento. Capa e texto preservados apenas em drafts/ local, ignorado pelo Git. Revalidar o link antes de integrar a src/data/projects.ts. Cards e estudos individuais de Preço Absurdo e Filipe Studio, depoimentos ocultos até autorização e revisão de textos e chamadas comerciais sem reajustes.

Validações da Fase 2 concluídas. Lint, 10 testes e build aprovados. Playwright passou em 22 dos 23 testes na rodada completa. Após ajustar o título do passo 03, isolar o servidor na porta 15173 e corrigir o caminho de gtag-init.js, o teste de 1024 px passou nos dois temas na reexecução isolada no Mac. Capturas do portfólio escuro revisadas em 390 e 1440 px. Lighthouse com desempenho 100 mobile e 97 desktop. Sem publicação da Fase 2.

## Fase 3 — Captação e métricas em validação local

Formulário, API Node/SQLite, fila n8n e GA4 opcional. [Configuração e proposta Hermes](leads.md). Sem hospedagem ou automação ativada. Sem API, o fluxo atual por WhatsApp e e-mail continua disponível. Lint, 14 testes, TypeScript e builds padrão e com origem fictícia verificados. Persistência em disco e falha seguida de reenvio testadas com dados fictícios. Validação de 21/12 às 21h55 aprovada sem API configurada. Playwright 23 de 23, Lighthouse 100 em desempenho, acessibilidade, boas práticas e SEO nos dois perfis. Capturas de contato revisadas em 390 e 1440 px. Em 390 px, conferir durante a rolagem se o atalho flutuante sobrepõe o seletor de projeto. Pendentes hospedagem, envio HTTP real em homologação, n8n e GA4. Sem publicação.

### Preparação do Render e Neon

API com PostgreSQL no Render e SQLite opcional local. Blueprint com plano gratuito proposto, deploy automático desligado e banco obrigatório. Fila sem consultas ociosas. CI inclui teste PGlite e aceita VITE_LEAD_API_ORIGIN. Lint, build, 14 testes gerais e um de PostgreSQL incorporado passaram. Verificada recusa de inicialização sem DATABASE_URL no modo Render. Os 23 testes de navegador são anteriores a esta adaptação. Neon Free na organização Preço Absurdo, projeto separado Filipe Studio (noisy-sky-13132818), região São Paulo, banco filipestudio. Schema aplicado e unicidade validada em tabela temporária, zero registros persistidos. Render My Workspace, serviço gratuito filipestudio-leads, deploy manual live em 5bea786. Branch remota feat/lead-capture-and-analytics em 13f6ec9 após remoção do workflow de teste, mesma árvore que 5bea786. Base remota b7804ba, main inalterada. Git local ainda sem fetch por EPERM, usar a branch remota como referência. Homologação registrou 3 tentativas e 1 contato fictício preservado no Neon, delivery off. Sem relatório final do Actions para comprovar o 409. n8n adiado pelo responsável. Não houve PR nem merge.

### Fases 2 e 3 publicadas

PR #17 integrada à main em 8fdea0c, a partir de c130c11. GitHub Pages #58 (50946055139) concluiu build e deploy. Home, dois estudos de caso e validação dos quatro campos obrigatórios conferidos em produção sem enviar novo contato. API do Render segue no commit 5bea786. n8n desligado. Hora Certa fora do site.

Validação prévia no Mac com Playwright 24/24, API e GA simulados. Lighthouse 100 nos quatro indicadores nos dois perfis. Conferir DebugView e medição automática na conta GA4. Git local continua em base antiga por bloqueio de fetch. Sincronizar antes da próxima edição e preservar arquivos locais.

## Fase 4 — SEO e aquisição orgânica publicados

Base publicada confirmada pelo GitHub em 8fdea0c. Fetch local ainda bloqueado por EPERM. Trabalho isolado em feat/seo-and-organic-growth e arquivos replicados no diretório original, antes da publicação. O build pré-renderiza 14 páginas e uma 404. Blog com rotas diretas e compatibilidade com os links antigos, seis serviços e duas coleções. [Plano editorial e domínio](seo.md). Sem novos artigos, alterações de DNS ou dependências.

Lint, TypeScript, 16 testes gerais, um de PostgreSQL, build com origem do Render e verificação dos arquivos passaram. Domínio fictício testado separadamente. Validação local no Mac em 21 de dezembro às 23h01 com 26 de 26 testes Playwright aprovados. Conferidas capturas da Home no celular e do portfólio no desktop. Lighthouse da Home com 100 em desempenho, acessibilidade, boas práticas e SEO nos dois perfis. LCP de 0,9 s no celular e 0,6 s no desktop. CLS zero em ambos. PR #18 integrada à main em 99127d6 pelo GitHub, com 37 arquivos conferidos. Deploy Pages #59 concluído com sucesso. Home, blog, serviços e projetos verificados no navegador em produção. Git local ainda sem sincronização com a main publicada. Search Console e domínio próprio dependem de configuração externa.

## Fase 5 — Analytics

5.1 concluída. HEAD de feat/analytics-conversoes, main local, origin/main e GitHub conferidos em 99127d6. Originais em generated_images preservados.

5.2 auditada no código. Tag condicionada à permissão, DNT e GPC. A API registra generate_lead apenas para 201 com stored verdadeiro. Atribuição UTM limitada à página do envio. Recebimento no GA4 ainda não verificado.

5.3 local. click_cta distingue quote e portfolio via cta_action. click_whatsapp mede intenção, inclusive abertura pelo formulário sem API. cta_source identifica a posição com valores predefinidos. Lint, build e 16 testes passaram. Playwright não iniciou Chromium nem Chrome nesta sessão. Teste “origem dos cliques” aprovado no Mac pelo responsável. Conferência no GA4 pendente. Sem publicação.

5.4 local. lead_attempt registra cada tentativa válida de envio à API. form_error usa error_stage validation ou delivery. generate_lead permanece exclusivo de criação confirmada. Lint, 16 testes e build aprovados. Chromium bloqueado na inicialização pelo macOS. Relatório do Mac confirmado com 1/1 aprovado na API simulada. Sem publicação.

5.5 local. A última campanha UTM substitui integralmente a anterior na aba. A página de entrada e os cinco parâmetros acompanham o orçamento, sem consulta completa ou fragmento. Após 30 minutos sem navegação a próxima página inicia nova atribuição. Recusa, DNT e GPC desativam a persistência entre páginas. Lint, 17 testes, build e verificação estática passaram. Teste de conversão ampliado para navegar de serviços à Home com campanha simulada. Teste ampliado aprovado no Mac pelo responsável. Sem publicação.

5.6 local. interest_type e interest_id identificam seis serviços, dois projetos e dois planos. Visualizações por item uma vez por página. click_interest diferencia detalhes e visita externa. click_cta associa o orçamento ao item. A lista de projetos deixa de gerar view_case_study. Lint, 17 testes, build e páginas estáticas aprovados. Relatório Playwright “interesse por item” confirmado no Mac com 1/1 aprovado. Sem publicação.

5.7 local. [Guia de métricas](analytics.md) e README atualizados. Lint, 17 testes, teste do adaptador PostgreSQL, build, SEO e prévia passaram. Validação consolidada no Mac em 22/12/2026 às 10h54 aprovada. Playwright 28/28, sem testes ignorados ou instáveis. Lighthouse da Home local com 100 em desempenho, acessibilidade, boas práticas e SEO nos dois perfis. LCP de 0,9 s no celular e 0,7 s no desktop, CLS zero. Pendente autorização para publicação e conferência dos eventos no painel GA4. Manter generated_images fora da PR.
