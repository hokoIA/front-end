# Decisões abertas da V2

Este arquivo contém somente questões que ainda exigem decisão do responsável do produto. Decisões aprovadas pertencem a `PRODUCT_SOURCE_OF_TRUTH.md`; execução e evidências pertencem aos planos específicos. Anotações de reunião e referências históricas não alteram nenhuma dessas fontes.

## Inteligência Estratégica — discussão atual

O percurso discutido e o checklist de execução estão em `STRATEGIC_INTELLIGENCE_DISCOVERY.md`. As decisões de UX tomadas na conversa não comprovam endpoint, migration ou workflow implantado.

| ID | Decisão necessária | Direção em discussão |
|---|---|---|
| S04 | Como preservar a execução pontual da V1 na transição? | Tela e endpoint antigos permanecem funcionais até homologação da nova experiência. |

## Assuntos deliberadamente adiados

- Reorganização estrutural de Clientes & Integrações e Equipe: avaliar na V2.1.
- Formato final de dashboards e avaliação: decidir após testes internos com saídas reais.
- Links externos, Trello/Google Workspace e produção autônoma por agentes: fora da V2.0.
- Período/frequência estratégica fixa: não adotar na V2.0.

## Encerrado e onde consultar

- Decisões D01–D12 e regras de Ativação aprovadas: `PRODUCT_SOURCE_OF_TRUTH.md`.
- Decisões S01–S03: execução estratégica somente manual pelo Admin na V2.0, sem novo gate documental, cron ou disparo automático; contrato em `CONTRACTS_HANDOFF.md`.
- Decisão S05: `strategic:read/manage` permanecem exclusivos do Admin; `strategic:direction:read` permite à Equipe consultar somente a direção aprovada no Planejamento.
- Implementação e pendências de homologação da Ativação: `ACTIVATION_CROSS_STACK_PLAN.md`.
- Contratos implantados da Ativação: `ACTIVATION_0B_GATEWAY_HANDOFF.md`, `ACTIVATION_0C_MATERIAL_CONTRACT.md`, `ACTIVATION_0D_EVALUATION_CONTRACT.md` e `ACTIVATION_0E_CLEANUP_CONTRACT.md`.
- Evidência de origem: `references/`; não usar como especificação vigente.
