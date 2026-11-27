"use client";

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
import { useExtendStrategicGoalMutation } from "@/hooks/api/use-strategic-executions-queries";
import type { StrategicGoal } from "@/lib/types/strategic-executions";
import { CalendarClock, Target } from "lucide-react";
import { useState } from "react";

const publicationLabels: Record<NonNullable<StrategicGoal["publication_status"]>, string> = {
  queued: "Direção aguardando publicação",
  publishing: "Publicando direção",
  published: "Direção publicada",
  failed: "Falha ao publicar direção",
  superseded: "Publicação substituída",
};

function dateLabel(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : "Data indisponível";
}

function validityRemainingLabel(value: string, now = new Date()) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;

  const endDay = Date.UTC(year, month - 1, day);
  const currentDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const remainingDays = Math.ceil((endDay - currentDay) / 86_400_000);

  if (remainingDays < 0) return "A validade terminou; o status será atualizado na próxima consulta.";
  if (remainingDays === 0) return "A validade termina hoje.";
  if (remainingDays === 1) return "A validade termina amanhã.";
  return `Faltam ${remainingDays} dias para o término da validade.`;
}

function ExtendGoalDialog({ goal, idCustomer }: { goal: StrategicGoal; idCustomer: string }) {
  const mutation = useExtendStrategicGoalMutation(idCustomer);
  const [open, setOpen] = useState(false);
  const [newEndsOn, setNewEndsOn] = useState("");

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      mutation.reset();
      setNewEndsOn("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <Button size="sm" variant="outline" onClick={() => changeOpen(true)}>Prorrogar validade</Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Prorrogar meta estratégica</DialogTitle>
          <DialogDescription>
            A nova data deve ser posterior a {dateLabel(goal.ends_on)}. A prorrogação preserva o histórico de validade.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-hk-deep" htmlFor={`strategic-goal-end-${goal.id_strategic_goal}`}>
            Nova data final
          </label>
          <Input
            id={`strategic-goal-end-${goal.id_strategic_goal}`}
            type="date"
            min={goal.ends_on.slice(0, 10)}
            value={newEndsOn}
            onChange={(event) => setNewEndsOn(event.target.value)}
          />
        </div>
        {mutation.isError ? <p className="text-sm text-hk-danger" role="alert">{mutation.error.message || "Não foi possível prorrogar esta meta."}</p> : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>Cancelar</Button>
          <Button
            disabled={!newEndsOn || newEndsOn <= goal.ends_on.slice(0, 10) || mutation.isPending}
            onClick={() => mutation.mutate(
              {
                idGoal: goal.id_strategic_goal,
                expectedVersion: goal.version,
                newEndsOn,
              },
              { onSuccess: () => setOpen(false) },
            )}
          >
            {mutation.isPending ? "Salvando…" : "Confirmar prorrogação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StrategicGoalCard({
  goal,
  idCustomer,
  canManage,
}: {
  goal: StrategicGoal;
  idCustomer: string;
  canManage: boolean;
}) {
  const validityRemaining = goal.status === "active" ? validityRemainingLabel(goal.ends_on) : null;

  return (
    <li>
      <Card className="space-y-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Badge variant={goal.status === "active" ? "success" : "secondary"}>
                {goal.status === "active" ? "Vigente" : "Inativa"}
              </Badge>
              {goal.publication_status ? (
                <Badge variant={goal.publication_status === "published" ? "success" : "outline"}>
                  {publicationLabels[goal.publication_status]}
                </Badge>
              ) : null}
            </div>
            <h3 className="font-semibold text-hk-deep">{goal.title}</h3>
          </div>
          {canManage ? <ExtendGoalDialog goal={goal} idCustomer={idCustomer} /> : null}
        </div>
        <p className="whitespace-pre-wrap text-sm leading-6 text-hk-ink">{goal.description}</p>
        {validityRemaining ? (
          <div className="flex items-start gap-2 rounded-lg border border-hk-border-subtle bg-hk-surface-muted/70 px-3 py-2 text-sm text-hk-ink">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-hk-action" aria-hidden />
            <span>{validityRemaining}</span>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-hk-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-3.5" aria-hidden />
            Válida de {dateLabel(goal.starts_on)} a {dateLabel(goal.ends_on)}
          </span>
          {goal.extensions.length > 0 ? <span>{goal.extensions.length} {goal.extensions.length === 1 ? "prorrogação" : "prorrogações"}</span> : null}
        </div>
      </Card>
    </li>
  );
}

export function StrategicGoalsSection({
  idCustomer,
  goals,
  loading,
  error,
  canManage,
  onRetry,
}: {
  idCustomer: string;
  goals: StrategicGoal[];
  loading: boolean;
  error: boolean;
  canManage: boolean;
  onRetry: () => void;
}) {
  return (
    <section className="space-y-4" aria-labelledby="strategic-goals-heading">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-hk-info-soft text-hk-action">
          <Target className="size-5" aria-hidden />
        </span>
        <div>
          <h2 id="strategic-goals-heading" className="font-semibold text-hk-deep">Metas originadas de decisões estratégicas</h2>
          <p className="mt-1 text-sm text-hk-muted">Direcionamentos aceitos pelo Admin, com validade própria e sem KPI artificial.</p>
        </div>
      </div>
      {loading ? <Card className="p-5 text-sm text-hk-muted" role="status">Carregando metas estratégicas…</Card> : null}
      {error ? (
        <Card className="flex flex-wrap items-center gap-3 p-5 text-sm text-hk-muted" role="alert">
          Não foi possível consultar as metas estratégicas.
          <Button size="sm" variant="outline" onClick={onRetry}>Tentar novamente</Button>
        </Card>
      ) : null}
      {!loading && !error && goals.length === 0 ? (
        <Card className="p-5 text-sm text-hk-muted">Nenhuma decisão estratégica aceita para este cliente.</Card>
      ) : null}
      {goals.length > 0 ? (
        <ul className="space-y-3">
          {goals.map((goal) => (
            <StrategicGoalCard key={goal.id_strategic_goal} goal={goal} idCustomer={idCustomer} canManage={canManage} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}
