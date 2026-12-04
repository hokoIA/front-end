# Etapa 0 — Ativação: estado integrado e plano de fechamento

**Estado em 2026-12-04:** implementação concluída no código; homologação humana em produção ainda pendente. O pipeline documental foi corrigido e exercitado em produção: Docling não bloqueia mais o event loop do Analyze, Gateway e n8n possuem timeouts coordenados e o workflow publicado usa 600.000 ms no preparo para indexação. A execução n8n `142` processou um PDF em 11 chunks, persistiu o material como processado e atualizou três requisitos mínimos coerentes com evidências explícitas do arquivo. Permanecem os callbacks OAuth reais, uma geração legada deliberada e a revisão visual final. Falhas observadas nessa validação retornam para correção antes da liberação da Etapa 0.

Este é o painel consolidado da etapa. Regras aprovadas permanecem em `PRODUCT_SOURCE_OF_TRUTH.md`; contratos detalhados ficam nos documentos 0B–0E; o catálogo estrutural atual é `D:\hoko\Hoko-Backend\schema.sql`.

## Resultado implementado

O Admin pode criar um cliente **Em Ativação**, retomar o trabalho depois, enviar arquivo/texto/ata, acompanhar processamento e cobertura dos mínimos, conectar plataformas, solicitar avaliação geral, complementar materiais, autorizar humanamente e excluir definitivamente um cliente ainda em Ativação. O cliente não entra no workspace operacional nem na cobrança extra até se tornar `active`.

A autorização:

- não exige integração OAuth universal;
- pode ocorrer com limitações apontadas pela avaliação;
- não exige justificativa ou registro separado de ressalvas;
- libera a primeira análise estratégica;
- não cria ciclo operacional nem configuração de equipe automaticamente.

## Estado por entrega

| Entrega | Estado técnico | Evidência principal | Para fechar |
|---|---|---|---|
| E0 — contrato e segurança | Concluída | Inventário, regras de legado, RBAC e contratos definidos | Nenhuma ação |
| E1 — cliente durável | Implementada | HTTP Admin/Equipe/segunda conta; cliente `activating`; billing e workspace preservados | Revisão visual final |
| E2 — materiais e cobertura | Implementada | RAG/Pinecone, catálogo de 6 mínimos, cobertura automática/manual e retry validados | Upload/indicação manual no navegador; callbacks OAuth reais |
| E3 — avaliação e autorização | Implementada | Pré-condição, processamento, complemento, reavaliação, falha/retry e autorização humana validados | Revisão dos estados assíncronos no navegador |
| E4 — exclusão e regressão | Implementada | Limpeza relacional/vetorial e jornada HTTP completa validadas | Geração legada deliberada e homologação visual |

Nenhuma linha é marcada como homologada enquanto depender da validação humana acima.

## Contratos técnicos vigentes

| Assunto | Documento |
|---|---|
| Cadastro, retomada, RBAC, tenant e cobrança | `ACTIVATION_0B_GATEWAY_HANDOFF.md` |
| Materiais, processamento e cobertura | `ACTIVATION_0C_MATERIAL_CONTRACT.md` |
| Catálogo mínimo revisionado | `ACTIVATION_REQUIREMENT_CATALOG_V1.md` |
| Avaliação e autorização humana | `ACTIVATION_0D_EVALUATION_CONTRACT.md` |
| Exclusão definitiva controlada | `ACTIVATION_0E_CLEANUP_CONTRACT.md` |
| Hipótese original e limite atual do n8n | `ACTIVATION_N8N_ASSUMED_CONTRACT.md` |
| Percurso visual aprovado | `ACTIVATION_FRONTEND_EXECUTION_PLAN.md` |

## Banco e migrations aplicadas

| Migration | Efeito |
|---|---|
| `migration_activation_0b.sql` | Cliente `activating`, vínculo de Ativação e permissão `activation:manage` para Admin |
| `migration_activation_0c_materials.sql` | Materiais, estados de processamento, revisões, requisitos e cobertura |
| `migration_activation_0d_requirement_catalog.sql` | Revisão 1 com seis requisitos mínimos |
| `migration_activation_0e_evaluation.sql` | Execuções, rodadas, parecer, solicitações e autorização humana |

Após cada aplicação, `D:\hoko\Hoko-Backend\schema.sql` foi regenerado do catálogo real. Clientes legados permaneceram com status e informações existentes; não houve backfill. A cobrança continua contando apenas `customer.status = 'active'`.

## Evidências de validação

- **Smoke 218:** cobertura automática dos seis requisitos e falha sem falso sucesso quando Analyze estava indisponível.
- **Smoke 219:** avaliação com complemento, parecer sem ativação automática e autorização humana posterior.
- **Smoke 224:** exclusão confirmou ausência do cliente no relacional e remoção do vetor no Pinecone.
- **Smoke 227:** matriz HTTP/RBAC/tenant, billing, metas, cliente legado e ausência do cliente Em Ativação no Kanban.
- **Smoke 228:** falha `ECONNREFUSED` persistida e retry em nova rodada, sem bloqueio permanente.
- **Smoke 229:** complementação com material novo e reavaliação até resultado sem exigência adicional.
- **Smoke 230:** jornada pública completa de cadastro, upload, cobertura, avaliação e exclusão.
- **Smoke 231:** iniciação OAuth com host esperado e `state` para Meta, Google Ads, Google Analytics, YouTube e LinkedIn; consentimento/callback não executados.
- **Execução real 142:** o workflow hospedado na AWS concluiu em 73,222 s, produziu 11 chunks e recebeu `upsertedCount: 11` do Pinecone. Consulta posterior confirmou os 11 vetores no namespace `cliente_232`, todos com metadata `text` não vazia, entre 208 e 513 caracteres.
- Regressão legada: leitura de cliente/documentos, bloqueios de análise e testes isolados do proxy foram preservados.

Os registros sintéticos usados nos smokes foram limpos. O n8n contratual está hospedado na AWS; o ambiente local permanece apenas para desenvolvimento e manutenção.

## Limites conhecidos

- O Gateway inicia a avaliação com `202` e o frontend consulta o estado, mas a implementação interna ainda aguarda os workflows no processo de fundo. Antes de produção externa com execuções longas, substituir por callback ou fila durável.
- O arquivo original do material é transitório; a V2.0 interna usa o conteúdo processado na arquitetura RAG/Pinecone, sem S3 dedicado.
- O catálogo de seis mínimos é revisionável. Uma nova revisão não deve sobrescrever semanticamente a anterior.
- Equipe não recebe `activation:manage`; esconder UI não substitui a autorização do Gateway.

## Checklist de fechamento

- [x] Reenviar um material após a correção operacional de 2026-12-04 e confirmar `processed` no Gateway e vetores com texto no namespace do cliente.
- [ ] Validar em produção o aviso de conclusão e a atualização automática do checklist enquanto houver material em processamento.
- [ ] Validar no navegador cadastro, retomada, edição, upload, indicação manual, avaliação, retry, autorização e exclusão.
- [ ] Completar consentimento e callback real das integrações escolhidas para homologação.
- [ ] Executar uma análise legada intencional pela interface.
- [ ] Conferir desktop/mobile, foco, mensagens de erro e ausência de ações indevidas para Equipe.
- [ ] Corrigir regressões encontradas e registrar a evidência final.
- [ ] Somente então declarar a Etapa 0 homologada.

## Próxima etapa

A descoberta de Inteligência Estratégica pode avançar em paralelo sem confundir isso com a homologação da Ativação. Questões e proposta inicial estão em `STRATEGIC_INTELLIGENCE_DISCOVERY.md`; nenhuma implementação começa antes das decisões S01–S06.
