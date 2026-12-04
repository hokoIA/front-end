# front-end-main — índice documental da V2

Leia primeiro `../AGENTS.md`. Este arquivo é o ponto de entrada; ele organiza os documentos existentes, mas não substitui suas fontes.

## Ordem de autoridade

1. [`PRODUCT_SOURCE_OF_TRUTH.md`](PRODUCT_SOURCE_OF_TRUTH.md) — decisões de produto e design aprovadas. Só muda com aprovação explícita do responsável.
2. [`V2_CONTEXT.md`](V2_CONTEXT.md) — contexto, limites e linguagem compartilhada da V2.
3. Código executável, contratos implantados e `D:\hoko\Hoko-Backend\schema.sql` — comportamento e estrutura técnica reais.
4. Planos, descobertas e decisões abertas — intenção e trabalho futuro; não provam implementação.
5. [`references/`](references/) e documentos marcados como históricos — evidência de origem, não regra vigente.

## Leitura por necessidade

| Necessidade | Documento |
|---|---|
| Entender o código atual | [`CODEBASE_MAP.md`](CODEBASE_MAP.md) |
| Ver a sequência de construção | [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) e [`PLATFORM_STAGE_ROADMAP.md`](PLATFORM_STAGE_ROADMAP.md) |
| Conferir contratos implantados e propostas | [`CONTRACTS_HANDOFF.md`](CONTRACTS_HANDOFF.md) |
| Consultar decisões ainda não aprovadas | [`DECISIONS_OPEN.md`](DECISIONS_OPEN.md) |
| Operar segundo as regras compartilhadas | [`PLATFORM_GOVERNANCE_DRAFT.md`](PLATFORM_GOVERNANCE_DRAFT.md), respeitando o status de proposta de cada seção |

## Estado atual

- **Etapa 0 — Ativação:** implementada no código e validada por smokes locais; aguarda homologação humana em produção. Estado consolidado em [`ACTIVATION_CROSS_STACK_PLAN.md`](ACTIVATION_CROSS_STACK_PLAN.md).
- **Etapa em andamento:** Inteligência Estratégica. Início manual idempotente, leitura, deliberação, metas aceitas, atenção estratégica no Início/Visão Geral, materiais da Ativação, Base de Contexto legada, fontes métricas persistidas e publicação recuperável da direção estão implantados. A experiência foi aprovada pelo responsável. O n8n está hospedado na AWS e o responsável informou ter configurado no Render os contratos do Gateway; primeira execução integrada e homologação funcional permanecem pendentes. Não existe disparo automático pós-Ativação nem cron na V2.0. Estado detalhado em [`STRATEGIC_INTELLIGENCE_DISCOVERY.md`](STRATEGIC_INTELLIGENCE_DISCOVERY.md).
- **Banco:** migrations 0B–0E da Ativação e 1A–1E da Inteligência Estratégica foram aplicadas; o snapshot canônico é `D:\hoko\Hoko-Backend\schema.sql`.

**Regra:** documentação não muda runtime, não transforma proposta em API e não substitui verificação em código, banco ou teste.
