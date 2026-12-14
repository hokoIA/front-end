# Mapa do código atual — Frontend Next.js

**Atualizado em 2026-11-26 a partir do checkout local.** Versões e scripts exatos permanecem em `package.json`; este arquivo mapeia responsabilidades, não congela dependências.

## Entrada e navegação

- `app/layout.tsx` — Montserrat via `next/font/google`, `AppProviders` e Analytics.
- `app/(app)/layout.tsx`, `components/layout/app-shell.tsx`, `app-chrome.tsx`, `app-sidebar.tsx`, `app-topbar.tsx`, `nav-links.tsx` — casca do aplicativo.
- `lib/navigation.ts` — menu V2 aprovado em dois contextos. Agência: `/inicio`, `/clientes`, `/equipe`, `/configuracoes`. Área do cliente: `/dashboard` (Visão Geral), `/alimentar-modelo`, `/analises`, `/metas`, `/ciclos`, `/decisoes`, `/kanban`, `/aprendizagem`. Ver `docs/PRODUCT_SOURCE_OF_TRUTH.md`.
- `app/(auth)/...` e `components/auth/*` + `components/providers/auth-provider.tsx` — autenticação e guards; preservar.
- `components/providers/selected-customer-provider.tsx` e `hooks/use-current-customer-context.ts` — cliente selecionado; **hub da agência precisa funcionar sem seleção**.

## Funcionalidades concretas

| Área atual | Código de entrada | Estado relevante para V2 |
|---|---|---|
| Clientes | `features/customers/views/customers-hub-view.tsx`, `components/create-customer-flow.tsx`, `features/activation/` | Lista clientes ativos e Em Ativação; cadastro curto inicia o fluxo real de Ativação. |
| Conexões | `features/integrations/`, `lib/api/customers.ts` | Reaproveitar status e conexão por recurso/cliente; validar UX de gestão global. |
| Análises Estratégicas | `features/strategic-intelligence/strategic-executions-view.tsx` e `/analises` | Entrada única da experiência real: início manual, histórico, saídas por etapa e deliberação individual integrados ao Gateway. As antigas URLs `/analises/execucoes`, `/analises/experiencia` e `/analises/legado` redirecionam para `/analises`; a UI mock e a tela pontual legada foram removidas. |
| Base de contexto | `features/context-base/`, `lib/api/context-base.ts` | Chamadas ao FastAPI via base `analyze`; reutilizar UI mas rever auth/tenancy de acessos V2. |
| Planejamento | `features/goals/` e `/metas` | CRUD legado preservado e metas estratégicas aceitas reunidas na mesma área, sem plataforma/KPI artificiais. Validade e prorrogação estratégica usam contrato próprio do Gateway. |
| Ciclos Operacionais | `features/cycles/operational-cycles-view.tsx`, `lib/api/operational-cycles.ts`, `hooks/api/use-operational-cycles-queries.ts` e `/ciclos` | Cliente real preparado para competência vigente, métricas mensais, decisões, execuções e histórico; depende da migration e publicação do Gateway para operar. |
| Central de Decisões | `features/decisions/decisions-preview.tsx` e `/decisoes` | Experiência visual contextual do CO; deliberação e vigência ainda não integradas. |
| Kanban | `features/kanban/views/kanban-hub-view.tsx`, `board/`, `components/`, `lib/api/kanban.ts` | Quadro, colunas, cards, atribuição e movimento preservados; verificação de aderência possui apenas estrutura visual no detalhe do card. |
| Aprendizagem | `features/learning/learning-preview.tsx` e `/aprendizagem` | Experiência visual orientada primeiro ao ciclo e depois à Aprendizagem; sem persistência ou integração. |
| Dashboard | `features/dashboard/` e `/dashboard` | Reaproveitar gráficos/métricas/formatadores; não misturar avaliação OIDEA com gráficos de dashboard sem design. |
| Home | `features/home/` e `/inicio` | Local indicado para hub transversal; inspecionar detalhes antes de substituir UI. |
| Integração HTTP | `lib/api/http-client.ts`, `lib/api/endpoints.ts`, `hooks/api/*` | Cookies HttpOnly `jwt`, `credentials:'include'`, HTTP base `api`/`analyze`; não chamar n8n do browser. |
| Estilo | `app/globals.css`, `components/ui/*` | Já há tokens `--hk-*`, Radix e Montserrat; reutilizar em vez de novo framework visual. |

## Ativação implementada

- Rota: `app/(app)/clientes/ativacao/[customerId]/page.tsx`.
- Composição real: `features/activation/activation-customer-real-view.tsx`; lista/status em `activation-customer-list-item.tsx` e telas de Clientes.
- API e queries: `lib/api/customers.ts`, `lib/api/endpoints.ts`, `hooks/api/use-customers-queries.ts`; tipos em `lib/types/customer.ts`.
- O cliente Em Ativação fica fora do `SelectedCustomerProvider` e das rotas operacionais até ser autorizado.
- Materiais, requisitos, cobertura, avaliação e exclusão usam o Gateway. O browser não chama n8n/Pinecone diretamente.
- `features/activation/mock-customers.ts` é legado da exploração visual; não pode ser misturado à lista de produção nem tratado como resposta do Gateway.
- `features/customers/utils/compute-readiness.ts` continua sendo cálculo legado de integrações e **não** representa o gate de Ativação.

## Contratos e configuração detectados

- `NEXT_PUBLIC_API_BASE_URL` (Gateway), `NEXT_PUBLIC_ANALYZE_API_BASE_URL` (FastAPI) e `BACKEND_PROXY_TARGET` (rewrites Next `/api/*` e `/customer/*`). Não documentar valores nem versionar `.env`.
- Os serviços em `lib/api/` usam `endpoints` com caminhos já existentes; manter compatibilidade; novos endpoints V2 em seção separada/cliente tipado.
- O repo contém componentes e mocks reais em `features/**/mocks`; **não presumir que mock é dado de produção**.

## Validação e limites

Comandos definidos ficam em `package.json`. A homologação humana pendente da Ativação está em `ACTIVATION_CROSS_STACK_PLAN.md`; não inferir seu resultado deste mapa.
