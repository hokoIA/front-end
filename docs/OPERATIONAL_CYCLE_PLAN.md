# Ciclo Rotineiro V2 — plano executável

**Iniciado:** 2026-12-12  
**Atualizado:** 2026-12-16

**Estado:** persistência de CR e Aprendizagem aplicada; Gateway e frontend confirmados `Live` no Render em 15/12/2026; workflows OID e Aprendizagem publicados no n8n hospedado. O primeiro CR real foi criado para um cliente ativo. A primeira execução automática ocorreu em 15/12/2026 para a data rotineira 14/12, concluindo Observar, Interpretar e Decidir sem fontes, evidências, decisões ou falhas. Após o deploy do contrato de disponibilidade, uma execução manual idempotente para 15/12 também foi concluída e persistiu `source_availability: []`, resultado correto para o cliente sem integrações cadastradas. O Scheduler `hoko-operational-cycle-daily` está `ENABLED` para 00:15 em `America/Sao_Paulo`.

**Controle:** marcar `[x]` somente após entrega e verificação. `schema.sql` deve refletir apenas o catálogo real após migrations executadas.

## Objetivo já acordado

O Ciclo Rotineiro (CR) é o monitor contínuo da saúde do cliente, organizado em competências mensais. Ele não se mistura ao Ciclo Estratégico (CE). O CR executa automaticamente seu próprio OID rotineiro — Observar, Interpretar e Decidir — durante o mês, e suas decisões são correções de curto prazo restritas à competência corrente; não atravessam ciclos.

O CR não planeja pautas, artes, publicações ou campanhas. Essa produção permanece no Kanban e é observada no momento de seus acontecimentos. Metas estratégicas vigentes são contexto, não metas mensais copiadas. Focos rotineiros são opcionais e expiram com a competência. **Ciclo Operacional (CO)** fica reservado ao futuro fluxo de construção e correção de pautas, briefings e entregas, fora desta etapa.

Após o encerramento, o módulo de Aprendizagem consolida o mês em documento durável no RAG. O próximo CR não espera essa geração: se ela falhar, os dados anteriores são preservados para retomada e o monitoramento do novo mês continua. O CE permanece manual.

## Estado atual comprovado

- Frontend: `/ciclos` usa a experiência real e o cliente tipado do CR; os dados demonstrativos foram removidos.
- Gateway e banco: migration aditiva aplicada em 13/12/2026; repositório, rotas públicas, despacho interno e worker durável estão implementados em código.
- n8n hospedado: `CR-OBS-IA-OBSERVAR`, `CR-INT-IA-INTERPRETAR`, `CR-DEC-IA-DECIDIR` e `CR-APR-IA-APRENDER` foram republicados com a nomenclatura rotineira em 16/12/2026, mantendo IDs e webhooks. Os quatro ficaram ativos; o healthcheck respondeu `200` e cada webhook respondeu `403` sem credencial, confirmando registro e proteção.
- Planejamento: já reúne metas vigentes, mas ainda não existe contrato de vínculo ou fotografia dessas metas no CR.
- Frontend analítico reutilizável: `useDashboardPeriodQueries`, `buildPeriodPayload`, normalizadores, gráficos e endpoints de alcance, impressões, seguidores, tráfego, busca e conteúdos já trabalham por cliente e intervalo.
- Coleta local encontrada: `platformSyncScheduler` não é cron diário nem fila persistente; ele apenas evita duas sincronizações simultâneas do mesmo cliente/plataforma em memória e hoje é disparado ao conectar recursos.
- Coordenador reutilizável: a Inteligência Estratégica já implementa execução persistente por cliente, idempotência, etapas OID, lease, retry, retomada, worker serial e contratos n8n. O CR adapta esse padrão, sem reutilizar tabelas ou semântica estratégica.

## Fontes e disponibilidade do CR

- O CR lê somente métricas já persistidas no banco pelos coletores existentes; não chama APIs das plataformas durante o OID.
- Fontes suportadas nesta versão: Facebook, Instagram, Google Analytics e LinkedIn. Meta Ads, Google Ads, YouTube e outras integrações conectadas permanecem explicitamente `indisponíveis` até terem coletor relacional próprio.
- Cada execução usa apenas dados com data menor ou igual à sua `operational_date`, impedindo que uma retomada histórica enxergue dados futuros.
- Para cada integração, o contexto registra: `fresh` quando há dados até a data esperada; `stale` quando há dados apenas de data anterior; `unavailable` quando está conectada sem métricas suportadas; e `not_connected` quando a integração não está conectada.
- Ausência ou atraso de fonte não falha o ciclo e não autoriza inferência: a etapa pode concluir vazia e preserva a indisponibilidade no contexto.

## Auditoria AWS de 13/12/2026

- Conta e região: `796973488364`, `us-east-1`.
- Não existem recursos no EventBridge Scheduler.
- A regra clássica `consumo-diario-dados` está ativa com `cron(0 3 * * ? *)`, equivalente a 00:00 em `America/Sao_Paulo` nesta data, e dispara em paralelo `consumo-facebook`, `consumo-instagram`, `consumo-linkedin` e `general-google-analytics`.
- Cada Lambda consulta `customer_integrations`, percorre todas as integrações conectadas daquela plataforma, coleta o dia UTC anterior e grava uma linha diária por cliente nas tabelas relacionais de métricas.
- Os últimos logs consultados mostraram execução bem-sucedida, porém zero clientes conectados nas quatro plataformas.
- `limpeza-mensal-customer` pertence a cobrança/limpeza e não será reutilizada pelo CR.
- As Lambdas de coleta são legado técnico: acessam o RDS diretamente, não usam VPC, DLQ ou tracing e contêm configuração sensível dentro dos pacotes. A função do LinkedIn também contém configuração OAuth sensível incorporada. Nenhum valor foi copiado para a documentação.
- O despachante do CR não copia esse modelo. É uma Lambda On-Demand mínima, sem acesso direto ao RDS ou n8n, autenticada contra uma rota interna do Gateway; segredos ficam fora do código e as execuções individuais são persistidas e retomadas pelo Gateway.
- A infraestrutura SAM de `Hoko-Backend/infra/operational-dispatcher` foi implantada na stack `hoko-operational-dispatcher`: Scheduler com timezone de São Paulo, Lambda arm64 de 128 MB, segredo no Secrets Manager, duas tentativas e DLQ. O agendamento permanece `DISABLED` até a homologação integrada.

## Decisões aprovadas

- [x] **C01 — responsabilidade:** Admin configura, inicia e encerra; Equipe apenas consulta.
- [x] **C02 — competência:** existe um CR por cliente e por mês-calendário, sem sobreposição; após a configuração inicial, a transição mensal é automática.
- [x] **C03 — início enxuto:** criar o primeiro CR já o inicia; não existe rascunho na V2.0.
- [x] **C04 — contextos distintos:** OKRs, KPIs e direção estratégica preservam sua validade e alimentam vários ciclos; focos operacionais são opcionais, pertencem ao mês e expiram no encerramento.
- [x] **C05 — ausência de metas:** o CR acontece mesmo sem meta ou foco vigente, sem bloqueio.
- [x] **C06 — OID contínuo:** o CR possui várias execuções automáticas de Observar, Interpretar e Decidir durante o mês; uma execução pode não produzir decisão.
- [x] **C07 — tempo do acontecimento:** produção futura permanece no Kanban; o CR observa criação, aprovação, publicação e resultado nas competências em que esses acontecimentos ocorrem.
- [x] **C08 — Aprendizagem desacoplada:** o mês encerra e o próximo CR começa mesmo se a Aprendizagem estiver processando ou falhar. Dados intermediários só podem ser limpos após persistência bem-sucedida do documento durável.
- [x] **C09 — fronteira estratégica:** a Aprendizagem alimenta o CE, mas não o dispara; o CE continua manual na V2.0.
- [x] **C10 — decisão como atenção:** não existe entidade de alerta, classificação de urgência ou etapa entre Interpretar e Decidir. Se houver decisão, ela recebe destaque no CR e é deliberada em `/decisoes`; observações e interpretações permanecem consultáveis em detalhe.
- [x] **C11 — visão mensal compacta:** o CR resume todas as plataformas conectadas reutilizando a experiência analítica existente. Comparações são opcionais e, quando usadas, exigem períodos equivalentes e proporcionais; não limitam o trabalho da Observação.
- [x] **C12 — escopo visual enxuto:** a visão inicial não repete metas estratégicas nem acompanha produção interna da agência. Direção estratégica permanece contexto do OID e aparece apenas quando fundamentar uma decisão.
- [x] **C13 — acompanhamento consultivo:** observações e interpretações ficam em `Acompanhamento do ciclo`, dentro da experiência do CR e agrupadas por execução/data. Cada detalhe preserva fontes e evidências e encaminha eventual decisão relacionada para `/decisoes`; não existem páginas independentes por etapa.
- [x] **C14 — cadência e controle:** o OID rotineiro roda automaticamente uma vez ao dia. A interface mostra última atualização e estado; execução adicional arbitrária não é oferecida. O Admin pode tentar novamente somente uma execução que falhou.
- [x] **C15 — disparo individual:** um EventBridge Scheduler diário aciona uma Lambda On-Demand despachante; o agendamento é global, mas o Gateway cria e processa uma execução idempotente separada para cada cliente elegível. Não criar agenda ou Lambda por cliente e não manter a Lambda aguardando o n8n.
- [x] **C16 — data rotineira e virada:** a coleta das 00:00 busca o dia anterior; o despacho do CR ocorre às 00:15 em `America/Sao_Paulo` e usa o dia anterior como `operational_date`. No dia 1, essa execução ainda pertence ao mês encerrado. O novo mês pode ficar ativo enquanto o anterior permanece em encerramento por falha e aguarda retomada.

## Estados e invariantes da primeira fatia

### Ciclo

- `active`: competência atual recebendo execuções.
- `closing`: competência anterior aguardando a última execução diária ou sua retomada.
- `closed`: competência encerrada; não recebe novas execuções.
- Competência é sempre um mês-calendário e é única por conta, cliente e mês.
- Pode existir somente um ciclo `active` por cliente. Um ciclo `closing` anterior pode coexistir temporariamente com o atual.
- O primeiro ciclo é iniciado pelo Admin; transições posteriores são automáticas.

### Execução diária

- Estados: `queued`, `running`, `completed` e `failed`.
- Etapas persistidas separadamente: `observe`, `interpret` e `decide`.
- A chave idempotente é conta + cliente + ciclo + `operational_date`; retry retoma a mesma execução.
- Uma falha de cliente não interrompe outros clientes.
- Decidir pode concluir com zero decisões.

### Decisão rotineira

- Estados persistidos: `pending`, `accepted` e `expired`.
- Recusa remove a decisão na V2.0, sem histórico de descarte.
- Decisões pendentes ou aceitas deixam de ser vigentes quando o ciclo fecha; não atravessam competências.

### RBAC

- `operational:read`: Admin e Equipe.
- `operational:manage`: somente Admin.
- A rota interna do despachante não usa sessão de usuário; exige segredo interno e nunca fica disponível ao browser.

## Contratos HTTP da primeira fatia

- `POST /api/v2/customers/:id_customer/operational-cycles/start`: inicia o primeiro ciclo; Admin.
- `GET /api/v2/customers/:id_customer/operational-cycles/current`: retorna competência vigente e síntese; Admin e Equipe.
- `GET /api/v2/customers/:id_customer/operational-cycles`: histórico paginado; Admin e Equipe.
- `GET /api/v2/customers/:id_customer/operational-cycles/:id_cycle`: ciclo, execuções e saídas; Admin e Equipe.
- `POST /api/v2/customers/:id_customer/operational-executions/:id_execution/retry`: retoma somente execução falha; Admin.
- `POST /internal/v2/operational-cycles/dispatch-daily`: chamado pela Lambda com segredo interno; cria/transiciona ciclos e enfileira uma execução por cliente elegível.

## Checklist executivo

### CR0 — contrato e desenho

- [x] Inventariar frontend, banco, Gateway e integrações existentes.
- [x] Validar C01–C15 com o responsável do produto.
- [x] Atualizar `PRODUCT_SOURCE_OF_TRUTH.md` após aprovação explícita em 13/12/2026.
- [x] Fechar estados, invariantes, RBAC, erros e respostas das APIs.

### CR1 — persistência

- [x] Escrever e revisar migration de ciclos, execuções, saídas, decisões e permissões.
- [x] Executar a migration no RDS após aprovação.
- [x] Conferir o catálogo real e regenerar `D:\hoko\Hoko-Backend\schema.sql`.
- [x] Preservar clientes e metas existentes, sem backfill artificial.

### CR2 — Gateway

- [x] Implementar escopo por tenant e RBAC no código do Gateway.
- [x] Implementar criação/início idempotente no código do Gateway.
- [x] Implementar ciclo vigente, histórico e detalhe no código do Gateway.
- [x] Impedir segundo ciclo ativo e sobreposição por restrições e transação.

### CR3 — frontend real

- [x] Substituir `CyclesPreview` por dados reais.
- [x] Remover dados e avisos demonstrativos.
- [x] Reutilizar contratos existentes em um resumo compacto das plataformas conectadas.
- [x] Exibir decisões pendentes em destaque e encaminhar a deliberação para `/decisoes`.
- [x] Disponibilizar observações e interpretações em detalhe secundário, sem criar alertas.
- [x] Exibir o conteúdo estruturado das saídas e explicar explicitamente execuções sem fontes ou sem interpretações, sem texto genérico de consulta inexistente.
- [x] Tratar vazio, carregamento, erro e permissão na primeira fatia.
- [x] Manter produção e correção de peças fora do CR; esse futuro fluxo pertence ao CO.

### CR4 — inteligência rotineira

- [x] Fechar frequência diária e controle de execução do OID rotineiro.
- [x] Confirmar os recursos reais de coleta e agendamento existentes na AWS.
- [x] Fechar fontes e critério de frescor/indisponibilidade por plataforma.
- [x] Definir e implementar rota interna autenticada do despachante e idempotência por cliente, ciclo e data operacional.
- [x] Construir e publicar no n8n hospedado workflows separados de Observar, Interpretar e Decidir rotineiros.
- [x] Habilitar o EventBridge Scheduler somente após a criação do primeiro CR real e a conferência de filas limpas.
- [x] Persistir saídas e decisões de curto prazo vinculadas ao ciclo.
- [x] Impedir que decisões rotineiras atravessem o encerramento do CR.

### CR5 — central de decisões

- [x] Integrar decisões rotineiras reais em `/decisoes` no código de Gateway e frontend.
- [x] Implementar aceite e descarte limitados ao ciclo ativo, com RBAC e tenant guard.
- [x] Integrar decisões operacionais pendentes na percepção entre clientes da Home, com encaminhamento contextual separado do CE.

### CR6 — encerramento e Aprendizagem

- [x] Fechar e implementar o encerramento técnico após a última execução diária da competência, expirando decisões rotineiras sem bloquear o novo ciclo.
- [x] Criar persistência, fila recuperável e contrato de geração/publicação da Aprendizagem.
- [x] Integrar histórico e detalhe reais em `/aprendizagem`, removendo o mock.
- [x] Publicar `CR-APR-IA-APRENDER` no n8n hospedado, com webhook registrado e protegido.
- [ ] Validar uma geração real após o primeiro encerramento mensal homologado.
- [ ] Homologar o percurso completo em produção. O caminho vazio diário, despacho, idempotência e persistência estão validados; faltam o caminho com fonte real e o fechamento mensal com Aprendizagem.
