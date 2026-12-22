# Descoberta do Filipe Studio

## Publicação

A Home, o blog, os artigos, os projetos e os serviços têm HTML próprio no build. A pré-renderização usa React e Vite sem servidor em produção. O React assume a interface ao abrir a página. A versão inicial dos artigos escapa o texto com React. No navegador, o Markdown passa pelo DOMPurify. O build confere rotas, H1 e canônicas. Depois de compilar, rode `node scripts/check-pages.mjs` para verificar os arquivos e links. O mesmo teste roda na validação local e antes do deploy.

A Home conserva as âncoras de apresentação, formulário e privacidade. Os endereços antigos do blog migram no navegador, pois o fragmento não chega ao servidor. O arquivo 404.html recupera a navegação no GitHub Pages. Novos slugs devem conter apenas letras minúsculas sem acentos, dígitos e hífens. O mapa é gerado novamente a cada build, sem rascunhos comerciais ou fragmentos.

## Domínio próprio, após autorização

1. Confirmar o domínio principal, titularidade e acesso ao DNS. Guardar o estado atual e escolher a versão com ou sem www. Não alterar registros de e-mail.
2. Verificar o domínio no GitHub Pages, configurar os registros indicados pelo provedor e aguardar o certificado. Confirmar HTTPS, redirecionamento da variante alternativa e endereço antigo, inclusive caminhos dos artigos.
3. Configurar VITE_SITE_URL no ambiente de build como origem HTTPS com barra no fim. Ajustar SITE_ORIGIN no Render para a mesma origem sem a barra, atualizar o endereço divulgado no fluxo de Issues e conferir a origem da API. Testar orçamento com dado fictício.
4. Conferir as canônicas e o sitemap no domínio final. Na raiz do domínio, verificar robots.txt. Enquanto o site estiver em subpasta, o robots.txt do host fica fora deste projeto. Enviar o sitemap pelo Search Console, verificar a propriedade e inspecionar a Home, um serviço e um artigo.
5. Atualizar o fluxo da Web no GA4 e testar conversões com consentimento no DebugView. Acompanhar erros de indexação e caminhos antigos antes de encerrar a migração.

## Calendário editorial proposto

Uma pauta por semana, após revisão. Os campos opcionais author e category no Markdown substituem o autor e a categoria padrão. Conferir data, resumo, capa autorizada, links e CTA. Não abrir Issue de publicação antes da aprovação.

| Semana | Pauta | Intenção e próxima ação |
|---|---|---|
| 1 | Landing page ou site institucional? | Comparar os dois serviços e escolher o formato |
| 2 | Quanto custa criar um site profissional em 2027? | Explicar fatores de orçamento e validar preços antes da revisão |
| 3 | Como um site ajuda uma oficina mecânica de BH? | Mostrar o caminho de uma busca local ao agendamento e pedir orçamento |
| 4 | Por que minha landing page não converte? | Revisar oferta e formulário e pedir diagnóstico |
| 5 | Cinco sinais de que a empresa precisa renovar o site | Priorizar problemas de navegação e conhecer o redesign |
| 6 | Vale a pena contratar um desenvolvedor freelancer? | Explicar acompanhamento, contrato e suporte e mostrar projetos |
| 7 | Como automatizar o atendimento da empresa? | Mapear perguntas repetidas e avaliar demanda sem anunciar serviço novo |
| 8 | Quanto custa desenvolver um sistema personalizado? | Explicar escopo e validar capacidade comercial antes de divulgar |

Revisar mensalmente cliques e impressões por página no Search Console e pedidos confirmados no GA4. Comparar janelas de 28 dias após a indexação. Não atribuir crescimento ao lançamento sem dados.
