"use client";

import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { PageHeader } from "@/components/data-display/page-header";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useAcceptOperationalDecisionMutation,
  useDiscardOperationalDecisionMutation,
  useOperationalDecisionsQuery,
} from "@/hooks/api/use-operational-cycles-queries";
import { useRbacMeQuery } from "@/hooks/api/use-rbac-queries";
import { rbacAllows } from "@/lib/types/rbac";
import type { OperationalDecision } from "@/lib/types/operational-cycles";
import { CalendarRange, Lightbulb } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

function formatDate(value?: string) {
  if (!value) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value.slice(0, 10)}T12:00:00Z`));
}

function DecisionCard({ decision, canManage, busy, onAccept, onDiscard }: { decision: OperationalDecision; canManage: boolean; busy: boolean; onAccept: () => void; onDiscard: () => void }) {
  return (
    <Card className="space-y-4 border-hk-action/25 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={decision.status === "accepted" ? "success" : undefined}>{decision.status === "accepted" ? "Aceita" : "Decisão pendente"}</Badge>
        <span className="flex items-center gap-1.5 text-xs text-hk-muted"><CalendarRange aria-hidden className="size-3.5" />{formatDate(decision.operational_date)}</span>
      </div>
      <div className="flex gap-3">
        <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-hk-action" />
        <div><h3 className="font-semibold text-hk-deep">{decision.title}</h3><p className="mt-2 text-sm leading-6 text-hk-ink">{decision.decision_text}</p><p className="mt-2 text-sm text-hk-muted">Fundamento: {decision.rationale}</p>{decision.expected_impact ? <p className="mt-1 text-sm text-hk-muted">Impacto esperado: {decision.expected_impact}</p> : null}</div>
      </div>
      {decision.status === "pending" && canManage ? <div className="flex flex-wrap gap-2 border-t border-hk-border-subtle pt-4"><Button size="sm" disabled={busy} onClick={onAccept}>Aceitar decisão</Button><Button size="sm" variant="outline" disabled={busy} onClick={onDiscard}>Descartar</Button></div> : null}
    </Card>
  );
}

export function DecisionsPreview() {
  const { selected, isReady, isLoadingCustomers } = useSelectedCustomer();
  const { data: rbac } = useRbacMeQuery();
  const idCustomer = selected ? String(selected.id_customer) : null;
  const decisionsQuery = useOperationalDecisionsQuery(idCustomer);
  const acceptMutation = useAcceptOperationalDecisionMutation(idCustomer ?? "");
  const discardMutation = useDiscardOperationalDecisionMutation(idCustomer ?? "");
  const canManage = rbacAllows(rbac, "operational:manage");
  const decisions = decisionsQuery.data?.items ?? [];
  const pending = decisions.filter((decision) => decision.status === "pending");
  const accepted = decisions.filter((decision) => decision.status === "accepted");
  const mutate = (kind: "accept" | "discard", idDecision: string) => {
    const mutation = kind === "accept" ? acceptMutation : discardMutation;
    mutation.mutate(idDecision, { onSuccess: () => toast.success(kind === "accept" ? "Decisão aceita para o ciclo vigente." : "Decisão descartada."), onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível atualizar a decisão.") });
  };

  if (!isReady || isLoadingCustomers) return <ContextPageLoadingState title="Central de Decisões" description="Delibere ajustes pontuais identificados durante o ciclo operacional vigente." />;
  if (!selected) return <div className="hk-page space-y-5 py-7"><PageHeader title="Central de Decisões" description="Delibere ajustes pontuais identificados durante o ciclo operacional vigente." /><CustomerContextEmptyState area="a Central de Decisões" /></div>;

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader eyebrow={selected.name} title="Central de Decisões" description="Delibere ajustes pontuais identificados durante o ciclo operacional vigente." actions={<Button variant="outline" asChild className="w-full sm:w-auto"><Link href="/ciclos">Abrir ciclo atual</Link></Button>} />
      {decisionsQuery.isPending ? <Card className="p-5"><div className="hk-skeleton h-24 rounded-lg" /></Card> : decisionsQuery.isError ? <Card className="p-5 text-sm text-hk-danger">Não foi possível consultar as decisões do ciclo.</Card> : <><section aria-labelledby="pending-decisions-heading" className="space-y-3"><div><h2 id="pending-decisions-heading" className="text-base font-semibold text-hk-deep">Pede atenção</h2><p className="mt-1 text-sm text-hk-muted">Decisões pendentes têm prioridade porque podem exigir correção ainda dentro do ciclo.</p></div>{pending.length ? pending.map((decision) => <DecisionCard key={decision.id_decision} decision={decision} canManage={canManage} busy={acceptMutation.isPending || discardMutation.isPending} onAccept={() => mutate("accept", decision.id_decision)} onDiscard={() => mutate("discard", decision.id_decision)} />) : <Card className="p-5 text-sm text-hk-muted">Nenhuma decisão pede atenção neste ciclo.</Card>}</section><section aria-labelledby="deliberated-heading" className="space-y-3"><h2 id="deliberated-heading" className="text-base font-semibold text-hk-deep">Aceitas neste ciclo</h2>{accepted.length ? accepted.map((decision) => <DecisionCard key={decision.id_decision} decision={decision} canManage={false} busy={false} onAccept={() => undefined} onDiscard={() => undefined} />) : <Card className="p-5 text-sm text-hk-muted">Nenhuma decisão foi aceita neste ciclo.</Card>}</section></>}
      <Card className="bg-hk-info-soft/55 p-5 text-sm text-hk-muted">Decisões rotineiras não atravessam ciclos. Ao encerrar o período, a Aprendizagem preserva a avaliação do que aconteceu sem manter correções antigas como vigentes.</Card>
    </div>
  );
}
