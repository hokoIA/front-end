# Inicialização do agente da V2

Use este arquivo apenas como orientação de entrada. A missão atual sempre é o pedido explícito do responsável, não um roadmap automático.

## Antes de agir

1. Leia `../AGENTS.md` e `PROJECT.md`.
2. Leia `PRODUCT_SOURCE_OF_TRUTH.md` e não o altere sem aprovação explícita.
3. Consulte `CODEBASE_MAP.md`, `CONTRACTS_HANDOFF.md`, `IMPLEMENTATION_PLAN.md` e o plano específico da etapa.
4. Inspecione código, banco e contratos reais antes de editar qualquer repositório.

## Estado de trabalho

- Etapa 0 — Ativação: código implementado; homologação humana pendente em `ACTIVATION_CROSS_STACK_PLAN.md`.
- Inteligência Estratégica: bloco visual F03–F10 construído e experiência real consolidada em `/analises`, sem UI demonstrativa ou tela pontual legada; leitura/deliberação reais e metas aceitas no Planejamento. O início manual idempotente pelo Admin e o coordenador OID estão implementados; não existe disparo automático pós-Ativação nem cron na V2.0. Primeira execução integrada e homologação permanecem pendentes. Seguir `STRATEGIC_INTELLIGENCE_DISCOVERY.md` sem reabrir o desenho visual concluído por padrão.
- O mesmo agente pode atuar em Frontend, Gateway, Analyze e n8n durante a construção da V2, respeitando as instruções de cada repositório.

## Regras essenciais

- Evoluir por fatias integradas, preservando V1, auth, RBAC, tenant, billing e contratos existentes.
- Browser chama o Gateway; segredos, n8n e serviços internos não são expostos ao frontend.
- Migration aplicada exige registro e regeneração de `D:\hoko\Hoko-Backend\schema.sql` a partir do catálogo real.
- Proposta, mock, ata ou documentação não comprovam implementação.
- Mudanças de produto, jornada, navegação e UX são discutidas e aprovadas antes do código.
- Toda entrega final segue: **O QUE FOI FEITO**, **MIGRATIONS/STATUS DO BANCO** quando houver novidade e **PRÓXIMAS ETAPAS**.
