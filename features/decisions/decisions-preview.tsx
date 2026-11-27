"use client";

import { PageHeader } from "@/components/data-display/page-header";
import { DemoNotice } from "@/components/data-display/demo-notice";
import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CalendarRange, Lightbulb } from "lucide-react";
import Link from "next/link";

export function DecisionsPreview() {
  const { selected, isReady, isLoadingCustomers } = useSelectedCustomer();

  if (!isReady || isLoadingCustomers) {
    return <ContextPageLoadingState title="Central de Decisões" description="Delibere ajustes pontuais identificados durante o ciclo operacional vigente." />;
  }

  if (!selected) {
    return (
      <div className="hk-page space-y-5 py-7">
        <PageHeader title="Central de Decisões" description="Delibere ajustes pontuais identificados durante o ciclo operacional vigente." />
        <CustomerContextEmptyState area="a Central de Decisões" />
      </div>
    );
  }

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader
        eyebrow={selected.name}
        title="Central de Decisões"
        description="Delibere ajustes pontuais identificados durante o ciclo operacional vigente."
        actions={<Button variant="outline" asChild className="w-full sm:w-auto"><Link href="/ciclos">Abrir ciclo atual</Link></Button>}
      />

      <DemoNotice>Nenhuma deliberação desta página é salva.</DemoNotice>

      <section aria-labelledby="pending-decisions-heading" className="space-y-3">
        <div>
          <h2 id="pending-decisions-heading" className="text-base font-semibold text-hk-deep">Pede atenção</h2>
          <p className="mt-1 text-sm text-hk-muted">Decisões pendentes têm prioridade porque podem exigir correção ainda dentro do ciclo.</p>
        </div>
        <Card className="space-y-4 border-hk-action/25 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Decisão pendente</Badge>
            <span className="flex items-center gap-1.5 text-xs text-hk-muted"><CalendarRange aria-hidden className="size-3.5" /> Ciclo operacional vigente</span>
          </div>
          <div className="flex gap-3">
            <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-hk-action" />
            <div>
              <h3 className="font-semibold text-hk-deep">Revisar a distribuição da pauta no período restante</h3>
              <p className="mt-2 text-sm leading-6 text-hk-ink">Ajuste pontual para o ciclo atual, sem alterar a direção estratégica vigente.</p>
              <p className="mt-2 text-sm text-hk-muted">Fundamento: sinais observados durante a execução rotineira do ciclo.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-hk-border-subtle pt-4">
            <Button size="sm" disabled className="w-full sm:w-auto">Aceitar decisão</Button>
            <Button size="sm" variant="outline" disabled className="w-full sm:w-auto">Recusar</Button>
          </div>
        </Card>
      </section>

      <section aria-labelledby="deliberated-heading" className="space-y-3">
        <h2 id="deliberated-heading" className="text-base font-semibold text-hk-deep">Deliberadas neste ciclo</h2>
        <Card className="p-5 text-sm text-hk-muted">
          As decisões aceitas ou recusadas do ciclo vigente aparecerão aqui enquanto forem relevantes para sua operação.
        </Card>
      </section>

      <Card className="bg-hk-info-soft/55 p-5 text-sm text-hk-muted">
        Decisões rotineiras não atravessam ciclos. Ao encerrar o período, a Aprendizagem preserva a avaliação do que aconteceu sem manter correções antigas como vigentes.
      </Card>
    </div>
  );
}
