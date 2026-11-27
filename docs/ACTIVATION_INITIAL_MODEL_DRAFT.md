# Ativação — modelo inicial de 2026-11-16 (histórico)

Este documento registra a hipótese que antecedeu a implementação. Não é contrato vigente.

## Hipóteses preservadas

- Novo cliente inicia como `activating`; legados `active`/`inactive` não sofrem backfill.
- Admin recebe `activation:manage`; Equipe não opera Ativação na BETA.
- Estado da avaliação é separado de `customer.status`.
- Material pode cobrir vários requisitos; cobertura não depende da quantidade de arquivos.
- Admin pode autorizar após avaliação com limitações, sem justificativa obrigatória.
- Exclusão definitiva aplica-se somente a cliente ainda Em Ativação.

## O que foi substituído

A hipótese inicial de dois assuntos mínimos não está vigente. O catálogo aplicado é a revisão 1 de seis requisitos em `ACTIVATION_REQUIREMENT_CATALOG_V1.md`.

O contrato assumido de n8n foi confrontado com a implementação local; diferenças e limites estão em `ACTIVATION_N8N_ASSUMED_CONTRACT.md` e nos contratos 0C/0D.

Para estado atual, usar `ACTIVATION_CROSS_STACK_PLAN.md`; para estrutura do banco, usar `D:\hoko\Hoko-Backend\schema.sql`.
