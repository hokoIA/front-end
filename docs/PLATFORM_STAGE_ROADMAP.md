# Roteiro compartilhado de etapas da ho.ko AI.nalytics

**Estado:** mapa de sequência da V2. Não substitui decisões de produto, contratos específicos ou evidência de implementação. O status abaixo separa construção técnica de homologação humana.

| Etapa | Estado | Resultado verificável | Referência |
|---|---|---|---|
| 0 — Ativação | Implementada; homologação humana pendente | Cliente em preparação com materiais, mínimos, avaliação, autorização e exclusão controlada | `ACTIVATION_CROSS_STACK_PLAN.md` |
| 1 — Inteligência estratégica | Em construção | Persistência, leitura, workflows por etapa e deliberação implantados; início e primeira execução integrada pendentes | `STRATEGIC_INTELLIGENCE_DISCOVERY.md` |
| 2 — Planejamento estratégico | Integração inicial | Metas estratégicas aceitas já aparecem com metas legadas; publicação RAG, avisos e leitura para Equipe pendentes | `STRATEGIC_INTELLIGENCE_DISCOVERY.md` |
| 3 — Ciclo recorrente | Em homologação | Monitor mensal automático; decisões recorrentes não atravessam ciclos; primeira execução vazia concluída | `OPERATIONAL_CYCLE_PLAN.md` |
| 4 — Qualidade da entrega | Não iniciada | Verificação contextual na passagem de um card ao próximo responsável | `IMPLEMENTATION_PLAN.md` |
| 5 — Aprendizagem e histórico | Não iniciada | Avaliação de ciclo com evidências e limites, sem causalidade presumida | `IMPLEMENTATION_PLAN.md` |

## Critérios comuns de execução

- [ ] Intenção do usuário, fluxo e telas aprovados; alternativas e decisões abertas explícitas.
- [ ] Inventário de código, dados, schema e automações existentes com evidências.
- [ ] Contrato Front ↔ Gateway e Gateway ↔ n8n/Analyze, incluindo RBAC, tenant, erros, estados, versionamento e idempotência.
- [ ] Migrations aditivas, testes de isolamento, plano de rollback e atualização posterior de `schema.sql`. Preservar clientes legados sem backfill de status ou informações.
- [ ] Implementação por fatias e teste ponta a ponta antes de retirar mocks.
- [ ] Resultado, limitações e aprovação documentados antes de avançar o status.

Os checkboxes são critérios, não o status das etapas. O status oficial de cada fatia fica em seu plano específico.
