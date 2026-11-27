# Ativação 0B — cliente Em Ativação durável

**Revisão:** 1.0.0 · **Estado:** implementado e validado por HTTP/RBAC/tenant; homologação visual pendente. Estrutura atual em `D:\hoko\Hoko-Backend\schema.sql`.

## Resultado

O Admin cria um cadastro curto, recebe cliente `activating` e `id_activation` duráveis e consegue retomá-lo na lista de Clientes & Integrações. O cliente:

- pertence à conta da sessão;
- aparece somente para quem possui `activation:manage`;
- não entra no seletor, dashboard, análises, metas ou Kanban;
- não altera a contagem de cobrança extra;
- não modifica clientes legados.

## Banco e RBAC

`migration_activation_0b.sql` criou `customer_activation`, adicionou `activation:manage` e concedeu a permissão aos papéis Admin existentes, sem concedê-la à Equipe. `customer.status` permaneceu texto com default legado; o novo fluxo grava `activating` explicitamente. Não houve backfill.

## Contrato implantado

| Operação | Regra |
|---|---|
| `POST /customer/add` | Cria cliente `activating` e Ativação na mesma transação; exige `activation:manage`. |
| `GET /customer/list` | Mantém o formato legado e inclui Ativações somente para acesso autorizado. |
| `GET /customer/activation/:id_customer` | Retorna cadastro e identidade mínima da Ativação, sem credenciais. |
| `PUT /customer/edit/:id_customer` | Usa `activation:manage` quando o alvo está `activating`; preserva regra legada para demais status. |

O Gateway retorna `404` para cliente de outra conta ou contexto incompatível. O frontend usa a permissão real para visibilidade; isso não substitui a autorização do servidor.

## Evidência

- Criação `201`, listagem/detalhe `200` para Admin.
- `403` para Equipe sem permissão e `404` entre contas.
- Cliente Em Ativação ausente do detalhe operacional e Kanban.
- Clientes ativos e contagem faturável permaneceram inalterados.
- Cliente sintético removido ao fim dos testes.

## Pendente

- [ ] Homologar cadastro, retomada, edição, estados de erro e responsividade no navegador.

As entregas seguintes de materiais, avaliação e exclusão estão nos contratos 0C–0E; não devem ser inferidas deste contrato.
