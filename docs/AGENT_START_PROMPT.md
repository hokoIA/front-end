# Inicialização do agente da V2

Use este arquivo apenas como orientação de entrada. A missão atual sempre é o pedido explícito do responsável, não um roadmap automático.

## Antes de agir

1. Leia `../AGENTS.md` e `PROJECT.md`.
2. Leia `PRODUCT_SOURCE_OF_TRUTH.md` e não o altere sem aprovação explícita.
3. Consulte `CODEBASE_MAP.md`, `CONTRACTS_HANDOFF.md`, `IMPLEMENTATION_PLAN.md` e o plano específico da etapa.
4. Inspecione código, banco e contratos reais antes de editar qualquer repositório.

## Estado de trabalho

- Etapa 0 — Ativação: homologada em produção pelo responsável.
- Ciclo Estratégico (CE): homologado em produção pelo responsável em 12/12/2026, com execução real de Observar, Interpretar e Decidir, persistência das saídas, leitura/deliberação e metas aceitas no Planejamento. Não existe disparo automático pós-Ativação nem cron na V2.0.
- Ciclo Recorrente (CR): monitor mensal automático controlado por `OPERATIONAL_CYCLE_PLAN.md`. A primeira execução diária automática foi concluída em 15/12/2026, sem fontes disponíveis, decisões ou falhas. O fechamento mensal e a Aprendizagem estão implementados, mas ainda dependem de homologação com um ciclo real encerrado.
- Ciclo Operacional (CO): nome reservado ao futuro fluxo de construção, revisão e correção de pautas, briefings e entregas; não confundir com o CR.
- O mesmo agente pode atuar em Frontend, Gateway, Analyze e n8n durante a construção da V2, respeitando as instruções de cada repositório.

## Regras essenciais

- Evoluir por fatias integradas, preservando V1, auth, RBAC, tenant, billing e contratos existentes.
- Browser chama o Gateway; segredos, n8n e serviços internos não são expostos ao frontend.
- Migration aplicada exige registro e regeneração de `D:\hoko\Hoko-Backend\schema.sql` a partir do catálogo real.
- Proposta, mock, ata ou documentação não comprovam implementação.
- Mudanças de produto, jornada, navegação e UX são discutidas e aprovadas antes do código.
- Toda entrega final segue: **O QUE FOI FEITO**, **MIGRATIONS/STATUS DO BANCO** quando houver novidade e **PRÓXIMAS ETAPAS**.
