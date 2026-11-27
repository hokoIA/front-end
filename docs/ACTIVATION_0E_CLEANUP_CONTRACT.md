# Ativação 0E — exclusão definitiva controlada

**Revisão:** 1.0.0  
**Data:** 2026-11-20  
**Estado:** implementado e validado com cliente/vetor sintéticos e regressão automatizada; homologação visual pendente.

## Intenção

Descartar um cliente que ainda está Em Ativação remove definitivamente o cadastro e os artefatos associados. Este fluxo é separado da desativação legada de cliente ativo e não interfere na cobrança ou na retenção mensal existente.

## Contrato público

`DELETE /customer/activation/:id_customer`

Requer:

- sessão autenticada;
- permissão `activation:manage`;
- cliente pertencente à conta da sessão;
- `customer.status = 'activating'`;
- nenhum material `received`/`processing` e nenhuma avaliação `queued`/`running`.

Respostas principais:

- `200`: contexto RAG e registros relacionais removidos;
- `403`/`404`: permissão, tenant ou estado incompatível;
- `409`: processamento ainda em andamento;
- `502`/`503`: limpeza interna indisponível ou confirmação inválida; o registro relacional permanece para retry.

## Ordem de segurança

1. O Gateway abre transação, trava o cliente e a Ativação e revalida tenant/status.
2. Confirma que não há processamento de material ou avaliação em andamento.
3. Chama o ramo autenticado `activation/cleanup` do workflow existente `ATV-ENT-GATEWAY`.
4. O n8n valida que o namespace é exatamente `cliente_<customer_id>` e envia `deleteAll` ao Pinecone. Namespace ausente é tratado de forma idempotente.
5. Somente após a confirmação do mesmo cliente/namespace o Gateway remove integrações, OAuth, dados de plataformas e o cliente. As FKs em cascata removem Ativação, materiais, cobertura, avaliações e autorização.
6. Qualquer falha provoca rollback relacional. O Admin pode repetir a exclusão.

O browser não recebe o webhook, a credencial do n8n ou a credencial do Pinecone.

## Interface

- Clientes Em Ativação possuem ação própria de exclusão na lista.
- O diálogo informa que cliente, materiais, conexões e contexto RAG serão removidos definitivamente.
- Clientes ativos continuam usando o fluxo legado de desativação; os textos e ações não são misturados.

## Evidência atual

- Workflow `GUZS8Ks6ciwyhhdy` publicado com os webhooks internos `activation/materials` e `activation/cleanup`.
- Smoke sintético do cliente `224`: um vetor foi inserido em `cliente_224`; a exclusão confirmou `remaining_customer_rows = 0` e `vector_removed = true`.
- Smoke HTTP do cliente sintético `227`: Equipe recebeu `403`, segunda conta recebeu `404`, Admin recebeu `200`; a carteira do Admin mostrava o cliente, a Equipe e o Kanban não, e a contagem de clientes ativos usada pelo billing permaneceu inalterada.
- Testes unitários cobrem configuração ausente e bloqueio anterior ao n8n quando há material em processamento.

## Pendências antes de homologar a Etapa 0

- Validar no navegador o diálogo, cancelamento, loading, erro e atualização da lista.
- Completar callbacks OAuth reais e uma geração de análise legada deliberada na interface. Autenticação, billing, metas, Kanban, listagem documental, fronteira de análise e iniciação dos cinco OAuth já possuem evidência automatizada.
