# Ativação — catálogo de requisitos mínimos, revisão 1

**Estado:** revisão técnica aplicada em 2026-11-20 para o teste interno da V2.0. Este catálogo é versionado e ajustável; não substitui `PRODUCT_SOURCE_OF_TRUTH.md` nem transforma toda a matriz de referência em bloqueio de sistema.

## Fonte e critério de consolidação

A fonte recebida foi `OIDEA _ Fase 0 — Matriz de critérios de aprovação.xlsx`. A aba `Fase 0` contém 121 registros classificados como `Crítico`, mas eles misturam itens completos, perguntas, responsabilidades, condições, informações repetidas nos gates e artefatos verificáveis.

Para não criar um checklist de 121 linhas redundantes, a revisão 1 usa os seis registros críticos que a própria matriz consolida como **Módulos do dossiê** (`Fase 0!A277:D288`). Eles também resumem os gates críticos Comercial, Governança, Informação, Operação e Contexto (`Fase 0!A290:D309`). Itens `Necessário` e `Desejável` continuam como referência de qualidade, sem bloquear o gate mínimo desta revisão.

## Revisão 1 aplicada

| Código estável | Rótulo | Cobertura esperada |
|---|---|---|
| `handoff_comercial` | Handoff comercial | Contexto da contratação, expectativas, decisores, promessas e escopo contratado. |
| `governanca_responsaveis` | Governança e responsáveis | Pessoas, papéis, autoridade de decisão, interlocução e regras de aprovação. |
| `escopo_fronteiras` | Escopo e fronteiras | Incluído, responsabilidade interna do cliente e fora do trabalho contratado. |
| `fontes_acessos` | Fontes e acessos | Fontes existentes, acessos prioritários, responsáveis e limitações. |
| `objetivos_iniciais` | Objetivos iniciais | Objetivos declarados, ainda tratados como hipóteses para a inteligência estratégica. |
| `riscos_limitacoes` | Riscos e limitações | Riscos iniciais, restrições, lacunas de dados e limitações relevantes. |

## Regras operacionais

- Um material processado pode cobrir nenhum, um ou vários requisitos.
- Arquivo, texto ou ata são formas de entrada; o requisito descreve conteúdo, não quantidade ou formato de arquivos.
- A indicação manual vincula um requisito a um material processado e exige uma referência verificável ao trecho.
- Cobertura automática só é persistida com código vigente, evidência explícita e confiança mínima de `0,85`; a integração foi validada localmente em 2026-11-20.
- A avaliação geral da Ativação permanece uma etapa posterior. Cobrir os seis mínimos não ativa o cliente automaticamente.
- Alterar o conteúdo dos mínimos cria nova revisão; não sobrescrever semanticamente uma revisão já utilizada.

## Implementação

- Migration de dados: `D:\hoko\Hoko-Backend\scripts\migration_activation_0d_requirement_catalog.sql`.
- Catálogo relacional: `activation_requirement_revision` e `activation_requirement`.
- Cobertura por material: `activation_material_coverage` com fonte `manual` ou `automatic`.
- A interface calcula a situação visual a partir da revisão corrente e das coberturas retornadas pelo Gateway.
