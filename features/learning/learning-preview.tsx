"use client";

import { PageHeader } from "@/components/data-display/page-header";
import { DemoNotice } from "@/components/data-display/demo-notice";
import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, BookOpenCheck, CalendarRange, Search } from "lucide-react";
import { useMemo, useState } from "react";

type ExampleCycleLearning = {
  id: string;
  label: string;
  period: string;
  status: "available" | "preparing";
};

const EXAMPLE_CYCLES: ExampleCycleLearning[] = [
  { id: "cycle-previous", label: "Ciclo mensal", period: "Período encerrado", status: "available" },
  { id: "cycle-preparing", label: "Ciclo anterior", period: "Período encerrado", status: "preparing" },
];

function LearningDetail({ cycle, onBack }: { cycle: ExampleCycleLearning; onBack: () => void }) {
  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft aria-hidden /> Voltar aos ciclos</Button>
      <div>
        <p className="hk-overline">{cycle.period}</p>
        <h2 className="mt-2 text-xl font-semibold text-hk-deep">Aprendizagem · {cycle.label}</h2>
      </div>
      {cycle.status === "preparing" ? (
        <Card role="status" className="p-5 text-sm text-hk-muted">
          A Aprendizagem deste ciclo ainda está sendo preparada. O ciclo permanece acessível no histórico.
        </Card>
      ) : (
        <>
          <Card className="p-5">
            <p className="hk-overline">Panorama do ciclo</p>
            <p className="mt-3 text-sm leading-6 text-hk-ink">
              Síntese do período, reunindo contexto, resultados observados e limites das informações disponíveis.
            </p>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="font-semibold text-hk-deep">Resultados observados</h3>
              <p className="mt-2 text-sm leading-6 text-hk-muted">
                Evidências do período aparecem com suas fontes e sem afirmar causalidade apenas por proximidade temporal.
              </p>
            </Card>
            <Card className="p-5">
              <h3 className="font-semibold text-hk-deep">Decisões adotadas</h3>
              <p className="mt-2 text-sm leading-6 text-hk-muted">
                Decisões aceitas pertinentes podem ser avaliadas aqui; elas não retornam como pendências do próximo ciclo.
              </p>
            </Card>
          </div>
          <Card className="border-hk-action/20 p-5">
            <div className="flex gap-3">
              <BookOpenCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-hk-action" />
              <div>
                <h3 className="font-semibold text-hk-deep">Aprendizagem consolidada</h3>
                <p className="mt-2 text-sm leading-6 text-hk-ink">
                  Documento preservado como contexto para a inteligência estratégica e para consultas futuras da agência.
                </p>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

export function LearningPreview() {
  const { selected, isReady, isLoadingCustomers } = useSelectedCustomer();
  const [query, setQuery] = useState("");
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);
  const selectedCycle = EXAMPLE_CYCLES.find((cycle) => cycle.id === selectedCycleId);
  const cycles = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    return normalized ? EXAMPLE_CYCLES.filter((cycle) => `${cycle.label} ${cycle.period}`.toLocaleLowerCase("pt-BR").includes(normalized)) : EXAMPLE_CYCLES;
  }, [query]);

  if (!isReady || isLoadingCustomers) {
    return <ContextPageLoadingState title="Aprendizagem & Histórico" description="Consulte ciclos encerrados e sua Aprendizagem consolidada." />;
  }

  if (!selected) {
    return (
      <div className="hk-page space-y-5 py-7">
        <PageHeader title="Aprendizagem & Histórico" description="Consulte ciclos encerrados e sua Aprendizagem consolidada." />
        <CustomerContextEmptyState area="a Aprendizagem e o histórico" />
      </div>
    );
  }

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader
        eyebrow={selected.name}
        title="Aprendizagem & Histórico"
        description="Encontre um ciclo encerrado e consulte sua Aprendizagem consolidada."
      />
      <DemoNotice>O conteúdo abaixo não pertence ao cliente selecionado.</DemoNotice>

      {selectedCycle ? <LearningDetail cycle={selectedCycle} onBack={() => setSelectedCycleId(null)} /> : (
        <section aria-labelledby="cycles-history-heading" className="space-y-4">
          <div>
            <h2 id="cycles-history-heading" className="text-base font-semibold text-hk-deep">Ciclos encerrados</h2>
            <p className="mt-1 text-sm text-hk-muted">Primeiro escolha o ciclo; depois consulte a Aprendizagem preservada daquele período.</p>
          </div>
          <div className="relative max-w-lg">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-hk-muted" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Buscar ciclo ou período" aria-label="Buscar no histórico de ciclos" />
          </div>
          {cycles.length ? (
            <Card>
              <ul className="divide-y divide-hk-border-subtle">
                {cycles.map((cycle) => (
                  <li key={cycle.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-hk-deep">{cycle.label}</p>
                        <Badge variant={cycle.status === "available" ? "success" : "info"}>{cycle.status === "available" ? "Aprendizagem disponível" : "Em preparação"}</Badge>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-hk-muted"><CalendarRange aria-hidden className="size-4" /> {cycle.period}</p>
                    </div>
                    <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setSelectedCycleId(cycle.id)}>Consultar <ArrowRight aria-hidden /></Button>
                  </li>
                ))}
              </ul>
            </Card>
          ) : <Card className="p-5 text-sm text-hk-muted">Nenhum ciclo encontrado para esta busca.</Card>}
        </section>
      )}
    </div>
  );
}
