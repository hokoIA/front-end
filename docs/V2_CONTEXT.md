# ho.ko AI.nalytics V2 — Contexto compartilhado do produto

**Edição:** 2026-11-09 · **Escopo:** BETA incremental · **Fonte:** decisões desta conversa, reuniões de 21/23/26/28-10 e 04-11, e leitura dos três repositórios recebidos. **Este documento é intenção de produto, não prova de código implementado.** Decisões aprovadas de produto e navegação estão em `docs/PRODUCT_SOURCE_OF_TRUTH.md`, que prevalece em caso de divergência.

## 1. Visão de produto

A ho.ko AI.nalytics evolui de uma plataforma que reúne clientes, integrações, dashboards, análises pontuais, metas e Kanban para uma **plataforma de gestão de estratégia e inteligência para agências**, que acompanha também a operação. O cliente final não é o usuário prioritário da BETA; a agência controla a rotina. A V2 **aproveita** login, contas/agências, cadastro de clientes, integrações/OAuth, métricas, banco PostgreSQL, documentos/RAG/Pinecone, análises e metas, Kanban e estrutura de UI já existentes. **Não reescrever a V1 do zero.**

## 2. Metodologia OIDEA — regra essencial

- **Observar:** extrair registros/fatos verificáveis dos insumos disponíveis, com fonte, período e referências. Não inferir causa, avaliar qualidade, prescrever nem comparar como conclusão durante a etapa de observação.
- **Interpretar:** relacionar fatos ao contexto, objetivos, regras e histórico; explicitar hipóteses, limitações e grau de suporte. **Correlação temporal não demonstra causalidade.**
- **Decidir:** gerar propostas justificadas. A IA propõe; **a agência delibera**. Proposta não equivale a decisão aprovada.
- **Executar:** trabalho da agência / Kanban e ações no negócio, não um agente que substitui o humano.
- **Aprender/Avaliar:** consolidar evidências, interpretações, decisões humanas, justificativas e resultados ao encerrar um ciclo. Se faltam dados para provar execução/impacto, declarar isso; não inventar efeitos.

O método não deve virar obrigatoriamente cinco telas no menu. **Separar artefatos metodológicos de jornadas do usuário.**

## 3. Ciclos e contextos de inteligência

### Ciclo Estratégico — CE (macro, independente do calendário recorrente)

Execução OIDEA disponível depois da Ativação e iniciada manualmente pelo Admin quando necessária, sem período estratégico fixo; pode durar horas ou dias. Na V2.0 não há cron nem disparo automático após Ativação ou encerramento do CR. A execução usa todo o contexto autorizado disponível, sem novo formulário de escopo ou gate documental. Observação, Interpretação e Decisões geram **saídas independentes consultáveis**. O formato da avaliação integrada será discutido após testes iniciais de produção interna da agência, com saídas reais. Decisões estratégicas sugeridas podem complementar ou revisar objetivos iniciais. A agência pode editar e aceitar/recusar propostas. Objetivos aprovados permanecem vigentes entre vários ciclos recorrentes; podem usar SMART + OKRs, até três KRs, responsáveis, prazos e custos quando aplicáveis. Não exigir aceite das propostas novas para preservar objetivos já definidos na Ativação.

### Ciclo Recorrente — CR (monitoramento mensal)

O Admin configura e inicia manualmente o primeiro CR do cliente; depois disso, competências mensais avançam automaticamente e sem sobreposição. **Não obrigar metas, quantidade de posts, pautas ou campanhas.** O planejamento de entregas ocorre no Kanban. O ciclo considera fontes autorizadas, dados das plataformas, regras e contexto pertinente quando disponíveis.

Observação e interpretação rotineiras podem ser diárias sem gerar uma decisão todo dia. Apenas quando necessário, Decidir produz uma ação **pontual/rápida dentro do próprio ciclo**. Na V2.0 não existe entidade de alerta, camada de urgência ou classificação adicional entre Interpretação e Decisão: toda decisão pendente já recebe atenção visual e é deliberada na Central de Decisões contextual. **Não exigir vínculo técnico a card, campanha ou publicação.** Decisões rotineiras não atravessam ciclos. Na V2.0, descartar uma decisão a remove sem persistir histórico de descarte. Evidências e deliberações aceitas pertinentes ao ciclo podem fundamentar a Aprendizagem.

### Ciclo Operacional — CO (evolução futura)

Nome reservado ao futuro fluxo de construção, revisão e correção de pautas, briefings e entregas. O CO poderá consumir contexto do CE e do CR, mas não faz parte do monitoramento mensal recorrente já implementado.

### Verificação de qualidade da entrega (dentro do Kanban)

Pauta, arte, legenda e outras entregas passam por verificação **contextual antes da transição para o próximo responsável**. A IA usa documentação, regras de governança, restrições, público/nicho, objetivos vigentes pertinentes. Aponta correções críticas ou opcionais; humano avalia e decide como prosseguir. **Isso NÃO é a mesma coisa que uma decisão global do ciclo.** Nunca colocar automaticamente proposta global no Kanban. Considerar limitações técnicas em análise de imagens/vídeos e falso positivo; não bloquear indefinidamente uma entrega por erro da IA.

## 4. Jornada de produto da BETA

1. Agência cria/seleciona cliente e conclui **Ativação** (briefing, documentos críticos, governança, responsáveis, objetivos iniciais, integrações), com gate de prontidão.
2. Ativação concluída disponibiliza a ação manual para iniciar o **OIDEA estratégico inicial**, aproveitando tudo o que já foi informado (sem repetir onboarding ou aplicar um segundo gate documental). Objetivos iniciais continuam válidos; propostas estratégicas são um adicional sujeito a deliberação.
3. Admin configura/inicia o primeiro ciclo recorrente; depois disso, competências mensais sem sobreposição avançam automaticamente para manter o monitoramento contínuo.
4. Agência executa o Kanban, com gate de qualidade nas transições; o OID recorrente executa automaticamente durante o mês e acompanha acontecimentos, resultados e sinais do período. Produção futura permanece no Kanban e entra no CR conforme o momento do acontecimento observado.
5. Situações relevantes aparecem no **Início transversal da agência**, e o profissional abre a Central de Decisões ou o ciclo do cliente para consultar fundamentos e deliberar. Nenhuma notificação deve bloquear o trabalho normal.
6. O encerramento mensal dispara a **Aprendizagem** como módulo posterior, consolidando evidências, entregas, métricas, deliberações pertinentes e limites de evidência. Falha nessa geração não bloqueia o início do mês seguinte e preserva os dados para retomada.
7. A Aprendizagem concluída é armazenada como documento durável no RAG e pode alimentar o próximo CE, **sem obrigar rodar automaticamente uma execução estratégica em todo encerramento**.

## 5. Distribuição de responsabilidades de interface

- **Início / agência:** saúde operacional e percepção transversal, com encaminhamento para o cliente correspondente sem deliberar fora de contexto.
- **Clientes / Ativação:** onboarding e prontidão dos dados; integrações e documentos.
- **Visão geral / cliente:** evolução do Dashboard atual, com dados, sinais e andamento do cliente selecionado.
- **Base de contexto / cliente:** documentos, regras, referências, validade e governança do cliente selecionado.
- **Análises estratégicas:** executar/acompanhar OIDEA assíncrono e consultar saídas independentes e relatório integrado.
- **Planejamento estratégico:** objetivos de Ativação e diretrizes aceitas da IA, metas/KRs editáveis e histórico de decisões.
- **Ciclos recorrentes:** configurar e acompanhar competências mensais e seu OID recorrente automático; metas estratégicas são contexto e focos mensais opcionais expiram no encerramento.
- **Central de decisões / cliente:** propostas pontuais do ciclo, fundamentos, vigência e deliberação contextual.
- **Kanban:** produção, responsáveis, movimentação, revisão de qualidade no próprio card.
- **Aprendizagem / cliente:** avaliação consolidada e histórico de ciclos encerrados.

## 6. Estratégia de desenvolvimento acordada

**Descoberta visual e integração por fatia:** preservar o Next existente, discutir a experiência, prototipar somente quando necessário e fechar o contrato antes de persistir dados. Cada fatia integra Gateway, banco, n8n/Analyze e frontend conforme sua necessidade, testa ponta a ponta e retira mocks antes de produção. Não iniciar migração geral de infraestrutura nem reconstrução completa dos serviços.

**Padrão visual:** minimalista corporativo, Montserrat, azul-marinho/cobalto/branco/cinza claro, sem estilo Bootstrap. O Figma anterior é referência de exploração, não contrato técnico definitivo; valide com o desenho mais recente da equipe.

## 7. Estado do n8n

**Construídos/testados com simulações:** `ATV-ENT-ARQUIVO | Entrada de Arquivos`; `ATV-IA-DOCUMENTOS | Definir Documentos Obrigatórios`; `ATV-CTL-ATIVACAO | Controle da Ativação`; `OBS-IA-OBSERVAR | Observação de Fonte` e `TESTE-OBS | Observação`. O workflow OBS normaliza fonte/referências, chama modelo para extrair observações atômicas, organiza/valida referências e emite observações. Cenários testados: fatos de posts, períodos distintos sem comparação indevida, causalidade não inventada e separação de opinião/fato.

**Ativação integrada localmente:** a entrada autenticada de materiais e os workflows existentes de documentos adicionais/controle foram adaptados e testados com Gateway, Analyze e Pinecone. O limite atual é o transporte não durável para execuções longas; detalhes em `docs/ACTIVATION_N8N_ASSUMED_CONTRACT.md` e no contrato 0D.

**Ainda não implementado como V2 integrada:** orquestrador OIDEA estratégico completo, Interpretação, propostas de Decisão, acompanhamento rotineiro, gate de qualidade e aprendizagem de ciclos. O n8n permanece local durante a construção.

Em 2026-11-16 foi recebido um pacote de documentação, diagrama e testes parciais de Ativação, preservado em `docs/references/activation/2026-11-16-pacote/`. Ele não inclui os exports JSON nativos. A lista vazia do teste bruto de documentos adicionais é uma resposta válida daquela execução; o resumo relata outra saída com cinco itens, cuja execução não consta no arquivo. Não usar o pacote como comprovação de integração ponta a ponta.

## 8. Regras operacionais para todos os agentes

- Investigar o código antes de tocar: `git status`, estrutura, rotas, schemas e testes. Não presumir que algo existe porque está no Figma ou neste documento.
- Não quebrar autenticação, isolamento entre `account`/`customer`, integração OAuth por cliente, cobrança Stripe ou páginas legadas; mudanças de contrato são coordenadas.
- `account` é o tenant/agência; `customer` é o cliente atendido. Nunca confiar em `id_customer` vindo do browser ou do n8n sem autorização.
- O Gateway é a entrada de confiança para autenticação, autorização e persistência operacional. FastAPI não recebe autorização automaticamente porque Gateway chamou; proteger chamadas internas/callbacks.
- Não enviar tokens OAuth, dados confidenciais e segredos ao prompt sem política de minimização. Usar Secrets/env, observabilidade sem conteúdo sensível.
- Dados simulados devem ficar claramente marcados e substituíveis; nunca aparentar resultados reais de IA ou métricas quando mockados.
- Entregar um incremento funcional por vez com mudança, arquivos, teste, risco, dependência e handoff aos outros agentes.
