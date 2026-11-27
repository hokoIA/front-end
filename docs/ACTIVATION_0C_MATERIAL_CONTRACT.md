# Ativação 0C — materiais, requisitos e cobertura

**Revisão:** 1.0.0 · **Estado:** implantado e validado localmente; homologação visual e callbacks OAuth reais pendentes.

## Fronteira

1. O browser envia arquivo, texto ou ata ao Gateway autenticado.
2. O Gateway valida `activation:manage`, tenant, status, formato e tamanho; calcula checksum e persiste metadados/estado.
3. O conteúdo original é transitório e segue por chamada interna autenticada ao n8n local.
4. n8n/Analyze preparam o conteúdo, geram embeddings, indexam no Pinecone e retornam IDs, checksum e candidatos de cobertura.
5. O Gateway valida evento, material, catálogo, evidência e confiança antes de persistir `processed` ou `failed`.

O browser nunca recebe credenciais ou webhook. A V2.0 interna não usa S3 para originais: não há download nem reprocessamento automático; falha exige reenvio.

## Contrato implantado

| Método e caminho | Resultado |
|---|---|
| `GET /customer/activation/:id_customer/materials` | Materiais, estados e cobertura autorizados |
| `POST /customer/activation/:id_customer/materials` | `202` com material em `processing` |
| `GET /customer/activation/:id_customer/requirements` | Revisão vigente, mínimos e `ready_for_evaluation` |
| `POST /customer/activation/:id_customer/materials/:id_material/coverage` | Cobertura manual vinculada a material `processed` |

Estados persistidos: `received`, `processing`, `processed` e `failed`. Processamentos interrompidos há mais de 15 minutos são conciliados para `failed/processing_interrupted`.

## Catálogo e cobertura

A revisão 1 contém os seis mínimos documentados em `ACTIVATION_REQUIREMENT_CATALOG_V1.md`. Um material pode cobrir vários requisitos. Cobertura automática exige:

- código da revisão corrente;
- evidência não vazia;
- confiança mínima de `0,85`;
- nova validação por FK no Gateway.

A indicação manual exige material processado e referência verificável. Nenhuma cobertura ativa o cliente por si só.

## Banco

- `migration_activation_0c_materials.sql`: revisões, requisitos, materiais e cobertura.
- `migration_activation_0d_requirement_catalog.sql`: revisão 1 e seis requisitos.
- `schema.sql` regenerado do catálogo após as aplicações.

## Evidência

- Material sintético percorreu Gateway → n8n → Analyze/OpenAI → Pinecone → Gateway e terminou `processed`.
- Smoke 218 cobriu 6/6 requisitos; Analyze indisponível produziu `failed`, sem falso sucesso.
- Smoke 230 validou o contrato pela superfície HTTP do frontend.
- Dados relacionais e namespaces sintéticos foram removidos ao final.
- Smoke 231 validou iniciação OAuth e `state` para cinco provedores, sem executar consentimento/callback.

## Pendente

- [ ] Validar upload, erro/reenvio, atualização de cobertura e indicação manual no navegador.
- [ ] Completar consentimento/callback dos provedores escolhidos para homologação.
