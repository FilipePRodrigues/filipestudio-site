# Métricas comerciais do Filipe Studio

## Como ler os resultados

Para avaliar quais planos despertam interesse, compare os visitantes que viram cada plano com os que clicaram no orçamento desse mesmo plano. Use o mesmo período, a mesma população e o mesmo `interest_id`. Um visitante pode clicar várias vezes. Somar cliques e dividir por visualizações não mede a porcentagem de visitantes que clicaram.

Para medir a conversão do formulário, conte sessões com `form_start` seguidas de `generate_lead` e divida pelas sessões com `form_start`. Para o volume comercial total, consulte os contatos gravados. Bloqueadores, preferências de privacidade e falhas de rede podem reduzir o volume observado no Analytics.

## Eventos enviados pelo site

| Evento | Quando ocorre | Como interpretar |
| --- | --- | --- |
| `page_view` | Carregamento da página com métricas permitidas | Navegar entre âncoras da Home não gera outra página |
| `view_service`, `view_project`, `view_plan` | O cartão entra na área visível | Uma vez por item em cada carregamento, sem tempo mínimo |
| `view_pricing` | A seção de planos entra na área visível | Mede a seção inteira |
| `view_service_detail`, `view_case_study` | Abertura de um serviço ou estudo de caso conhecido | Exclui as listas |
| `click_interest` | Clique em detalhes ou visita externa | Filtrar por `details` ou `visit_site` |
| `click_cta` | Clique em uma chamada para ação | Filtrar por `quote` para interesse em orçamento ou `portfolio` para navegação |
| `click_whatsapp`, `click_email` | Acionamento do canal | Não confirma mensagem enviada |
| `form_start` | Primeira edição do formulário | Uma nova edição após sucesso inicia outro ciclo |
| `form_error` | Validação local ou envio sem confirmação | `validation` pode ocorrer antes da primeira edição. `delivery` inclui indisponibilidade e resposta inválida |
| `lead_attempt` | Tentativa válida de envio à API | Inclui novas tentativas |
| `generate_lead` | API retorna HTTP 201 e `stored: true` | Reenvio com HTTP 200 não gera outra conversão |

Os parâmetros `cta_source` e `cta_action` distinguem posição e ação do botão. `interest_type` e `interest_id` indicam o tipo e o identificador do item. `error_stage` indica a etapa da falha. O evento de conversão não leva o plano clicado. Para estudar essa sequência, use o funil de eventos da sessão. Para incluir novos itens, atualize a lista de identificadores permitidos em `public/gtag-init.js`.

## Origem do orçamento e privacidade

A última URL com algum dos cinco parâmetros UTM preenchidos substitui a campanha anterior por inteiro. A página de entrada e a campanha acompanham o orçamento na mesma aba. Após 30 minutos sem navegação, a próxima página inicia uma nova atribuição. A recusa, DNT ou GPC impedem a persistência entre páginas. A página atual ainda pode fornecer UTMs ao orçamento. Use códigos de campanha sem dados pessoais.

O site carrega a tag somente após permissão e sem DNT ou GPC. A atribuição do orçamento é separada do GA4. O código remove consulta e fragmento de `page_location` e envia `page_referrer` vazio. Os relatórios de aquisição do GA4 podem divergir das campanhas salvas com os leads.

## Verificação antes e depois da publicação

1. Rode `npm run validate`. A prévia usa uma API simulada e os testes interceptam a tag remota. Eles verificam a fila de eventos local.
2. Na propriedade correspondente ao ID publicado, confira as cinco dimensões de evento acima e se `generate_lead` está marcado como evento principal.
3. Revise a medição automática de formulários e links externos. Confira duplicidade de `form_start` e possível coleta de URLs com mensagens pré-preenchidas.
4. Com métricas permitidas, confira em tempo real a abertura de um serviço e o clique de orçamento. Verifique a conversão com um lead autorizado, sem expor dados pessoais. Registre a confirmação separadamente.
