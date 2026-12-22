# Captação de orçamentos

GitHub Pages hospeda a interface. O serviço Node roda separadamente. Sem VITE_LEAD_API_ORIGIN o formulário abre WhatsApp e oferece e-mail, sem gravar ou emitir generate_lead. Com API, confirma apenas após gravação. Em caso de falha preserva os campos e oferece os dois canais manuais.

## Teste local com dados fictícios

Use Node 22.13+ ou 24+, com node:sqlite. Em um terminal na raiz do projeto, inicie a API com banco temporário fora do repositório.

```sh
SITE_ORIGIN=http://127.0.0.1:5175 LEADS_DB="$(mktemp -d)/teste.sqlite" node server/start.mjs
```

Em outro terminal execute o site e abra http://127.0.0.1:5175/filipestudio-site/ usando exatamente esse host.

```sh
VITE_LEAD_API_ORIGIN=http://127.0.0.1:8787 VITE_GA_ID='' npm run dev -- --host 127.0.0.1 --port 5175 --strictPort
```

Teste com um contato fictício e confira POST /leads com 201. Pare a API e repita com outra mensagem para conferir a alternativa manual. O teste Playwright intercepta a API, sem gerar contatos reais. Para rodar apenas os testes de banco, integração e métricas, use `node --test scripts/leads.test.mjs`.

## Configuração de produção pendente

- Criar um projeto Neon exclusivo do Filipe Studio, separado do Preço Absurdo. Guardar a URL PostgreSQL com pool somente no segredo DATABASE_URL do Render. Usar um banco vazio e uma função com permissão de criar tabelas nesse banco. A conexão exige certificado válido. O serviço cria studio_leads e studio_limits de forma idempotente na inicialização. Não há importação automática de contatos SQLite.
- O render.yaml propõe serviço gratuito, publicação automática desativada e Node 24. Revisar o plano antes de criar. O primeiro acesso após inatividade pode demorar mais que o limite de dez segundos do formulário. O processo escuta PORT em 0.0.0.0 no Render. GET /health verifica o processo. Conferir em homologação o último endereço de X-Forwarded-For usado no limite por IP e o cabeçalho Origin exato configurado em SITE_ORIGIN. Validar a política de retenção, backups e acesso. O SQLite permanece restrito ao uso local.
- Rodar `npm ci --prefix server && npm test --prefix server` para testar o SQL em PostgreSQL incorporado via PGlite. Em homologação, repetir uma solicitação fictícia e confirmar 201, 200 para reenvio com o mesmo requestId e 409 se o conteúdo mudar. Conferir uma única linha antes de habilitar o formulário público.
- O fluxo do GitHub Pages usa https://filipestudio-leads.onrender.com por padrão. Para outra API, definir VITE_LEAD_API_ORIGIN nas variáveis do repositório. A API aceita a origem https://filipeprodrigues.github.io. O desenvolvimento local continua com canais manuais por padrão. O Vite inclui apenas essa origem adicional na política de conexão. VITE_GA_ID substitui o identificador atual. Valor vazio desabilita a coleta. Nunca usar prefixo VITE_ para segredos.
- Apenas no Render, fornecer N8N_URL (webhook HTTPS) e N8N_TOKEN (Bearer). Sem ambos, novos registros ficam com delivery=off e não são reenviados automaticamente. Nenhuma rota de leitura pública existe. Para acompanhar o volume, consultar no servidor `SELECT status, delivery, count(*) FROM studio_leads GROUP BY status, delivery;`.
- A tabela studio_leads guarda os campos e UTMs em payload JSON, com status inicial NOVO, datas em milissegundos e ID único por envio. O CRM pode evoluir o status para CONTATADO, QUALIFICADO, REUNIAO_AGENDADA, PROPOSTA_ENVIADA, NEGOCIACAO, FECHADO ou PERDIDO. Ainda não há sincronização inversa.

## Fluxo de entrega

O serviço retoma a fila ao iniciar e após cada gravação. Sem itens pendentes, interrompe as consultas. A entrega pode ficar para o próximo despertar se a hospedagem suspender o processo. O n8n deve autenticar o token, guardar o ID em campo único e fazer upsert no CRM antes de confirmar com 2xx. Usar a mesma chave Idempotency-Key para impedir notificações repetidas. Timeout de oito segundos. Após falhas, aguarda 1, 2, 4 e 8 minutos. Na quinta falha, mantém o contato como failed. Após corrigir o destino, reativar apenas o ID afetado com consulta parametrizada `UPDATE studio_leads SET attempts=0, delivery='pending', due=0 WHERE id=? AND delivery='failed'`. Evitar registrar o conteúdo das execuções no n8n.

Hermes é uma proposta futura. Depois da gravação no CRM, o n8n poderia passar somente o ID e o tipo de serviço a um canal privado autenticado. O Hermes consultaria dados mínimos com permissão limitada para sugerir abordagem e lembretes. Contato externo dependeria de aprovação humana. Nenhuma conexão foi ativada.

## Validação antes da publicação

O comando `npm run validate` usa uma origem reservada de teste e G-TEST. O Playwright intercepta a gravação e a biblioteca do Google. Confere preservação dos campos, reutilização do identificador e uma conversão após confirmação. O teste de integração de `npm test` usa o cliente compilado, o handler da API, SQLite em memória e a fila local de eventos. Nenhum dos dois comprova a entrega ao painel do Google. O n8n fica desativado.

## Métricas

Coleta opcional pelo rodapé, respeitando Do Not Track e Global Privacy Control. Antes do uso real, desativar a medição otimizada de formulários, links externos e histórico no GA4 para evitar capturar URLs com mensagens e duplicar eventos. Validar no DebugView com dados fictícios. Os eventos próprios informam ação e posição, sem campos do formulário. generate_lead ocorre somente no 201 confirmado. Um reenvio idempotente recebe 200 sem nova conversão.
