# Ativação 0D — contrato implementado de avaliação e autorização

**Revisão:** 1.0.0  
**Data:** 2026-11-20  
**Estado:** implementado e validado por integração, HTTP, RBAC e tenant; homologação visual pendente.

## Regra de produto preservada

- A avaliação só pode ser solicitada quando todos os requisitos da revisão vigente estiverem cobertos por materiais `processed`.
- O parecer pode ser `blocked`, `ready_with_limitations` ou `ready`; nenhum deles altera o cliente automaticamente.
- Somente a ação humana autenticada de autorização muda `customer.status` de `activating` para `active`.
- O Admin pode autorizar mesmo com limitações ou complementos recomendados, sem justificar a decisão.
- Autorizar libera o cliente para a inteligência estratégica, mas não cria análise nem ciclo operacional automaticamente.

## Contrato HTTP do Gateway

Todas as rotas exigem cookie autenticado, permissão `activation:manage` e vínculo do cliente com a conta da sessão. Clientes ativos, inexistentes ou de outra conta não são tratados como uma Ativação válida.

### Consultar prontidão e histórico

`GET /customer/activation/:id_customer/evaluation`

Resposta `200`:

```json
{
  "success": true,
  "revision": 1,
  "total_requirements": 6,
  "covered_requirements": 6,
  "ready_to_request": true,
  "latest": null,
  "history": []
}
```

`latest` e `history` usam os estados `queued`, `running`, `completed` e `failed`. Uma execução concluída pode conter `gate_status`, `summary`, `additional_requirements`, `limitations` e `evidence`.

### Solicitar avaliação

`POST /customer/activation/:id_customer/evaluations`

- `202`: execução criada com identificador, rodada, estado e data.
- `409`: mínimos incompletos ou outra execução já está em andamento.
- `503`: processador interno não configurado.
- `403`/`404`: permissão ou isolamento da conta/estado do cliente.

O browser não recebe URLs nem segredos do n8n. O Gateway dispara o processamento em segundo plano e o frontend consulta o `GET` em intervalos de cinco segundos enquanto houver execução em fila/processamento.

### Autorizar cliente

`POST /customer/activation/:id_customer/evaluations/:id_evaluation/authorize`

- Aceita apenas avaliação `completed` pertencente à Ativação e à conta autorizada.
- Persiste autor, data e se a autorização assumiu limitações.
- Muda o cliente para `active` na mesma transação.
- Não recebe nem persiste justificativa.
- Não dispara ciclo operacional ou análise estratégica.

## Persistência

- `activation_evaluation`: rodadas, revisão do catálogo, estado, identificador idempotente, parecer, complementos, limitações, evidências e erro.
- `activation_authorization`: uma autorização por Ativação/avaliação, autor, data e indicador de limitações assumidas.
- Execuções `queued`/`running` interrompidas por mais de 15 minutos são marcadas `failed` com `evaluation_interrupted`; o Admin pode solicitar nova rodada sem perder materiais.

## Orquestração local atual

O Gateway reutiliza os workflows já existentes:

- `ATV-IA-DOCUMENTOS | Definir Documentos Obrigatórios` — sugere complementos contextuais; lista vazia é válida.
- `ATV-CTL-ATIVACAO | Controle da Ativação` — consolida o parecer; não ativa o cliente.

As chamadas são servidor a servidor, autenticadas por header configurado em ambiente. A implantação atual espera a resposta dos dois webhooks dentro do processamento de fundo do Gateway. Isso atende ao teste interno local, mas ainda não é uma fila durável: antes de permitir execuções de muitas horas ou dias em produção externa, o transporte deve evoluir para callback autenticado ou worker/fila persistente sem alterar o contrato público do frontend.

## Evidência do smoke de 2026-11-20

- Um cliente sintético teve os seis mínimos cobertos por um material processado.
- A avaliação pediu um complemento contextual de histórico de campanhas/resultados e retornou `ready_with_limitations`.
- O cliente permaneceu `activating` após o parecer.
- A autorização humana mudou o cliente para `active` e registrou limitações assumidas.
- O cliente, a avaliação e o namespace Pinecone sintéticos foram removidos e verificados após o teste.
- No smoke `229`, a primeira rodada voltou a pedir o histórico de campanhas/resultados; um segundo material foi processado e a rodada 2 recebeu os dois materiais, retornou `ready` e não manteve requisitos adicionais.
- No smoke HTTP `230`, a jornada pública completa criou o cliente, recebeu e processou o material, liberou a avaliação após cobertura `6/6`, concluiu o parecer como `ready_with_limitations` e removeu a Ativação pelo endpoint público.

## Pendências

- [ ] Revisar no navegador os estados vazio, fila, processamento, falha, parecer, complementação e confirmação.
- [ ] Implantar transporte durável antes de n8n/avaliação deixarem o ambiente interno local ou aceitarem execuções longas.

Admin, Equipe sem permissão, segunda conta, pré-condição, falha/retry, complementação e jornada HTTP pública já possuem evidência automatizada nos smokes 227–230.
