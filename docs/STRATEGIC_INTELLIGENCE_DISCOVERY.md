# Inteligência Estratégica V2 — plano executável

**Atualizado:** 2026-11-27  
**Estado:** experiência visual ativa em `/analises`, análise pontual V1 preservada em `/analises/legado`, início manual idempotente, leitura real em `/analises/execucoes`, deliberação individual e metas estratégicas no Planejamento implantadas. O coordenador OID e a publicação RAG estão habilitados somente no ambiente local, com filas vazias e sem execução realizada. Não existe disparo automático pós-Ativação nem cron na V2.0. Primeira execução integrada e homologação permanecem pendentes.  
**Controle:** marcar [x] somente após entrega e verificação. Este plano não altera automaticamente `PRODUCT_SOURCE_OF_TRUTH.md`, que exige aprovação explícita para edição. `schema.sql` descreve apenas o banco real após migrations aplicadas.

## Objetivo e percurso acordado

O Admin acompanha a inteligência macro do cliente ativo de modo contínuo. Cada execução preserva saídas separadas de **Observar**, **Interpretar** e **Decidir**; nem toda execução gera decisões. Ela pode ser iniciada quando o cliente se torna ativo, periodicamente, após a Aprendizagem de um CO encerrado ou manualmente pelo Admin. A frequência semanal foi exemplo, ainda não é cron definido. O CE não termina automaticamente ao encerrar um CO mensal.

- **Início da agência:** percepção de achados relevantes entre clientes; decisões pendentes com maior destaque.
- **Visão Geral do cliente:** sinal breve de atualização ou atenção.
- **Inteligência Estratégica:** atenção, partes das saídas mais recentes e histórico por execução, incluindo execuções sem decisão. Prévia é conteúdo existente, não resultado de agente de resumo.
- **Detalhe:** decisões pendentes primeiro, com acesso a Interpretar e Observar; sem decisão, começa por Observar. Saídas completas consultáveis separadamente.
- **Decidir:** o Admin edita, aceita ou recusa cada decisão. Original e versão adotada são distinguíveis. Recusa permanece no histórico, fora da direção vigente.
- **Planejamento Estratégico:** metas vigentes juntas independentemente da origem, OKRs e KPIs preservados. Aceite cria uma meta vigente imediatamente, com validade definida pelo Admin, sem prazo sugerido por IA. Vencimento a torna inativa; aviso antes do prazo e prorrogação manual. A equipe vê a direção aprovada, não as saídas estratégicas.
- **CO:** mensal, com Aprendizagem durável ao final para alimentar o CE. Não criar lista de todas as saídas rotineiras diárias nesta etapa. Nova direção estratégica orienta trabalho criado depois do aceite; não altera nem sinaliza pautas ou artes já criadas.

O menu atual diz **Análises Estratégicas**; **Inteligência Estratégica** é o nome de trabalho discutido. A tela V1 em `/analises` e `POST /api/analyze` são síncronos, exigem integração/período e não persistem execução. Não tratá-los como OIDEA V2. A Central de Decisões contextual permanece ligada ao CO.

## Checklist de execução

### E0 — produto e fronteiras

- [x] Discutir CE contínuo, CO mensal, saídas, deliberação, metas e percurso visual com o responsável.
- [ ] Validar formalmente diferenças com `PRODUCT_SOURCE_OF_TRUTH.md` e atualizá-lo apenas após aprovação explícita para essa edição.
- [x] Fechar cadência inicial, fonte mínima, falha parcial e entrada manual: V2.0 somente manual pelo Admin, sem novo gate documental depois de `active`, sem cron e com retomada da etapa falha.

### E1 — primeira entrega visual, preservando V1

- [x] Criar rota visual isolada `/analises/experiencia` com seleção do cliente, dados demonstrativos identificados, histórico e detalhe navegáveis.
- [x] Ativar a experiência contextual em `/analises` e preservar a análise pontual V1 em `/analises/legado`, sem alterar seu componente ou contrato.
- [x] Estruturar visualmente sem cliente, carregamento, sem execuções, processamento, execução sem decisão, atenção, falha e falta de permissão; validar em navegador ainda pendente.
- [x] Construir no exemplo histórico e detalhe com saídas separadas, prévias retiradas das próprias saídas de demonstração e ações de deliberação desabilitadas; dados reais permanecem pendentes em E3.
- [x] Organizar o detalhe demonstrativo com Decidir primeiro e acesso separado a Interpretar e Observar, sem presumir que toda execução gera decisão.
- [x] Representar visualmente execução concluída, em andamento e com falha parcial, preservando as saídas já disponíveis e distinguindo ausência de decisão.
- [x] Criar `/analises/execucoes` para leitura real de histórico e saídas do Gateway, isolada da demonstração e do fluxo V1. Sem registros, exibe estado vazio; validação visual em navegador ainda pendente.
- [x] Atualizar lista e detalhe enquanto a execução estiver em fila ou em andamento; preservar saídas já disponíveis e mostrar referências da etapa sem gerar texto adicional.
- [ ] Mostrar direção vigente em Planejamento e sinais breves em Visão Geral/Início quando houver fonte autorizada. Planejamento e sinais estratégicos reais estão implementados com RBAC; o item permanece aberto até homologação visual com registros reais.
- [x] Iniciar a hierarquia visual de Planejamento Estratégico com síntese da direção vigente baseada nas metas reais já carregadas, sem atribuir origem OIDEA inexistente.
- [x] Tornar vigência, encerramento, indicador principal e avaliação do período legíveis nas metas existentes, sem alterar o contrato legado `analysis_*`.
- [x] Concluir a organização visual do Planejamento existente, mantendo decisões pendentes fora da direção vigente e preservando o CRUD legado.
- [ ] Homologar desktop/mobile/teclado e regressão V1. A construção visual e a seleção contextual foram concluídas; validações executáveis permanecem pendentes por orientação do responsável.

### E2 — contrato e persistência

- [x] Conferir rotas de análise/metas, tenant guard e RBAC do Gateway, `/analyze/` do FastAPI e estrutura atual de `customer`/`goals` em `schema.sql`.
- [x] Avaliar compatibilidade de metas: a V1 exige plataforma e KPI, expira na leitura e oferece avaliação própria; a direção estratégica terá persistência distinta e apresentação conjunta no Planejamento, conforme `CONTRACTS_HANDOFF.md`.
- [x] Aplicar `migration_strategic_1a_executions.sql` para execuções e saídas por etapa; verificar catálogo e regenerar `schema.sql`. As tabelas foram criadas sem registros.
- [x] Aplicar `migration_strategic_1b_dispatch.sql`: lease, tentativas, retomada e uma execução ativa por cliente; regenerar `schema.sql` e validar claim/conclusão em transação revertida.
- [x] Implementar leitura paginada e detalhe de execução no Gateway, com `strategic:read`, cliente ativo e escopo de conta/cliente; consulta real a tabela vazia validada.
- [x] Ler instruções/código reais do Gateway, Analyze e n8n e o `schema.sql` antes de editar esses projetos.
- [x] Fechar endpoints para iniciar manualmente, listar, detalhar, consultar saídas e deliberar. Não há eventos automáticos de Ativação ou CO na V2.0.
- [x] Aplicar `migration_strategic_1c_decisions_goals.sql` para decisões, metas estratégicas, prorrogações e fila de publicação; verificar catálogo real e regenerar `schema.sql`.
- [x] Aplicar `migration_strategic_1d_direction_dispatch.sql` para lease/retry recuperável da publicação; verificar as colunas no catálogo real e regenerar `schema.sql`.
- [x] Implementar e habilitar localmente o coordenador técnico durável no Gateway, sem n8n/Python expostos ao browser. Ele chama um workflow por etapa, persiste cada saída e retoma falhas. A fila estava vazia e nenhuma execução foi disparada na habilitação.

### E3 — motor OIDEA estratégico

- [x] Inspecionar o OBS e TESTE-OBS locais: confirmar entrada por fonte, saída com referências e ausência de gatilho HTTP. Adapter de contrato puro no Gateway validado com testes; integração ainda pendente.
- [x] Inventariar o catálogo atual do n8n em `D:\n8n\database.sqlite`: o protótipo monolítico foi confirmado como arquivado e descontinuado; Observar, Interpretar e Decidir agora existem como subworkflows contratuais independentes e inativos.
- [x] Mapear fontes relacionais disponíveis e criar manifesto escopado no Gateway: materiais processados, metas V1 vigentes, metas estratégicas aceitas dentro da validade e disponibilidade de integrações. Métricas reais das plataformas ainda permanecem pendentes.
- [x] Verificar o namespace efetivo dos materiais da Ativação no workflow n8n e a diferença para o `/documents/list` legado do Analyze; documentar a recuperação correta antes de integrar.
- [x] Implementar contrato interno de recuperação por ID/versão no Analyze e cliente escopado no Gateway; validar comunicação autenticada até o Pinecone com retorno 404 para ID inexistente. Retorno positivo permanece pendente: havia zero materiais `processed` em 2026-11-25.
- [x] Reaproveitar e revisar o workflow independente **Observar** (`OBS-IA-OBSERVAR`), preservando fonte/referência e adicionando identidade de execução e webhook interno autenticado.
- [x] Construir e importar inativo o workflow independente **Interpretar** sobre as observações e o contexto autorizado, com evidências rastreáveis, hipóteses e limites explícitos. Execução integrada permanece pendente.
- [x] Construir e importar inativo o workflow independente **Decidir** como saída própria, podendo retornar zero decisões, sem aceite automático, KPI, meta ou prazo inventado. Execução integrada permanece pendente.
- [ ] Ligar os três workflows ao coordenador técnico seguro e idempotente do Gateway, preservando resultados parciais, erro e retomada por etapa. Código, URLs locais, webhooks e worker estão habilitados; a primeira execução real continua pendente e, por isso, o item não está concluído.
- [ ] Completar integração da experiência ao contrato real de início, decisões e deliberação. Início, leitura e deliberação estão integrados em `/analises/execucoes`; a primeira execução real permanece pendente.

### E4 — gatilhos, atenção e metas

- [ ] Permitir início exclusivamente manual e idempotente pelo Admin para cliente ativo. Contrato e interface estão implementados; não há enfileiramento pós-Ativação, cron ou disparo por encerramento de CO na V2.0. O item permanece aberto até a primeira execução real.
- [ ] Implantar recorrência após fechar cadência e incorporar Aprendizagem do CO encerrado sem misturar históricos.
- [ ] Expor atenção estratégica no Início/Visão Geral apenas a usuários autorizados. O endpoint multi-cliente, o guard `strategic:read` e as duas superfícies estão implementados; homologação com registros reais permanece pendente.
- [x] Persistir decisão original, ajuste, aceite/recusa e autoria; recusa consultável no histórico e controle otimista de versão nas mutações.
- [ ] Aceite cria meta com validade informada pelo Admin, sem alterar OKR/KPI; criação, vencimento na leitura, prorrogação manual e contagem visível até o fim da validade estão implantados. O item permanece aberto até homologação da experiência real.
- [ ] Publicar somente direção aprovada e vigente ao RAG; migration, claim/lease/retry e worker estão implementados, e o workflow autenticado foi importado/publicado no n8n local. A fila estava vazia e nenhuma direção foi publicada; falta a primeira validação com uma decisão real.
- [x] Separar autorização no Gateway: `strategic:read/manage` restringem execução, saídas e deliberação ao Admin; `strategic:direction:read` permite a Admin e Equipe consultar somente a direção aprovada, com prorrogação ainda protegida por `strategic:manage`.

### E5 — verificação e homologação

- [ ] Testar cliente ativo, múltiplos tenants, fontes parciais, execução sem decisão, edição/recusa/aceite e validade.
- [ ] Verificar regressão de Ativação, auth, billing, navegação, metas, Kanban e análise V1.
- [ ] Homologar com a agência usando saídas reais, corrigir UX, registrar migrations/`schema.sql` e marcar conclusão apenas depois disso.

## Estado técnico comprovado

- Front: `/analises` apresenta a experiência visual estratégica; `/analises/legado` preserva a geração pontual V1. `/analises/execucoes` lê saídas e decisões reais, permite aceite/recusa individual ao Admin e preserva original versus conteúdo adotado. O Planejamento reúne metas estratégicas e metas legadas sem fabricar plataforma ou KPI. Início e Visão Geral consomem a atenção estratégica real somente quando o RBAC permite.
- Gateway: `POST /api/analyze` legado continua síncrono. Início manual, execuções, detalhe, deliberação e metas estratégicas estão escopados por account/customer ativo, com `strategic:read` e `strategic:manage`. O coordenador serial está habilitado somente no `.env` local; a autorização da Ativação não cria execução. A publicação da direção possui fila, lease, retry e worker serial habilitado localmente. As filas estavam vazias e nenhum workflow foi executado nesta habilitação.
- Analyze: `/analyze/` retorna um único resultado e a recuperação interna de chunks permanece disponível. n8n: Observar, Interpretar, Decidir e Publicar Direção estão publicados como workflows independentes com webhook interno autenticado. Nenhuma execução integrada foi disparada. Banco: migrations 1A–1E aplicadas e `schema.sql` regenerado do catálogo real.
- A Aprendizagem do CO e o gate de qualidade do Kanban são entregas próprias. A direção estratégica e a validade da meta entram nelas por contratos, não por inferência de interface.
