"use client";

import { PermissionGate } from "@/components/auth/permission-gate";
import { PageHeader } from "@/components/data-display/page-header";
import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useAcceptStrategicDecisionMutation,
  useRejectStrategicDecisionMutation,
  useStartStrategicExecutionMutation,
  useStrategicExecutionQuery,
  useStrategicExecutionsQuery,
} from "@/hooks/api/use-strategic-executions-queries";
import { useRbacMeQuery } from "@/hooks/api/use-rbac-queries";
import { rbacAllows } from "@/lib/types/rbac";
import type {
  StrategicDecision,
  StrategicExecution,
  StrategicStageOutput,
} from "@/lib/types/strategic-executions";
import type { FormEvent } from "react";
import { useState } from "react";

const statusLabels = {
  queued: "Aguardando processamento",
  running: "Em andamento",
  completed: "Concluída",
  failed: "Falhou",
} as const;

const reasonLabels = {
  activation: "Cliente ativado",
  periodic: "Atualização periódica",
  operational_close: "Encerramento de ciclo operacional",
  manual: "Solicitação manual",
} as const;

const stageLabels = { observe: "Observar", interpret: "Interpretar", decide: "Decidir" } as const;

const decisionStatusLabels = {
  pending: "Aguardando deliberação",
  accepted: "Aceita",
  rejected: "Recusada",
} as const;

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? "Data indisponível" : date.toLocaleString("pt-BR");
}

function readableKey(value: string) {
  const label = value.replace(/[_-]+/g, " ").trim();
  return label ? label.charAt(0).toLocaleUpperCase("pt-BR") + label.slice(1) : "Informação";
}

function StructuredValue({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || value === undefined) return <span className="text-hk-muted">Não informado</span>;
  if (["string", "number", "boolean"].includes(typeof value)) {
    return <span className="whitespace-pre-wrap break-words">{typeof value === "boolean" ? (value ? "Sim" : "Não") : String(value)}</span>;
  }
  if (depth >= 3) return <span className="text-hk-muted">Conteúdo estruturado disponível</span>;
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-hk-muted">Nenhum item informado</span>;
    return (
      <ul className="space-y-2">
        {value.map((item, index) => (
          <li key={index} className="rounded-lg border border-hk-border-subtle bg-hk-surface-muted/60 px-3 py-2">
            <StructuredValue value={item} depth={depth + 1} />
          </li>
        ))}
      </ul>
    );
  }
  if (typeof value === "object") {
    return (
      <dl className="space-y-3">
        {Object.entries(value as Record<string, unknown>).map(([key, item]) => (
          <div key={key}>
            <dt className="text-xs font-semibold text-hk-muted">{readableKey(key)}</dt>
            <dd className="mt-1 text-sm leading-6 text-hk-ink"><StructuredValue value={item} depth={depth + 1} /></dd>
          </div>
        ))}
      </dl>
    );
  }
  return <span>{String(value)}</span>;
}

function outputContent(output: StrategicStageOutput) {
  if (output.content === null || output.content === undefined) {
    return <p className="text-sm text-hk-muted">Saída ainda não disponível.</p>;
  }
  if (typeof output.content === "string") {
    return <p className="whitespace-pre-wrap text-sm leading-6 text-hk-ink">{output.content}</p>;
  }
  return <div className="rounded-lg bg-hk-surface-muted p-3 text-sm text-hk-ink"><StructuredValue value={output.content} /></div>;
}

function DecisionStatusBadge({ status }: { status: StrategicDecision["status"] }) {
  return (
    <Badge variant={status === "accepted" ? "success" : status === "pending" ? "info" : "secondary"}>
      {decisionStatusLabels[status]}
    </Badge>
  );
}

function AcceptDecisionDialog({
  decision,
  mutation,
}: {
  decision: StrategicDecision;
  mutation: ReturnType<typeof useAcceptStrategicDecisionMutation>;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(decision.title);
  const [description, setDescription] = useState(decision.original_text);
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      mutation.reset();
      setTitle(decision.title);
      setDescription(decision.original_text);
      setStartsOn("");
      setEndsOn("");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(
      {
        idDecision: decision.id_decision,
        body: {
          expected_version: decision.version,
          title: title.trim(),
          description: description.trim(),
          starts_on: startsOn,
          ends_on: endsOn,
        },
      },
      { onSuccess: () => setOpen(false) },
    );
  }

  const invalidPeriod = Boolean(startsOn && endsOn && endsOn < startsOn);
  const canSubmit = Boolean(title.trim() && description.trim() && startsOn && endsOn && !invalidPeriod);

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <Button size="sm" onClick={() => changeOpen(true)}>Aceitar e criar meta</Button>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <form className="space-y-5" onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Aceitar decisão estratégica</DialogTitle>
            <DialogDescription>
              Revise o texto e defina a validade. O aceite cria uma meta no Planejamento Estratégico sem alterar OKRs ou KPIs existentes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-hk-deep" htmlFor={`decision-title-${decision.id_decision}`}>
              Título da meta
            </label>
            <Input
              id={`decision-title-${decision.id_decision}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-hk-deep" htmlFor={`decision-description-${decision.id_decision}`}>
              Direcionamento adotado
            </label>
            <Textarea
              id={`decision-description-${decision.id_decision}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-hk-deep" htmlFor={`decision-start-${decision.id_decision}`}>
                Início da validade
              </label>
              <Input
                id={`decision-start-${decision.id_decision}`}
                type="date"
                value={startsOn}
                onChange={(event) => setStartsOn(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-hk-deep" htmlFor={`decision-end-${decision.id_decision}`}>
                Fim da validade
              </label>
              <Input
                id={`decision-end-${decision.id_decision}`}
                type="date"
                min={startsOn || undefined}
                value={endsOn}
                onChange={(event) => setEndsOn(event.target.value)}
                required
              />
            </div>
          </div>
          {invalidPeriod ? <p className="text-sm text-hk-danger" role="alert">O fim da validade não pode ser anterior ao início.</p> : null}
          {mutation.isError ? <p className="text-sm text-hk-danger" role="alert">{mutation.error.message || "Não foi possível aceitar esta decisão."}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>Cancelar</Button>
            <Button type="submit" disabled={!canSubmit || mutation.isPending}>
              {mutation.isPending ? "Salvando…" : "Confirmar aceite"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RejectDecisionDialog({
  decision,
  mutation,
}: {
  decision: StrategicDecision;
  mutation: ReturnType<typeof useRejectStrategicDecisionMutation>;
}) {
  const [open, setOpen] = useState(false);

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) mutation.reset();
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <Button size="sm" variant="outline" onClick={() => changeOpen(true)}>Recusar</Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Recusar esta decisão?</DialogTitle>
          <DialogDescription>
            Ela permanecerá no histórico da execução e não fará parte da direção vigente.
          </DialogDescription>
        </DialogHeader>
        {mutation.isError ? <p className="text-sm text-hk-danger" role="alert">{mutation.error.message || "Não foi possível recusar esta decisão."}</p> : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>Cancelar</Button>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate(
              { idDecision: decision.id_decision, expectedVersion: decision.version },
              { onSuccess: () => setOpen(false) },
            )}
          >
            {mutation.isPending ? "Salvando…" : "Confirmar recusa"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DecisionCard({
  decision,
  canManage,
  acceptMutation,
  rejectMutation,
}: {
  decision: StrategicDecision;
  canManage: boolean;
  acceptMutation: ReturnType<typeof useAcceptStrategicDecisionMutation>;
  rejectMutation: ReturnType<typeof useRejectStrategicDecisionMutation>;
}) {
  const title = decision.status === "accepted" && decision.adopted_title
    ? decision.adopted_title
    : decision.title;
  const text = decision.status === "accepted" && decision.adopted_text
    ? decision.adopted_text
    : decision.original_text;
  const details = Object.fromEntries(
    Object.entries(decision.original_payload ?? {}).filter(([key]) =>
      !["id_decisao", "titulo", "decisao", "evidencias"].includes(key),
    ),
  );

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <DecisionStatusBadge status={decision.status} />
          <h4 className="font-semibold text-hk-deep">{title}</h4>
        </div>
        {decision.status === "pending" && canManage ? (
          <div className="flex flex-wrap gap-2">
            <RejectDecisionDialog decision={decision} mutation={rejectMutation} />
            <AcceptDecisionDialog decision={decision} mutation={acceptMutation} />
          </div>
        ) : null}
      </div>
      <p className="whitespace-pre-wrap text-sm leading-6 text-hk-ink">{text}</p>
      {Object.keys(details).length > 0 ? (
        <details className="text-sm text-hk-muted">
          <summary className="cursor-pointer font-medium text-hk-action">Fundamentação da decisão</summary>
          <div className="mt-2 rounded-lg bg-hk-surface-muted p-3 text-hk-ink">
            <StructuredValue value={details} />
          </div>
        </details>
      ) : null}
      {decision.status === "accepted" && (decision.adopted_title !== decision.title || decision.adopted_text !== decision.original_text) ? (
        <details className="text-sm text-hk-muted">
          <summary className="cursor-pointer font-medium text-hk-action">Consultar conteúdo original</summary>
          <div className="mt-2 rounded-lg bg-hk-surface-muted p-3">
            <p className="font-semibold text-hk-deep">{decision.title}</p>
            <p className="mt-2 whitespace-pre-wrap leading-6 text-hk-ink">{decision.original_text}</p>
          </div>
        </details>
      ) : null}
      {decision.evidence.length > 0 ? (
        <details className="text-sm text-hk-muted">
          <summary className="cursor-pointer font-medium text-hk-action">Fundamentos e referências ({decision.evidence.length})</summary>
          <div className="mt-2 max-h-72 overflow-auto rounded-lg bg-hk-surface-muted p-3 text-xs text-hk-ink">
            <StructuredValue value={decision.evidence} />
          </div>
        </details>
      ) : null}
      {decision.deliberated_at ? <p className="text-xs text-hk-muted">Deliberada em {dateLabel(decision.deliberated_at)}</p> : null}
    </Card>
  );
}

function ExecutionDecisions({
  idCustomer,
  idExecution,
  decisions,
}: {
  idCustomer: string;
  idExecution: string;
  decisions: StrategicDecision[];
}) {
  const { data: rbac } = useRbacMeQuery();
  const canManage = rbacAllows(rbac, "strategic:manage");
  const acceptMutation = useAcceptStrategicDecisionMutation(idCustomer, idExecution);
  const rejectMutation = useRejectStrategicDecisionMutation(idCustomer, idExecution);
  const ordered = [...decisions].sort((left, right) => {
    const weight = { pending: 0, accepted: 1, rejected: 2 } as const;
    return weight[left.status] - weight[right.status];
  });

  return (
    <section className="space-y-4" aria-labelledby="execution-decisions-title">
      <div>
        <h2 id="execution-decisions-title" className="text-base font-semibold text-hk-deep">Decisões</h2>
        <p className="mt-1 text-sm text-hk-muted">Cada decisão é deliberada individualmente. Uma execução pode terminar sem decisões.</p>
      </div>
      {ordered.length === 0 ? (
        <Card className="p-5 text-sm text-hk-muted">Nenhuma decisão foi identificada nesta execução.</Card>
      ) : (
        <div className="space-y-3">
          {ordered.map((decision) => (
            <DecisionCard
              key={decision.id_decision}
              decision={decision}
              canManage={canManage}
              acceptMutation={acceptMutation}
              rejectMutation={rejectMutation}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ExecutionDetail({ idCustomer, idExecution, onBack }: {
  idCustomer: string;
  idExecution: string;
  onBack: () => void;
}) {
  const detail = useStrategicExecutionQuery(idCustomer, idExecution);
  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={onBack}>Voltar ao histórico</Button>
      {detail.isPending ? <Card className="p-5 text-sm text-hk-muted" role="status">Carregando saídas…</Card> : null}
      {detail.isError ? (
        <Card className="flex flex-wrap items-center gap-3 p-5 text-sm text-hk-muted" role="alert">
          Não foi possível consultar esta execução.
          <Button variant="outline" size="sm" onClick={() => void detail.refetch()}>Tentar novamente</Button>
        </Card>
      ) : null}
      {detail.data ? (
        <>
          <Card className="p-5">
            <h2 className="font-semibold text-hk-deep">{reasonLabels[detail.data.execution.trigger_reason]}</h2>
            <p className="mt-1 text-sm text-hk-muted">
              {dateLabel(detail.data.execution.requested_at)} · {statusLabels[detail.data.execution.status]}
            </p>
            {detail.data.execution.status === "failed" ? <p className="mt-2 text-sm text-hk-muted">O processamento foi interrompido. Saídas concluídas continuam disponíveis.</p> : null}
          </Card>
          <ExecutionDecisions
            idCustomer={idCustomer}
            idExecution={idExecution}
            decisions={detail.data.execution.decisions ?? []}
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {(["observe", "interpret", "decide"] as const).map((stage) => {
              const output = detail.data.execution.outputs.find((item) => item.stage === stage);
              return (
                <section key={stage} aria-label={stageLabels[stage]}>
                  <Card className="h-full space-y-3 p-5">
                    <h3 className="font-semibold text-hk-deep">{stageLabels[stage]}</h3>
                    {output ? (
                      <>
                        <p className="text-xs text-hk-muted">{statusLabels[output.status]}</p>
                        {outputContent(output)}
                        {output.evidence.length > 0 ? (
                          <details className="text-sm text-hk-muted">
                            <summary className="cursor-pointer font-medium text-hk-action">Fontes e referências ({output.evidence.length})</summary>
                            <div className="mt-2 max-h-72 overflow-auto rounded-lg bg-hk-surface-muted p-3 text-xs text-hk-ink">
                              <StructuredValue value={output.evidence} />
                            </div>
                          </details>
                        ) : null}
                      </>
                    ) : <p className="text-sm text-hk-muted">Nenhuma saída registrada para esta etapa.</p>}
                  </Card>
                </section>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}

function ExecutionListItem({ execution, onOpen }: { execution: StrategicExecution; onOpen: () => void }) {
  return (
    <li className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-hk-deep">{reasonLabels[execution.trigger_reason]}</p>
        <p className="mt-1 text-sm text-hk-muted">{dateLabel(execution.requested_at)} · {statusLabels[execution.status]}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onOpen}>Abrir saídas</Button>
    </li>
  );
}

function CustomerExecutions({ idCustomer, name }: { idCustomer: string; name: string }) {
  const [offset, setOffset] = useState(0);
  const [idExecution, setIdExecution] = useState<string | null>(null);
  const list = useStrategicExecutionsQuery(idCustomer, offset);
  const latestList = useStrategicExecutionsQuery(idCustomer, 0);
  const { data: rbac } = useRbacMeQuery();
  const canManage = rbacAllows(rbac, "strategic:manage");
  const startMutation = useStartStrategicExecutionMutation(idCustomer);
  const activeExecution = latestList.data?.items.find(
    (execution) => execution.status === "queued" || execution.status === "running",
  );
  const hasHistory = Boolean(list.data?.items.length || offset > 0);

  function startExecution() {
    startMutation.mutate(globalThis.crypto.randomUUID(), {
      onSuccess: ({ execution }) => {
        setOffset(0);
        setIdExecution(execution.id_execution);
      },
    });
  }

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader
        eyebrow={name}
        title="Análises Estratégicas"
        description="Acompanhe as execuções e as saídas estratégicas deste cliente."
        actions={canManage ? (
          <Button
            className="w-full sm:w-auto"
            disabled={Boolean(activeExecution) || startMutation.isPending}
            onClick={startExecution}
            title={activeExecution ? "Já existe uma execução estratégica em andamento" : undefined}
          >
            {startMutation.isPending
              ? "Iniciando…"
              : activeExecution
                ? "Execução em andamento"
                : hasHistory
                  ? "Atualizar inteligência estratégica"
                  : "Iniciar inteligência estratégica"}
          </Button>
        ) : null}
      />
      {startMutation.isError ? (
        <Card className="p-4 text-sm text-hk-danger" role="alert">
          {startMutation.error.message || "Não foi possível iniciar a inteligência estratégica."}
        </Card>
      ) : null}
      {idExecution ? (
        <ExecutionDetail idCustomer={idCustomer} idExecution={idExecution} onBack={() => setIdExecution(null)} />
      ) : (
        <section aria-label="Histórico de execuções" className="space-y-4">
          <h2 className="text-base font-semibold text-hk-deep">Histórico de execuções</h2>
          {list.isPending ? <Card className="p-5 text-sm text-hk-muted" role="status">Carregando execuções…</Card> : null}
          {list.isError ? (
            <Card className="flex flex-wrap items-center gap-3 p-5 text-sm text-hk-muted" role="alert">
              Não foi possível consultar as execuções.
              <Button variant="outline" size="sm" onClick={() => void list.refetch()}>Tentar novamente</Button>
            </Card>
          ) : null}
          {list.data?.items.length === 0 ? (
            <Card className="p-5 text-sm text-hk-muted" role="status">Ainda não há execuções estratégicas para este cliente.</Card>
          ) : null}
          {list.data?.items.length ? (
            <Card>
              <ul className="divide-y divide-hk-border-subtle">
                {list.data.items.map((execution) => (
                  <ExecutionListItem key={execution.id_execution} execution={execution} onOpen={() => setIdExecution(execution.id_execution)} />
                ))}
              </ul>
            </Card>
          ) : null}
          {list.data && (offset > 0 || list.data.next_offset !== null) ? (
            <nav aria-label="Páginas de execuções" className="flex gap-2">
              <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 30))}>Anteriores</Button>
              <Button variant="outline" size="sm" disabled={list.data.next_offset === null} onClick={() => setOffset(list.data!.next_offset!)}>Próximas</Button>
            </nav>
          ) : null}
        </section>
      )}
    </div>
  );
}

function StrategicExecutionsContent() {
  const { selected, isReady, isLoadingCustomers } = useSelectedCustomer();
  if (!isReady || (!selected && isLoadingCustomers)) {
    return <ContextPageLoadingState title="Análises Estratégicas" description="Consulte execuções e saídas estratégicas preservadas por etapa." />;
  }
  if (!selected) {
    return (
      <div className="hk-page space-y-5 py-7">
        <PageHeader title="Análises Estratégicas" description="Consulte execuções e saídas estratégicas preservadas por etapa." />
        <CustomerContextEmptyState area="as execuções estratégicas" />
      </div>
    );
  }
  return <CustomerExecutions key={selected.id_customer} idCustomer={selected.id_customer} name={selected.name} />;
}

export function StrategicExecutionsView() {
  return (
    <PermissionGate
      permission="strategic:read"
      fallback={<p role="alert" className="hk-page py-8 text-sm text-hk-muted">Sem permissão para acessar a inteligência estratégica.</p>}
    >
      <StrategicExecutionsContent />
    </PermissionGate>
  );
}
