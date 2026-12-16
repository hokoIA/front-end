# Contratos entre projetos — implantado x proposto

Este é um índice de fronteiras, não um OpenAPI. A tabela de Ativação registra contratos já consumidos pelo frontend; as seções futuras continuam propostas e não autorizam implementação.

## 1. Contratos legados preservados

| Camada | Caminho | Situação |
|---|---|---|
| Next → Gateway | `POST /api/analyze` | Existe em `routes/analyzeRoutes.js`, autenticado; proxy síncrono para FastAPI |
| Gateway → FastAPI | `POST /analyze/` | Existe no Python (`routers/analyzes_router.py`) |
| Gateway | `/api/goals`, `/api/kanban`, `/customer`, `/api/metrics`, `/api/auth*`, plataformas | Existem, detalhes nos arquivos `routes/` |
| Front → FastAPI | `/documents/store`, `/documents/list` etc. via base `analyze` | Legado em `lib/api/context-base.ts`; não ampliar esse acesso direto em fluxos novos |
| n8n → FastAPI | `POST /documents/prepare` | Existe (Docling/chunks) e é citado no `docs/PROJECT.md` do Python |

O proxy síncrono de análise não serve como contrato de execuções estratégicas longas. A análise V1 e seus mocks não provam integração OIDEA V2.

## 2. Ativação implantada

Todos os caminhos abaixo são autenticados pelo Gateway, respeitam conta/cliente e usam `activation:manage` nas mutações administrativas. O cliente frontend está em `lib/api/customers.ts`; detalhes de payload e estados ficam nos contratos 0B–0E.

| Método e caminho | Uso |
|---|---|
| `POST /customer/add` | Criar cadastro curto como `activating` e identidade de Ativação |
| `GET /customer/list` | Listar carteira, incluindo Ativações somente para acesso autorizado |
| `GET /customer/activation/:id_customer` | Retomar cadastro e estado da Ativação |
| `DELETE /customer/activation/:id_customer` | Excluir definitivamente cliente ainda `activating`, após limpeza externa confirmada |
| `GET /customer/activation/:id_customer/materials` | Consultar materiais e processamento |
| `POST /customer/activation/:id_customer/materials` | Enviar arquivo, texto ou ata para processamento |
| `POST /customer/activation/:id_customer/materials/:id_material/coverage` | Registrar indicação manual vinculada a material processado |
| `GET /customer/activation/:id_customer/requirements` | Consultar revisão e cobertura dos mínimos |
| `GET /customer/activation/:id_customer/evaluation` | Consultar prontidão, última avaliação e histórico |
| `POST /customer/activation/:id_customer/evaluations` | Solicitar nova avaliação geral |
| `POST /customer/activation/:id_customer/evaluations/:id_evaluation/authorize` | Autorizar humanamente e promover o cliente a `active` |

Estado em 2026-12-04: o n8n opera em `https://n8n.hokoainalytics.com`, com HTTPS válido, armazenamento persistente e snapshot criptografado. O workflow ativo `ATV-ENT-GATEWAY` chama `POST /documents/prepare` no Analyze e possui timeout publicado de 600.000 ms; o Gateway aguarda até 660.000 ms por padrão. O Analyze executa Docling fora do event loop HTTP e registra início, duração e término do preparo. O processo de fundo da Ativação continua sem callback durável; OAuth teve iniciação validada, enquanto consentimento e callbacks reais aguardam homologação humana.

## 3. Padrão para novas integrações assíncronas

```text
Frontend (Next) --cookie autenticado--> Gateway (Express/RDS)
                                            |
                                            +-- estado/IDs/validação de tenant
                                            +-- dispara execução --> n8n
                                            |                         |
                                            |                         +--> Python/FastAPI e fontes autorizadas
                                            |                         +--> resultados da etapa + referências
                                            |                         +--> callback seguro --> Gateway
                                            |
Frontend <-- GET estado e saídas -----------+
```

- Front não chama webhook n8n com credenciais/segredos e não confia em status gerado localmente.
- POST de início responde `202 Accepted` com `execution_id` e `status`, não mantém a conexão durante LLM longo. UI consulta status por polling moderado (SSE opcional somente se justificado).
- Webhook/callback interno autenticado com segredo próprio/mTLS/HMAC ou outro mecanismo aprovado, com `event_id` idempotente, assinatura e validação de transição de status.
- Gateway valida `account` e `customer`; n8n e Python recebem apenas dados necessários para sua tarefa.
- Guardar o estado relacional durável no banco do Gateway (ou armazenamento operacional acordado); Pinecone para documentos/recuperação de contexto, não como única fonte de verdade de aceite/status.

## 4. Endpoints candidatos das próximas etapas

Nomes/paths provisórios; podem mudar depois da revisão conjunta.

- `GET /api/v2/agency/attention` — implantado para atenção estratégica multi-cliente da agência autenticada; demais sinais transversais continuam incrementais.
- `POST /api/v2/customers/:id_customer/strategic-executions` e os GETs no mesmo recurso — implantados para início manual, histórico e detalhe por cliente; relatório integrado separado continua fora do contrato atual.
- `GET /api/v2/customers/:id/objectives`; `PATCH /api/v2/objectives/:id` — objetivos vigentes; aprovação/edição requer fluxos com autorização explícita.
- `POST /api/v2/customers/:id_customer/operational-cycles/start`; `GET .../current`; `GET .../operational-cycles`; `GET .../operational-cycles/:id_cycle` — contrato implementado no código do Gateway e frontend, ainda dependente de migration e publicação.
- `POST /api/v2/customers/:id_customer/operational-executions/:id_execution/retry` — retoma somente uma execução falha.
- `GET /api/v2/customers/:id_customer/operational-cycles/decisions` — lista decisões pendentes e aceitas somente do ciclo ativo.
- `POST .../operational-cycles/decisions/:id_decision/accept` e `DELETE .../operational-cycles/decisions/:id_decision` — aceitam ou descartam individualmente uma decisão pendente do ciclo ativo; mutações exigem `operational:manage`.
- `POST /internal/v2/operational-cycles/dispatch-daily` — rota interna autenticada para o despachante AWS; recebe `operational_date` e `current_competence` e não fica disponível ao browser.
- `GET /api/v2/customers/:id_customer/operational-cycles/learnings` e `GET .../learnings/:id_learning` — histórico e documento estruturado da Aprendizagem, escopados por tenant e protegidos por `operational:read`.

### Ciclo Rotineiro — estado em 15/12/2026

A migration `migration_operational_2a_cycles.sql` foi aplicada no RDS e o `schema.sql` foi regenerado do catálogo real. O catálogo contém `operational_cycle`, `operational_execution`, `operational_stage_output` e `operational_decision`, além das permissões `operational:read` e `operational:manage`. Nenhum ciclo ou execução artificial foi criado durante a migration.

O Gateway possui coordenador durável separado do estratégico, com lease, retry, retomada e persistência por etapa. O n8n hospedado possui três workflows publicados e independentes nos caminhos `operational/observe`, `operational/interpret` e `operational/decide`. A stack AWS do despachante está implantada e seu Scheduler foi habilitado em 14/12/2026 para 00:15 em `America/Sao_Paulo`, após a criação do primeiro CR real e a conferência de filas limpas. A primeira execução automática ocorreu em 15/12/2026 para a data rotineira 14/12: uma execução foi criada e concluída, sem fontes, evidências, decisões ou falhas. Isso comprova agendamento, despacho, idempotência e persistência do caminho vazio; o caminho com dados e modelos ainda depende de fontes conectadas.

A migration 2B criou `operational_learning`, uma Aprendizagem única por ciclo, com fila, lease, retry, documento estruturado, evidências e confirmação de publicação. O fechamento apenas enfileira a geração e não bloqueia o novo ciclo. O workflow de Aprendizagem está publicado no n8n hospedado, usa ID vetorial determinístico `operational_learning_<id_cycle>` no namespace do cliente e seu webhook foi confirmado como registrado e protegido em 14/12/2026. A primeira geração com ciclo real encerrado permanece pendente.

Os identificadores técnicos existentes (`operational_*` e `/operational/*`) permanecem por compatibilidade e não alteram a nomenclatura de produto: CE é estratégico, CR é o monitor rotineiro mensal atual e CO fica reservado ao futuro fluxo de pautas, briefings e entregas. Os quatro workflows hospedados foram republicados em 16/12/2026 com nomes visíveis `CR-*`, preservando IDs e webhooks; ficaram ativos, saudáveis e protegidos.

O coletor rotineiro lê somente métricas relacionais persistidas de Facebook, Instagram, Google Analytics e LinkedIn, limitadas à `operational_date` da execução. O contexto registra disponibilidade por integração como `fresh`, `stale`, `unavailable` ou `not_connected`; integração sem fonte suportada ou dado atrasado não é silenciosamente tratada como observada. O OID pode concluir sem fontes e sem decisões sem caracterizar falha.

O contrato foi confirmado em produção em 15/12/2026 por uma execução idempotente concluída para a própria data. O cliente não possuía integrações cadastradas, portanto Observar persistiu `source_availability: []`, Interpretar e Decidir concluíram vazios e nenhuma decisão foi criada. A validação com fonte real continua condicionada à conexão e coleta de pelo menos uma plataforma suportada.
- `GET /api/v2/cycles/:id/decisions`; mutações de aceite e descarte a definir — propostas rotineiras limitadas ao ciclo. Na V2.0, o descarte remove a proposta sem histórico persistido; o contrato final não está definido.
- `POST /api/v2/kanban/cards/:id/quality-check` — avaliação por entrega antes da mudança de estágio.
- `GET /api/v2/cycles/:id/evaluation` — aprendizagem/diagnóstico final.

**Não criar todos esses endpoints de uma vez.** Implementar por vertical slice conforme a UI solicitar, reaproveitando rotas anteriores quando adequadas sem quebrar contrato.

### Inteligência Estratégica — contrato implantado parcialmente

O `POST /api/analyze` legado continua síncrono, protegido por `analyses:run` e `requireCustomerInAccount`, sem representar o novo fluxo. As migrations 1A–1E criaram execuções, saídas, despacho durável, decisões, metas estratégicas, histórico de prorrogação, fila de publicação recuperável e a permissão separada de leitura da direção aprovada. `goals` e `/api/goals` V1 permanecem intactos. O FastAPI legado ainda devolve apenas `{result}` em `POST /analyze/`.

**Início, leitura e deliberação implantados no Gateway:** `POST /api/v2/customers/:id_customer/strategic-executions` inicia manualmente e exige `Idempotency-Key` UUID, `strategic:manage`, cliente ativo e tenant guard. Retorna `202` ao criar e `200` ao repetir a mesma chave; o índice de execução ativa impede duas execuções simultâneas. `GET /api/v2/customers/:id_customer/strategic-executions` devolve `{success,items,next_offset}` em páginas de 30; `GET /api/v2/customers/:id_customer/strategic-executions/:id_execution` devolve `{success,execution}` com `outputs` e `decisions`. Aceite e recusa usam `POST .../:id_execution/decisions/:id_decision/accept|reject`; metas usam `GET /api/v2/customers/:id_customer/strategic-goals` e prorrogação usa `PATCH .../strategic-goals/:id_strategic_goal/extend`. Todas exigem cookie, cliente ativo e tenant guard; leitura usa `strategic:read` e mutações usam `strategic:manage`. As permissões foram concedidas apenas aos papéis Admin existentes. O coordenador está habilitado somente no ambiente local e sua fila estava vazia.

**Atenção estratégica implantada:** `GET /api/v2/agency/attention?limit=20` exige cookie e `strategic:read`, usa exclusivamente o `id_account` autenticado e aceita limite entre 1 e 50. Retorna `{success,items}` com decisões estratégicas pendentes, execuções `queued/running` e apenas a falha mais recente de um cliente quando ela ainda não foi superada por outra execução. Cada item contém tipo, prioridade, cliente, execução, decisão opcional, título opcional, estado técnico e horário. Decisões pendentes são ordenadas antes dos demais sinais. A resposta não expõe conteúdos de Observar ou Interpretar. O Início apresenta a visão transversal e sincroniza o cliente antes de abrir `/analises`; a Visão Geral filtra os mesmos itens pelo cliente selecionado.

A tabela `goals` continua exigindo `platform_name`, `tipo_meta` e ao menos um KPI válido. O aceite estratégico não usa essa tabela: grava `strategic_goal`, sem plataforma/KPI artificiais. A listagem de metas estratégicas expira metas vencidas antes da leitura; consumidores operacionais ainda deverão filtrar validade no próprio contrato de recuperação.

**Decisão técnica para a primeira fatia:** manter `goals` e `/api/goals` legados intactos; persistir metas originadas de Decidir em estrutura própria, vinculada à decisão aceita, e reuni-las com as metas legadas na apresentação do Planejamento. O front pode reaproveitar cartões, estados e navegação, mas não oferecer avaliação de KPI quando a meta estratégica não possui KPI. Isso evita relaxar campos obrigatórios da V1 ou fabricar plataforma/KPI. É uma separação de persistência durante a evolução, não dois destinos de produto para o aceite: toda decisão aceita aparece como meta no mesmo Planejamento.

**Formato implantado pela migration 1C:**

- Execução: ID estável, account, customer, disparo (`activation`, `periodic`, `operational_close`, `manual`), solicitante quando houver, estado, horários, versão de contrato e erro técnico sem conteúdo sensível.
- Saída: execução, etapa (`observe`, `interpret`, `decide`), estado, conteúdo estruturado/documento, referências verificáveis, horários e versão. Etapa concluída permanece consultável se a próxima falhar. `decide` pode concluir com lista vazia.
- Decisão: vínculo à saída `decide`, texto original, fundamento/referências, estado `pending`/`accepted`/`rejected`, versão e autoria/horário da deliberação. Recusa não elimina o registro.
- Meta estratégica: vínculo único à decisão aceita, título, descrição aprovada, início e fim informados pelo Admin, estado e histórico de prorrogação. Consulta de direção vigente usa `status=active` **e** vigência por data; o histórico preserva inativas.
- Publicação RAG: documento/versionamento da direção aprovada separado do estado de deliberação. O Gateway registra pendência/falha e reprocessa; a operação só recebe a última versão publicada que ainda esteja vigente. A política de recuperação será definida com o contrato n8n/Pinecone.

**Contratos reais de deliberação:** aceite recebe `expected_version`, `title`, `description`, `starts_on` e `ends_on`; persiste decisão e meta na mesma transação e cria publicação `queued`. Recusa recebe `expected_version` e preserva o item no histórico. Prorrogação recebe `expected_version` e `new_ends_on`, registra o histórico e cria uma nova versão de publicação. IDs internos continuam escopados por account/customer.

**Publicação da direção:** a migration 1D adiciona lease e retomada à fila. O worker seleciona somente a versão mais recente de metas `active` dentro da vigência, usa ID vetorial estável `strategic_goal_<id>` e somente marca `published` após conferir a resposta autenticada do n8n. Uma versão nova substitui a anterior no mesmo vetor e o registro relacional anterior passa a `superseded`. O workflow está publicado no n8n hospedado na AWS; o responsável informou ter habilitado o worker no Render, mas o contrato ainda não foi exercitado com uma decisão real.

**Início manual e coordenador:** a Ativação ainda usa `setImmediate` para sua avaliação qualitativa, mas isso não é reutilizado pela execução estratégica. Autorizar o cliente apenas o promove para `active`; não enfileira inteligência. O POST manual persiste primeiro um pedido idempotente e recuperável, e o coordenador usa claim, lease, retomada e estado final de falha. O responsável informou ter habilitado o worker no Render em 2026-11-30. Esse coordenador não é uma etapa OIDEA nem substitui os workflows: ele apenas chama **Observar → Interpretar → Decidir**, persiste cada saída e retoma a etapa que falhar.

**Fila durável implantada no banco e Gateway:** `migration_strategic_1b_dispatch.sql` adicionou tentativas, próxima tentativa, lease com token/expiração, identificação do orquestrador e último despacho. Um índice parcial impede duas execuções `queued/running` para o mesmo account/customer. O worker é registrado em `app.js`; o responsável informou ter configurado `STRATEGIC_EXECUTION_WORKER_ENABLED=true` no Render. O início público existe apenas como ação manual do Admin. A primeira execução integrada em produção permanece pendente.

**Inventário n8n verificado diretamente em `D:\n8n\database.sqlite` e atualizado em 2026-11-26:**

| Workflow | Estado atual | Responsabilidade comprovada |
|---|---|---|
| `ATV-CTL-ATIVACAO \| Controle da Ativação` | Ativo | Avalia estado e pendências da Ativação. |
| `ATV-ENT-GATEWAY \| Entrada interna de materiais` | Ativo | Recebe materiais/limpeza pelo Gateway, prepara, classifica e indexa no Pinecone. |
| `ATV-IA-DOCUMENTOS \| Definir Documentos Obrigatórios` | Ativo | Recupera contexto e produz os documentos adicionais indicados para a Ativação. |
| `ATV-ENT-ARQUIVO \| Entrada de Arquivos` | Inativo | Entrada antiga por formulário; não é o contrato atual do Gateway. |
| `ATV-PRC-CONHECIMENTO \| Processar Conhecimento` | Inativo | Subworkflow inicial de normalização; não representa o pipeline atual completo. |
| `OBS-IA-OBSERVAR \| Observação de Fonte` | Publicado | Workflow contratual de Observar por fonte; aceita subworkflow ou webhook interno autenticado e preserva `id_execucao`. |
| `INT-IA-INTERPRETAR \| Interpretação Estratégica` | Publicado | Recebe saídas rastreáveis de Observar por subworkflow ou webhook interno, explicita hipóteses/limites e não produz decisões. |
| `DEC-IA-DECIDIR \| Decisão Estratégica` | Publicado | Recebe interpretações por subworkflow ou webhook interno, pode produzir zero decisões e não aceita, executa ou define validade automaticamente. |
| `DIR-RAG-PUBLICAR \| Publicação da Direção Estratégica` | Publicado | Recebe somente direção já aceita/vigente do Gateway, gera embedding e faz upsert determinístico no namespace do cliente. Não houve execução porque não existem publicações na fila. |
| `TESTE-OBS \| Observação` | Inativo/manual | Cenário simulado que chama o OBS; não é produção. |
| `TESTE-RAG \| Retrieval` | Inativo/manual | Teste isolado de recuperação no Pinecone. |
| `TESTE-RAG \| Chat` | Inativo | Teste conversacional sobre recuperação RAG. |
| `[DESCONTINUADO] ho.ko AI.nalytics` | Arquivado/inativo | Protótipo exploratório preservado apenas para rastreabilidade; não pode ser integrado à V2. |

O motor estratégico possui **um workflow por etapa**. Os três workflows estão publicados com webhooks internos autenticados e continuam invocáveis como subworkflows. O Gateway possui clientes e contratos separados para as três chamadas, coleta fontes autorizadas, persiste cada etapa e retoma a etapa pendente. O coordenador foi habilitado somente no ambiente local após confirmar a fila vazia; nenhuma execução foi disparada nesta entrega. O protótipo arquivado permanece somente como registro histórico.

A conclusão da Ativação somente promove o cliente para `active` e libera a ação de início estratégico. Na V2.0 não existe enfileiramento automático na autorização, backfill para clientes legados, cron estratégico ou disparo automático ao encerrar CR. O Admin inicia a execução manualmente, e o motor trabalha com o contexto autorizado disponível naquele momento sem aplicar outro gate documental.

**OBS local verificado e alinhado:** `OBS-IA-OBSERVAR | Observação de Fonte` recebe `{id_cliente,id_execucao,id_observacao,fonte:{id_fonte,nome,tipo,periodo},itens:[{referencia,conteudo}]}`; exige identidade, fonte e ao menos um item. Emite os mesmos IDs, `tipo_resultado:'observacoes'`, fonte e observações rastreáveis. O node de organização rejeita referências fora dos itens enviados. Uma chamada observa **uma fonte**, não o cliente inteiro; o Gateway agrega as saídas por execução antes de Interpretar.

**Fontes disponíveis para coleta:** `repositories/strategicSourceRepository.js` cria um manifesto escopado por conta e cliente ativo. Inclui descritores de materiais processados da Ativação (`document_id`, versão e origem), metas V1 ainda vigentes, metas estratégicas aceitas dentro da validade e disponibilidade das integrações, sem tokens. Metas estratégicas vêm do RDS e podem orientar uma nova execução mesmo enquanto sua publicação vetorial está pendente.

`repositories/strategicMetricsSourceRepository.js` lê somente as métricas já persistidas pelos fluxos existentes de sincronização — Facebook, Instagram, Google Analytics e LinkedIn — sem chamar APIs externas durante a execução estratégica. O histórico disponível é consolidado por mês depois de deduplicar cada dia pelo maior valor registrado. Alcance diário é exposto como média e máximo, nunca como soma de pessoas únicas no mês. Seguidores são expostos somente como o snapshot mais recente disponível, com limitação explícita: o schema legado repete o snapshot em várias datas e não registra o instante de ingestão. Cada plataforma vira uma fonte independente de Observar, com período real mínimo/máximo e referências mensais estáveis. Posts/conteúdos ainda não fazem parte desse coletor; nenhuma ausência pode ser apresentada como fonte observada.

**Compatibilidade da Base de Contexto legada:** `POST /internal/strategic/legacy-documents` no Analyze é um contrato exclusivo Gateway → Analyze protegido pelo mesmo segredo interno. O Gateway deriva do banco os usuários pertencentes à conta do cliente — inclusive ex-membros, pois o documento permanece patrimônio do tenant — e envia somente esses IDs e o cliente já validado; o Analyze consulta os namespaces legados `client_<id_user>_<id_customer>`, valida `agency_id`, `client_id` e `scope=client` em cada vetor e devolve texto e proveniência documental. O limite explícito é de 500 vetores por cliente. `strategicLegacySourceClient.js` confere novamente a identidade da resposta e o coletor transforma cada documento em fonte independente do Observar. Isso reaproveita documentos existentes sem copiar, reindexar ou misturar o namespace legado com o namespace `cliente_<id_customer>` da Ativação.

**Divergência de namespace verificada:** o workflow `ATV-ENT-GATEWAY` indexa chunks no Pinecone sob `cliente_<id_cliente>` com `id_documento` e `text` na metadata. O `/documents/list` legado do Analyze usa `client_<agency_id>_<client_id>`. Portanto esse endpoint legado não lista os materiais da Ativação para o novo OID. A recuperação precisa usar o namespace e os IDs reais dos materiais, com identidade de conta/cliente validada pelo Gateway antes da chamada interna. Não copiar texto de documento para o manifesto relacional nem inferir que metadata equivale ao documento.

**Recuperação interna ligada ao coordenador:** `POST /internal/strategic/material-chunks` no Analyze exige `x-hoko-internal-secret` (`HOKO_INTERNAL_SHARED_SECRET`) e recebe `{customer_id,document_id,document_version}`. Lista IDs pelo prefixo `{document_id}#v{version}#c` no namespace `cliente_<customer_id>`, faz fetch em lotes, confere os três campos de identidade de cada vetor e devolve apenas texto e proveniência dos chunks. Limite de 500 chunks produz erro explícito, sem retorno parcial. `services/strategicMaterialSourceClient.js` no Gateway recebe conta/cliente/material, consulta primeiro o manifesto escopado e só encaminha o `document_id` ali encontrado; confere identidade e prefixo da resposta. `strategicSourceCollector.js` usa esse contrato para montar as fontes que o coordenador envia ao workflow Observar. A configuração local de `HOKO_INTERNAL_SHARED_SECRET` nos dois serviços e `STRATEGIC_ANALYZE_BASE_URL` no Gateway foi realizada sem registrar o segredo. A comunicação Gateway → Analyze → Pinecone foi validada com identidade inexistente e retornou o 404 contratual, sem criar dados; retorno positivo e execução integrada permanecem pendentes.

| Capacidade proposta | Contrato a fechar antes de implementar |
|---|---|
| Início manual | **Implantado:** POST autenticado por Admin para cliente ativo, chave idempotente e resposta rápida com ID/estado, sem esperar LLM. Na V2.0 este é o único gatilho; Ativação, cron e CR encerrado não iniciam automaticamente. |
| Lista e detalhe | GET escopado por account/customer, ordenado por execução. Cada registro informa motivo do disparo, horário, estado geral e estados de Observar/Interpretar/Decidir. Uma execução concluída pode ter zero decisões. |
| Saídas | Observar e Interpretar preservados integralmente com referências e limitações; Decidir preserva itens individuais com vínculo aos fundamentos. A prévia na UI usa trechos dessas saídas existentes, não síntese gerada por outro agente. |
| Deliberação | Admin edita e aceita/recusa cada item separadamente. Aceite exige validade da meta informada pelo Admin e cria meta vigente; recusa permanece no histórico. Cada mutação precisa de versão/controle de concorrência e autoria. |
| Direção vigente | Gateway/RDS controla aceite e validade. Somente versão aprovada e não vencida é publicada/recuperável como direção vigente no RAG. Falha de publicação precisa de estado explícito e retry, sem declarar sucesso operacional prematuro. |
| Atenção | GET autorizado para sinais por cliente e para visão transversal do Admin; decisão pendente tem maior peso que achado importante. Equipe consulta metas aprovadas, sem receber saídas estratégicas privadas. |

As permissões `strategic:read` e `strategic:manage` e o tenant guard protegem execução, saídas e deliberação; a migration 1C as concedeu apenas aos papéis Admin existentes. A migration 1E criou `strategic:direction:read` e a concedeu aos papéis Admin e Equipe existentes; a criação de novas contas também inclui essa permissão no papel Equipe. O GET de metas estratégicas exige essa nova permissão, enquanto prorrogação continua exigindo `strategic:manage`. `page:analyses:view` e `analyses:run` permanecem legadas. Na V2.0, o início é exclusivamente manual e não aplica um segundo gate documental após o cliente estar ativo.

## 5. Entidades conceituais futuras

- `agency/account`, `customer`, `activation`, `strategic_execution`, `analysis_stage_output`, `strategic_objective`, `key_result`, `operational_cycle`, `routine_observation_run`, `decision_proposal`, `decision_deliberation`, `content_quality_review`, `cycle_evaluation`.
- Uma proposta a persistir requer vínculo com `account` e `customer`, escopo estratégico ou rotineiro, ciclo de origem quando rotineira e evidência. **Vigência rotineira não extrapola ciclo**. Estados conceituais na V2.0: pendente, aceita e expirada; descartar remove a proposta, sem estado/histórico persistido de descarte. Campos e nomes técnicos ainda dependem de contrato.
- Análise/etapas: `queued`, `running`, `completed`, `failed` (status finais definidos pelo contrato real); disponibilizar outputs intermediários concluídos.
- Separar **proposta da IA**, **deliberação humana**, **ação pretendida**, **evidência de execução** e **resultado observado**.
- IDs estáveis, UTC no banco e timezone explícito na UI; fontes citáveis; `schema_version` nos eventos e documentos; auditoria de ações humanas.

## 6. Conteúdo mínimo de cada contrato futuro

1. Endpoint, verbo, request, response, erros e transições de estado.
2. Autenticação, permissão, tenant, idempotência e impacto de cobrança.
3. Persistência/migration, integração n8n/Analyze e mecanismo de retry.
4. Estados de UI, compatibilidade V1 e evidência de teste ponta a ponta.
