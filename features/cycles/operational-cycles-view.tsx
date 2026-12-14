"use client";

import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { PageHeader } from "@/components/data-display/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDashboardPeriodQueries } from "@/features/dashboard/hooks/use-dashboard-period-queries";
import {
  useCurrentOperationalCycleQuery,
  useOperationalCycleQuery,
  useOperationalCyclesQuery,
  useRetryOperationalExecutionMutation,
  useStartOperationalCycleMutation,
} from "@/hooks/api/use-operational-cycles-queries";
import { useRbacMeQuery } from "@/hooks/api/use-rbac-queries";
import { useCurrentCustomerContext } from "@/hooks/use-current-customer-context";
import { rbacAllows } from "@/lib/types/rbac";
import type {
  OperationalExecution,
  OperationalExecutionStatus,
  OperationalStageOutput,
} from "@/lib/types/operational-cycles";
import { AlertTriangle, ArrowRight, CalendarRange, CheckCircle2, Clock3, History, RefreshCw } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const statusCopy: Record<OperationalExecutionStatus, string> = {
  queued: "Na fila",
  running: "Processando",
  completed: "Concluída",
  failed: "Falhou",
};

function monthRange(competence: string) {
  const [year, month] = competence.slice(0, 7).split("-").map(Number);
  const end = new Date(year, month, 0).getDate();
  return { start: `${year}-${String(month).padStart(2, "0")}-01`, end: `${year}-${String(month).padStart(2, "0")}-${end}` };
}

function formatMonth(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${value.slice(0, 10)}T00:00:00.000Z`),
  );
}

function formatDay(value: string | null | undefined) {
  if (!value) return "Ainda sem atualização concluída";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${value.slice(0, 10)}T00:00:00.000Z`),
  );
}

function outputText(output: OperationalStageOutput | undefined) {
  if (!output?.content) return "Saída ainda não disponível.";
  if (typeof output.content === "string") return output.content;
  const content = output.content as Record<string, unknown>;
  for (const key of ["summary", "resumo", "text", "texto", "observation", "interpretation"]) {
    if (typeof content[key] === "string") return content[key] as string;
  }
  return "Saída estruturada disponível para consulta.";
}

function Metric({ label, value, loading }: { label: string; value: number | null | undefined; loading: boolean }) {
  return (
    <div className="rounded-xl border border-hk-border-subtle bg-hk-surface-muted/45 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-hk-muted">{label}</p>
      {loading ? <div className="hk-skeleton mt-3 h-7 w-20 rounded" /> : <p className="mt-2 text-2xl font-semibold text-hk-deep">{Number(value ?? 0).toLocaleString("pt-BR")}</p>}
    </div>
  );
}

function ExecutionRow({ execution, canManage, onRetry, retrying }: { execution: OperationalExecution; canManage: boolean; onRetry: () => void; retrying: boolean }) {
  const observation = execution.outputs?.find((item) => item.stage === "observe");
  const interpretation = execution.outputs?.find((item) => item.stage === "interpret");
  return (
    <details className="group border-t border-hk-divider first:border-t-0">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-4">
        {execution.status === "completed" ? <CheckCircle2 className="size-4 text-hk-success" aria-hidden /> : execution.status === "failed" ? <AlertTriangle className="size-4 text-hk-warning" aria-hidden /> : <Clock3 className="size-4 text-hk-action" aria-hidden />}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-hk-deep">{formatDay(execution.operational_date)}</span>
          <span className="text-xs text-hk-muted">{statusCopy[execution.status]}</span>
        </span>
        {execution.status === "failed" && canManage ? (
          <Button size="sm" variant="outline" disabled={retrying} onClick={(event) => { event.preventDefault(); onRetry(); }}>
            <RefreshCw aria-hidden /> Tentar novamente
          </Button>
        ) : null}
        <ArrowRight className="size-4 text-hk-muted transition-transform group-open:rotate-90" aria-hidden />
      </summary>
      <div className="grid gap-3 pb-4 pl-7 md:grid-cols-2">
        <div className="rounded-lg bg-hk-surface-muted p-4">
          <p className="text-sm font-semibold text-hk-deep">Observação</p>
          <p className="mt-2 text-sm leading-relaxed text-hk-muted">{outputText(observation)}</p>
        </div>
        <div className="rounded-lg bg-hk-surface-muted p-4">
          <p className="text-sm font-semibold text-hk-deep">Interpretação</p>
          <p className="mt-2 text-sm leading-relaxed text-hk-muted">{outputText(interpretation)}</p>
        </div>
      </div>
    </details>
  );
}

export function OperationalCyclesView() {
  const { selected, customerId, isReady, isLoadingCustomers } = useCurrentCustomerContext();
  const { data: rbac } = useRbacMeQuery();
  const canManage = rbacAllows(rbac, "operational:manage");
  const currentQuery = useCurrentOperationalCycleQuery(customerId);
  const current = currentQuery.data?.cycle ?? null;
  const detailQuery = useOperationalCycleQuery(customerId, current?.id_cycle ?? null);
  const historyQuery = useOperationalCyclesQuery(customerId);
  const startMutation = useStartOperationalCycleMutation(customerId ?? "");
  const retryMutation = useRetryOperationalExecutionMutation(customerId ?? "");
  const range = current ? monthRange(current.competence_month) : null;
  const metrics = useDashboardPeriodQueries(customerId, range);
  const detail = detailQuery.data?.cycle;
  const pendingDecisions = detail?.decisions.filter((decision) => decision.status === "pending") ?? [];
  const posts = metrics.snapshot?.postsMeta.summary?.amountContents ?? metrics.snapshot?.posts.length;

  if (!isReady || isLoadingCustomers) {
    return <ContextPageLoadingState title="Ciclos Operacionais" description="Acompanhe a saúde operacional mensal do cliente." />;
  }
  if (!selected || !customerId) {
    return <div className="hk-page space-y-5 py-7"><PageHeader title="Ciclos Operacionais" description="Acompanhe a saúde operacional mensal do cliente." /><CustomerContextEmptyState area="os Ciclos Operacionais" /></div>;
  }

  const start = () => startMutation.mutate(undefined, {
    onSuccess: () => toast.success("Ciclo operacional iniciado."),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível iniciar o ciclo."),
  });

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader
        eyebrow={selected.name}
        title="Ciclo Operacional"
        description="Saúde mensal do cliente, atualizada automaticamente pelo processo diário de observar, interpretar e decidir."
        actions={!current && canManage && !currentQuery.isPending ? <Button onClick={start} disabled={startMutation.isPending}>{startMutation.isPending ? "Iniciando..." : "Iniciar ciclo"}</Button> : undefined}
      />

      {currentQuery.isPending ? <Card className="p-5"><div className="hk-skeleton h-24 rounded-lg" /></Card> : null}
      {currentQuery.isError ? <Card className="border-hk-warning/30 p-5"><p className="font-semibold text-hk-deep">Não foi possível consultar o ciclo operacional.</p><Button className="mt-4" variant="outline" onClick={() => currentQuery.refetch()}>Tentar novamente</Button></Card> : null}
      {!currentQuery.isPending && !currentQuery.isError && !current ? (
        <Card className="p-6"><h2 className="text-base font-semibold text-hk-deep">Monitoramento ainda não iniciado</h2><p className="mt-2 max-w-2xl text-sm text-hk-muted">{canManage ? "Inicie o primeiro ciclo deste cliente. A partir daí, as competências mensais e as execuções diárias serão criadas automaticamente." : "O primeiro ciclo ainda precisa ser iniciado por um Admin."}</p></Card>
      ) : null}

      {current ? (
        <>
          <Card className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div><div className="flex flex-wrap items-center gap-2"><CalendarRange className="size-5 text-hk-action" aria-hidden /><h2 className="text-lg font-semibold capitalize text-hk-deep">{formatMonth(current.competence_month)}</h2><Badge variant="info">Em andamento</Badge></div><p className="mt-2 text-sm text-hk-muted">Última atualização concluída: {formatDay(current.last_completed_operational_date)}</p></div>
              <p className="text-sm text-hk-muted">Atualização automática diária</p>
            </div>
          </Card>

          {pendingDecisions.length > 0 ? (
            <section className="space-y-3" aria-labelledby="operational-decisions"><div className="flex items-center justify-between gap-3"><div><h2 id="operational-decisions" className="text-base font-semibold text-hk-deep">Decisões que pedem atenção</h2><p className="text-sm text-hk-muted">Delibere cada decisão na Central de Decisões.</p></div><Button variant="outline" size="sm" asChild><Link href="/decisoes">Ver todas <ArrowRight aria-hidden /></Link></Button></div><div className="grid gap-3">{pendingDecisions.slice(0, 3).map((decision) => <Card key={decision.id_decision} className="p-4"><p className="font-semibold text-hk-deep">{decision.title}</p><p className="mt-1 text-sm text-hk-muted">{decision.decision_text}</p></Card>)}</div></section>
          ) : null}

          <section className="space-y-3" aria-labelledby="monthly-summary"><div><h2 id="monthly-summary" className="text-base font-semibold text-hk-deep">Resumo do mês</h2><p className="text-sm text-hk-muted">Indicadores consolidados das plataformas conectadas.</p></div><Card className="p-4"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"><Metric label="Alcance" value={metrics.snapshot?.reach.total} loading={metrics.isPending} /><Metric label="Visualizações" value={metrics.snapshot?.impressions.total} loading={metrics.isPending} /><Metric label="Audiência" value={metrics.snapshot?.followers.total} loading={metrics.isPending} /><Metric label="Tráfego" value={metrics.snapshot?.traffic.total} loading={metrics.isPending} /><Metric label="Busca" value={metrics.snapshot?.search.total} loading={metrics.isPending} /><Metric label="Conteúdos" value={posts} loading={metrics.isPending} /></div>{metrics.allQueriesFailed ? <p className="mt-4 text-sm text-hk-muted">Os indicadores do mês não puderam ser carregados agora. O ciclo e suas saídas continuam disponíveis.</p> : null}</Card></section>

          <section className="space-y-3" aria-labelledby="cycle-monitoring"><div><h2 id="cycle-monitoring" className="text-base font-semibold text-hk-deep">Acompanhamento do ciclo</h2><p className="text-sm text-hk-muted">Observações e interpretações organizadas pela data de execução.</p></div><Card className="px-5">{detailQuery.isPending ? <div className="hk-skeleton my-5 h-20 rounded-lg" /> : detail?.executions.length ? detail.executions.map((execution) => <ExecutionRow key={execution.id_execution} execution={execution} canManage={canManage} retrying={retryMutation.isPending && retryMutation.variables === execution.id_execution} onRetry={() => retryMutation.mutate(execution.id_execution, { onSuccess: () => toast.success("Execução enviada novamente para processamento."), onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível retomar a execução.") })} />) : <p className="py-5 text-sm text-hk-muted">A primeira atualização automática ainda não foi processada.</p>}</Card></section>
        </>
      ) : null}

      <section className="space-y-3" aria-labelledby="cycle-history"><div className="flex items-center justify-between gap-3"><div><h2 id="cycle-history" className="text-base font-semibold text-hk-deep">Histórico de competências</h2><p className="text-sm text-hk-muted">Ciclos anteriores e seus estados de encerramento.</p></div><Button variant="link" size="sm" asChild><Link href="/aprendizagem"><History aria-hidden /> Aprendizagem & Histórico</Link></Button></div><Card className="divide-y divide-hk-divider px-5">{historyQuery.isPending ? <div className="hk-skeleton my-5 h-16 rounded-lg" /> : historyQuery.data?.items.length ? historyQuery.data.items.map((cycle) => <div key={cycle.id_cycle} className="flex items-center justify-between gap-3 py-4"><div><p className="font-semibold capitalize text-hk-deep">{formatMonth(cycle.competence_month)}</p><p className="text-xs text-hk-muted">{cycle.execution_count ?? 0} execuções</p></div><Badge variant={cycle.status === "closed" ? "secondary" : "info"}>{cycle.status === "closed" ? "Encerrado" : cycle.status === "closing" ? "Encerrando" : "Em andamento"}</Badge></div>) : <p className="py-5 text-sm text-hk-muted">Nenhuma competência anterior.</p>}</Card></section>
    </div>
  );
}
