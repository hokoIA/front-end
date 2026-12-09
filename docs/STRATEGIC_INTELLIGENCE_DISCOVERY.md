# Inteligência Estratégica V2 — plano executável

**Atualizado:** 2026-11-30

**Estado:** experiência real consolidada em `/analises`, sem demonstração ou tela pontual legada, com início manual idempotente, histórico, saídas por etapa, deliberação individual e metas estratégicas no Planejamento. O n8n 2.40.5 está hospedado na AWS e disponível por HTTPS, com dados e credenciais migrados do ambiente local; o responsável informou ter configurado no Render as URLs, o segredo rotacionado e os workers do Gateway. A primeira execução integrada em produção e a homologação funcional permanecem pendentes. Não existe disparo automático pós-Ativação nem cron na V2.0.
**Controle:** marcar [x] somente após entrega e verificação. Este plano não altera automaticamente `PRODUCT_SOURCE_OF_TRUTH.md`, que exige aprovação explícita para edição. `schema.sql` descreve apenas o banco real após migrations aplicadas.

## Objetivo e percurso acordado

O Admin acompanha a inteligência macro do cliente ativo de modo contínuo. Cada execução preserva saídas separadas de **Observar**, **Interpretar** e **Decidir**; nem toda execução gera decisões. Na V2.0, toda execução é iniciada manualmente pelo Admin. Recorrência e uso automático da Aprendizagem de um CO encerrado são evoluções posteriores, não pendências desta versão. O CE não termina automaticamente ao encerrar um CO mensal.

- **Início da agência:** percepção de achados relevantes entre clientes; decisões pendentes com maior destaque.
- **Visão Geral do cliente:** sinal breve de atualização ou atenção.
- **Inteligência Estratégica:** atenção, partes das saídas mais recentes e histórico por execução, incluindo execuções sem decisão. Prévia é conteúdo existente, não resultado de agente de resumo.
- **Detalhe:** decisões pendentes primeiro, com acesso a Interpretar e Observar; sem decisão, começa por Observar. Saídas completas consultáveis separadamente.
- **Decidir:** o Admin edita, aceita ou recusa cada decisão. Original e versão adotada são distinguíveis. Recusa permanece no histórico, fora da direção vigente.
- **Planejamento Estratégico:** metas vigentes juntas independentemente da origem, OKRs e KPIs preservados. Aceite cria uma meta vigente imediatamente, com validade definida pelo Admin, sem prazo sugerido por IA. Vencimento a torna inativa; aviso antes do prazo e prorrogação manual. A equipe vê a direção aprovada, não as saídas estratégicas.
- **CO:** mensal, com Aprendizagem durável ao final para alimentar o CE. Não criar lista de todas as saídas rotineiras diárias nesta etapa. Nova direção estratégica orienta trabalho criado depois do aceite; não altera nem sinaliza pautas ou artes já criadas.

O menu atual diz **Análises Estratégicas**; **Inteligência Estratégica** é o nome de trabalho discutido. A jornada real está em `/analises`. O endpoint síncrono `POST /api/analyze` não representa o OIDEA V2 e não possui mais uma tela própria nesta jornada. A Central de Decisões contextual permanece ligada ao CO.

## Checklist de execução

### E0 — produto e fronteiras

- [x] Discutir CE contínuo, CO mensal, saídas, deliberação, metas e percurso visual com o responsável.
- [x] Reconciliar o plano com `PRODUCT_SOURCE_OF_TRUTH.md`: V2.0 manual pelo Admin, sem cron ou gatilho automático pós-Ativação/CO. Nenhuma mudança adicional de produto foi necessária nesta revisão.
- [x] Fechar cadência inicial, fonte mínima, falha parcial e entrada manual: V2.0 somente manual pelo Admin, sem novo gate documental depois de `active`, sem cron e com retomada da etapa falha.

### E1 — primeira entrega visual, preservando V1

- [x] Criar rota visual isolada `/analises/experiencia` com seleção do cliente, dados demonstrativos identificados, histórico e detalhe navegáveis.
- [x] Ativar inicialmente a experiência contextual em `/analises`; a preservação transitória da tela pontual V1 foi encerrada na consolidação posterior.
- [x] Estruturar visualmente sem cliente, carregamento, sem execuções, processamento, execução sem decisão, atenção, falha e falta de permissão; validar em navegador ainda pendente.
- [x] Construir no exemplo histórico e detalhe com saídas separadas, prévias retiradas das próprias saídas de demonstração e ações de deliberação desabilitadas; dados reais permanecem pendentes em E3.
- [x] Organizar o detalhe demonstrativo com Decidir primeiro e acesso separado a Interpretar e Observar, sem presumir que toda execução gera decisão.
- [x] Representar visualmente execução concluída, em andamento e com falha parcial, preservando as saídas já disponíveis e distinguindo ausência de decisão.
- [x] Criar inicialmente a leitura real em rota isolada e, após validação do percurso, consolidá-la em `/analises`; sem registros, a experiência real exibe estado vazio.
- [x] Atualizar lista e detalhe enquanto a execução estiver em fila ou em andamento; preservar saídas já disponíveis e mostrar referências da etapa sem gerar texto adicional.
- [x] Mostrar direção vigente em Planejamento e sinais breves em Visão Geral/Início quando houver fonte autorizada, com RBAC; experiência aprovada pelo responsável.
- [x] Iniciar a hierarquia visual de Planejamento Estratégico com síntese da direção vigente baseada nas metas reais já carregadas, sem atribuir origem OIDEA inexistente.
- [x] Tornar vigência, encerramento, indicador principal e avaliação do período legíveis nas metas existentes, sem alterar o contrato legado `analysis_*`.
- [x] Concluir a organização visual do Planejamento existente, mantendo decisões pendentes fora da direção vigente e preservando o CRUD legado.
- [x] Homologar a experiência construída e a regressão visual da V1 conforme validação informada pelo responsável. Testes automatizados continuam fora desta etapa por orientação dele.
- [x] Consolidar a experiência real em `/analises`, remover a UI demonstrativa e a tela pontual legada e redirecionar as URLs antigas para a entrada vigente.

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
- [x] Mapear fontes relacionais disponíveis e criar manifesto escopado no Gateway: materiais processados, metas V1 vigentes, metas estratégicas aceitas dentro da validade e disponibilidade de integrações.
- [x] Incorporar ao Observar as métricas reais já persistidas de Facebook, Instagram, Google Analytics e LinkedIn, sem chamada externa durante a execução, sem período estratégico fixo e com limitações metodológicas explícitas. A primeira execução com esses dados permanece pendente.
- [x] Reutilizar documentos legados da Base de Contexto como fontes do Observar, buscando os namespaces de membros ativos da mesma conta e validando identidade de conta/cliente antes de devolver conteúdo. Materiais novos da Ativação permanecem no namespace e contrato próprios.
- [x] Verificar o namespace efetivo dos materiais da Ativação no workflow n8n e a diferença para o `/documents/list` legado do Analyze; documentar a recuperação correta antes de integrar.
- [x] Implementar contrato interno de recuperação por ID/versão no Analyze e cliente escopado no Gateway; validar comunicação autenticada até o Pinecone com retorno 404 para ID inexistente. Retorno positivo permanece pendente: havia zero materiais `processed` em 2026-11-25.
- [x] Reaproveitar e revisar o workflow independente **Observar** (`OBS-IA-OBSERVAR`), preservando fonte/referência e adicionando identidade de execução e webhook interno autenticado.
- [x] Construir e importar inativo o workflow independente **Interpretar** sobre as observações e o contexto autorizado, com evidências rastreáveis, hipóteses e limites explícitos. Execução integrada permanece pendente.
- [x] Construir e importar inativo o workflow independente **Decidir** como saída própria, podendo retornar zero decisões, sem aceite automático, KPI, meta ou prazo inventado. Execução integrada permanece pendente.
- [x] Ligar os três workflows ao coordenador técnico seguro e idempotente do Gateway, preservando resultados parciais, erro e retomada por etapa. O n8n foi implantado na AWS em instância única, com HTTPS e dados persistentes; a primeira execução integrada permanece pendente.
- [x] Integrar a experiência aos contratos reais de início, decisões e deliberação em `/analises`; experiência aprovada pelo responsável.

### E4 — gatilhos, atenção e metas

- [x] Permitir início exclusivamente manual e idempotente pelo Admin para cliente ativo. Não há enfileiramento pós-Ativação, cron ou disparo por encerramento de CO na V2.0.
- [x] Manter recorrência e incorporação automática da Aprendizagem do CO fora da V2.0, preservando somente o início manual aprovado.
- [x] Expor atenção estratégica no Início/Visão Geral apenas a usuários autorizados; endpoint, guard e superfícies foram implantados e aprovados pelo responsável.
- [x] Persistir decisão original, ajuste, aceite/recusa e autoria; recusa consultável no histórico e controle otimista de versão nas mutações.
- [x] Aceite cria meta com validade informada pelo Admin, sem alterar OKR/KPI; criação, vencimento na leitura, prorrogação manual e contagem visível até o fim da validade estão implantados e aprovados.
- [x] Implementar publicação somente da direção aprovada e vigente ao RAG, com claim/lease/retry e workflow autenticado. O endpoint está hospedado no n8n da AWS; a primeira publicação real permanece pendente.
- [x] Separar autorização no Gateway: `strategic:read/manage` restringem execução, saídas e deliberação ao Admin; `strategic:direction:read` permite a Admin e Equipe consultar somente a direção aprovada, com prorrogação ainda protegida por `strategic:manage`.

### E5 — verificação e homologação

- [ ] Testar cliente ativo, múltiplos tenants, fontes parciais, execução sem decisão, edição/recusa/aceite e validade.
- [x] Registrar a aprovação do responsável para os fluxos e regressões visuais sob sua validação. Testes automatizados não foram executados por orientação explícita.
- [ ] Homologar com a agência usando saídas reais, corrigir UX, registrar migrations/`schema.sql` e marcar conclusão apenas depois disso.

## Estado técnico comprovado

- Front: `/analises` inicia e consulta execuções reais, lê saídas e decisões, permite aceite/recusa individual ao Admin e preserva original versus conteúdo adotado. As URLs estratégicas antigas apenas redirecionam para essa entrada. O Planejamento reúne metas estratégicas e metas legadas sem fabricar plataforma ou KPI. Início e Visão Geral consomem a atenção estratégica real somente quando o RBAC permite.
- Gateway: `POST /api/analyze` legado continua síncrono. Início manual, execuções, detalhe, deliberação e metas estratégicas estão escopados por account/customer ativo, com `strategic:read` e `strategic:manage`. A autorização da Ativação não cria execução. O coletor envia ao Observar materiais processados, direção/metas, disponibilidade das integrações e métricas persistidas agregadas por plataforma, sem consumir APIs externas durante a execução. A publicação da direção possui fila, lease, retry e worker serial. Em 2026-11-30, o responsável informou ter replicado no Render as URLs HTTPS, o segredo rotacionado e os dois flags de worker; essa configuração ainda não foi comprovada por execução funcional.
- Analyze: `/analyze/` retorna um único resultado e a recuperação interna de chunks permanece disponível. n8n: Observar, Interpretar, Decidir e Publicar Direção estão publicados como workflows independentes com webhook interno autenticado. O motor foi migrado para uma EC2 em `us-east-1`, usa n8n 2.40.5 e Caddy 2.10.2, responde `200` em `https://n8n.hokoainalytics.com/healthz` e possui snapshot final criptografado. O n8n local está parado. Nenhuma execução integrada foi disparada. Banco: migrations 1A–1E aplicadas e `schema.sql` regenerado do catálogo real.
- A Aprendizagem do CO e o gate de qualidade do Kanban são entregas próprias. A direção estratégica e a validade da meta entram nelas por contratos, não por inferência de interface.
