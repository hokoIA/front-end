"use client";

import { PageHeader } from "@/components/data-display/page-header";
import { DemoNotice } from "@/components/data-display/demo-notice";
import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarRange, History, Target } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const EXAMPLE_GOALS = [
  "Fortalecer o reconhecimento da marca",
  "Ampliar a presença de formatos educativos",
];

function StartCycleDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Iniciar ciclo operacional</DialogTitle>
          <DialogDescription>
            Defina o período mensal e confirme quais metas vigentes orientarão o ciclo.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cycle-start">Data inicial</Label>
              <Input id="cycle-start" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cycle-end">Data final</Label>
              <Input id="cycle-end" type="date" />
            </div>
          </div>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-hk-deep">Metas vigentes</legend>
            <p className="text-sm text-hk-muted">O ciclo utiliza essas referências sem recriá-las.</p>
            {EXAMPLE_GOALS.map((goal, index) => (
              <label key={goal} className="flex items-start gap-3 rounded-xl border border-hk-border-subtle bg-hk-surface-muted/60 p-3 text-sm text-hk-ink">
                <Checkbox defaultChecked={index === 0} aria-label={goal} />
                <span>{goal}</span>
              </label>
            ))}
          </fieldset>
          <p role="note" className="text-xs text-hk-muted">
            Estrutura demonstrativa: nenhuma informação será salva nesta etapa visual.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button disabled>Confirmar início</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CyclesPreview() {
  const { selected, isReady, isLoadingCustomers } = useSelectedCustomer();
  const [startOpen, setStartOpen] = useState(false);

  if (!isReady || isLoadingCustomers) {
    return <ContextPageLoadingState title="Ciclos Operacionais" description="Organize períodos mensais e as metas vigentes que orientam a operação." />;
  }

  if (!selected) {
    return (
      <div className="hk-page space-y-5 py-7">
        <PageHeader title="Ciclos Operacionais" description="Organize períodos mensais e as metas vigentes que orientam a operação." />
        <CustomerContextEmptyState area="os Ciclos Operacionais" />
      </div>
    );
  }

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader
        eyebrow={selected.name}
        title="Ciclos Operacionais"
        description="Organize o período mensal e as metas vigentes que orientam a operação."
        actions={<Button className="w-full sm:w-auto" onClick={() => setStartOpen(true)}>Iniciar ciclo</Button>}
      />

      <DemoNotice>Os ciclos abaixo não pertencem ao cliente selecionado.</DemoNotice>

      <section aria-labelledby="current-cycle-heading" className="space-y-3">
        <h2 id="current-cycle-heading" className="text-base font-semibold text-hk-deep">Ciclo atual</h2>
        <Card className="p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-hk-deep">Ciclo mensal</h3>
                <Badge variant="info">Em andamento</Badge>
              </div>
              <p className="mt-2 flex items-center gap-2 text-sm text-hk-muted">
                <CalendarRange aria-hidden className="size-4" /> Período mensal definido pela agência
              </p>
            </div>
          </div>
          <div className="mt-5 border-t border-hk-border-subtle pt-4">
            <p className="hk-overline">Metas que orientam este ciclo</p>
            <ul className="mt-3 grid gap-2 md:grid-cols-2">
              {EXAMPLE_GOALS.map((goal) => (
                <li key={goal} className="flex gap-2 rounded-lg bg-hk-surface-muted p-3 text-sm text-hk-ink">
                  <Target aria-hidden className="mt-0.5 size-4 shrink-0 text-hk-action" /> {goal}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </section>

      <section aria-labelledby="cycle-history-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="cycle-history-heading" className="text-base font-semibold text-hk-deep">Ciclos encerrados</h2>
          <Button variant="link" size="sm" asChild><Link href="/aprendizagem"><History aria-hidden /> Consultar Aprendizagem</Link></Button>
        </div>
        <Card className="p-5 text-sm text-hk-muted">
          Os ciclos encerrados aparecerão aqui com acesso à Aprendizagem preservada de cada período.
        </Card>
      </section>

      <StartCycleDialog open={startOpen} onOpenChange={setStartOpen} />
    </div>
  );
}
