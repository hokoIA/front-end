# Plano de implementação do Frontend — sequência de áreas

**Execução atual:** Ativação e Ciclo Estratégico (CE) foram homologados em produção pelo responsável. `/analises` é a entrada única da experiência estratégica real, com execução manual de Observar, Interpretar e Decidir, persistência das saídas, deliberação e metas aceitas no Planejamento. Não há disparo automático pós-Ativação nem cron estratégico na V2.0. O foco atual é F06, Ciclo Recorrente (CR) mensal; seu contrato e checklist são controlados por `OPERATIONAL_CYCLE_PLAN.md`. Ciclo Operacional (CO) designa o futuro fluxo de pautas, briefings e entregas. A Etapa 0 permanece registrada em `ACTIVATION_CROSS_STACK_PLAN.md` e o CE em `STRATEGIC_INTELLIGENCE_DISCOVERY.md`.

**Estratégia:** descoberta visual quando necessária e entrega por fatias integradas. O mesmo agente preserva a UI existente, fecha o contrato compartilhado, implementa as camadas necessárias e remove mocks somente após teste integrado. Não refazer login, RBAC, Kanban ou CSS base por preferência estética.

| Ordem | Estado | Entrega de Front | Aceite principal |
|---|---|---|---|
| F00 | Concluída | Baseline e inventário | Código e dependências mapeados |
| F01 | Concluída | Shell, navegação e separação agência/cliente | Contextos compreensíveis sem quebrar fluxos V1 |
| F02 | Homologada em produção | Ativação dentro de Clientes | Dados reais, estados completos, RBAC/tenant e retomada |
| F03 | Homologada em produção | Iniciar, acompanhar e retomar execução estratégica | Não presumir duração, período ou resultado imediato |
| F04 | Homologada em produção | Saídas Observar/Interpretar/Decidir | Etapas independentes, decisões com maior peso e evidências legíveis |
| F05 | Homologada em produção | Direção vigente, objetivos e KRs | Decisão ainda não deliberada não equivale a meta vigente |
| F06 | Modelo aprovado; contrato técnico e revisão visual em andamento | Monitorar competências mensais com OID rotineiro automático | Produção no Kanban; metas estratégicas como contexto; focos mensais opcionais |
| F07 | Visual contextual concluída; sinal transversal e integração pendentes | Decisões contextuais e percepção transversal | Relevância sem interrupção obrigatória |
| F08 | Visual concluída; transição e integração pendentes | Gate de qualidade no Kanban | Usuário mantém controle da transição |
| F09 | Visual concluída; integração pendente | Aprendizagem, encerramento e histórico | Decisões rotineiras não atravessam ciclos |
| F10 | Visual concluída; integração e homologação pendentes | Consistência, acessibilidade e retirada de mocks | Integrações verificadas antes de produção |

## Convenções de implementação

- Página em `app/(app)/.../page.tsx`; composição em `features/<dominio>/`; chamadas em `lib/api/`, hooks em `hooks/api/`, tipos em `lib/types/`; navegação em `lib/navigation.ts`.
- Manter `httpJson/httpFetch` e `credentials: 'include'` com JWT cookie; não introduzir tokens em `localStorage`. API n8n só através de Backend Geral.
- Cliente selecionado é contexto de detalhe, não filtro compulsório para hub transversal. Não usar mock de outro tenant no lugar de dados reais; mocks isolados em `features/<dominio>/mocks/` e marcados.
- Reusar `components/ui` e tokens `--hk-*`; Montserrat já carregada em `app/layout.tsx`; design corporativo em azul.
- Em cada tela cobrir: sem clientes, sem integração, sem contexto, carregando, processamento demorado, erro técnico, permissão insuficiente, não há propostas, resultados parciais, ciclo encerrado.
- Não modificar contratos de análise antiga para fingir suporte a OIDEA. Criar novos tipos de execução e novos hooks quando necessário.

Detalhes técnicos, contratos e checklists não devem ser repetidos aqui: pertencem ao plano específico da etapa.
