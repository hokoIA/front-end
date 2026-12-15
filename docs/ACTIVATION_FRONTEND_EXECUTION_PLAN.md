# Etapa 0 — referência de experiência do frontend

**Estado:** percurso aprovado e conectado aos contratos reais da Ativação. Este documento preserva a intenção de UX e os critérios de homologação; status técnico e integrações ficam em `ACTIVATION_CROSS_STACK_PLAN.md`.

## Intenção do usuário

Ao voltar a um cliente Em Ativação, o Admin precisa responder rapidamente:

1. O que já foi informado e processado?
2. O que ainda falta para solicitar a avaliação?
3. Qual é a ação mais útil agora: enviar material, conectar uma fonte, corrigir falha ou avaliar?
4. O cliente está pronto, precisa de complemento ou pode ser autorizado com limitações?

O cliente Em Ativação é visível na lista principal de Clientes & Integrações, mas é tratado de forma diferente de um cliente ativo. Ele não entra no seletor do workspace contextual.

## Percurso implementado

1. O Admin usa o cadastro curto existente para criar nome, e-mail e dados básicos.
2. A lista mantém clientes ativos e Em Ativação no mesmo contexto, com status e ações próprios.
3. O detalhe abre por URL e começa pela síntese: cadastro, progresso real, pendências e próxima ação.
4. Materiais aceitam arquivo, texto e ata; um material pode cobrir vários requisitos.
5. Conexões reutilizam os fluxos OAuth existentes, sem virar bloqueio universal da autorização.
6. A avaliação só pode ser solicitada quando todos os mínimos da revisão vigente possuem cobertura válida.
7. Resultado e solicitações permanecem consultáveis; o Admin pode complementar, reavaliar ou autorizar.
8. A exclusão definitiva existe apenas para cliente ainda Em Ativação e exige confirmação explícita.

## Hierarquia da tela

- **Síntese:** identificação, estado da Ativação, cobertura dos mínimos, materiais e conexões.
- **Materiais e contexto:** envio, processamento, falha/retry, acervo e indicação manual vinculada.
- **Conexões:** plataformas disponíveis, estado atual e ação de conexão/renovação.
- **Avaliação:** pré-condição, processamento, parecer, solicitações, histórico e autorização humana.

As subvisões pertencem ao mesmo percurso. Não criar item global de menu para cada passo nem um seletor de cenários.

## Reuso obrigatório

- Shell, tokens, Montserrat e `components/ui` existentes.
- Lista e cadastro de `features/customers`.
- Fluxos OAuth de `features/integrations`.
- `httpJson`, React Query, cookies HttpOnly, RBAC e `SelectedCustomerProvider` sem alterar suas chaves legadas.
- Estados reais do Gateway; mocks da exploração inicial não devem aparecer misturados a clientes reais.

## Estados que a interface deve comunicar

- carregando e sem permissão;
- cliente recém-criado e sem materiais;
- material processando, processado ou com falha recuperável;
- requisito pendente, em processamento ou coberto;
- avaliação indisponível, disponível, em execução, concluída ou falha;
- complemento solicitado e nova rodada;
- cliente autorizado;
- exclusão bloqueada por trabalho em andamento ou falha externa.

Não usar porcentagem inventada, timer simulando processamento ou confirmação antes da resposta real.

## Homologação pendente

- [ ] Percorrer criação, retomada, upload, cobertura manual, avaliação, reavaliação, autorização e exclusão no navegador.
- [ ] Conferir foco, teclado, rótulos, contraste, densidade e leitura mobile.
- [ ] Verificar mensagens de erro e ações indisponíveis para Equipe.
- [ ] Validar sincronização após recarregar e retornar dias depois.
- [ ] Registrar somente correções aprovadas de jornada ou hierarquia; propostas novas voltam à discussão de UX.

## Fora deste fluxo

Inteligência estratégica, ciclo recorrente, futuro ciclo operacional, produção no Kanban, configuração de equipe como bloqueio, links públicos e pausa/retenção de Ativação não fazem parte desta tela.
