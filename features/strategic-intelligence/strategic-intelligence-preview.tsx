"use client";

import { PageHeader } from "@/components/data-display/page-header";
import { DemoNotice } from "@/components/data-display/demo-notice";
import { CustomerContextEmptyState } from "@/components/data-display/customer-context-empty-state";
import { ContextPageLoadingState } from "@/components/data-display/context-page-loading-state";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PermissionGate } from "@/components/auth/permission-gate";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Clock3, Lightbulb, Target } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type ExampleDecision = {
  id: string;
  title: string;
  proposed: string;
  evidence: string;
  status: "pending" | "rejected";
};

type ExampleExecution = {
  id: string;
  label: string;
  reason: string;
  status: "completed" | "running" | "failed";
  observation: string | null;
  observationSources?: string[];
  interpretation: string | null;
  interpretationBasis?: string[];
  decisions: ExampleDecision[];
};

// Exemplos de estrutura visual. Não pertencem ao cliente selecionado nem vêm do Gateway.
const EXAMPLE_EXECUTIONS: ExampleExecution[] = [
  {
    id: "example-recent",
    label: "Acompanhamento estratégico",
    reason: "Acompanhamento estratégico",
    status: "completed",
    observation: "Os materiais de contexto registram reconhecimento de marca e educação do público como prioridades vigentes.",
    observationSources: ["Briefing estratégico", "Diretrizes de marca"],
    interpretation: "As prioridades declaradas sustentam uma direção de comunicação educativa e recorrente. Esta leitura depende das fontes disponíveis e não demonstra impacto nos resultados.",
    interpretationBasis: ["Prioridades registradas nos materiais", "Direção estratégica vigente"],
    decisions: [
      {
        id: "example-decision",
        title: "Consolidar educação do público como direção estratégica",
        proposed: "Manter uma linha estratégica contínua de educação do público, com linguagem clara e coerente com o posicionamento registrado.",
        evidence: "Fundamentada pelo briefing estratégico e pelas diretrizes de marca disponíveis.",
        status: "pending",
      },
    ],
  },
  {
    id: "example-no-decision",
    label: "Acompanhamento anterior",
    reason: "Acompanhamento estratégico",
    status: "completed",
    observation: "As referências consultadas permanecem compatíveis com a direção estratégica vigente.",
    interpretation: "Não foram encontrados fundamentos suficientes para propor uma mudança de direção.",
    decisions: [],
  },
  {
    id: "example-rejected",
    label: "Revisão anterior",
    reason: "Acompanhamento estratégico",
    status: "completed",
    observation: "Registros observados permanecem disponíveis depois da deliberação.",
    interpretation: "Os fundamentos continuam consultáveis, mesmo quando a decisão não é adotada.",
    decisions: [
      {
        id: "example-rejected-decision",
        title: "Ampliar o escopo de canais da estratégia",
        proposed: "Distribuir a direção estratégica para novos canais antes de consolidar os atuais.",
        evidence: "A direção vigente não foi alterada após a recusa.",
        status: "rejected",
      },
    ],
  },
  {
    id: "example-running",
    label: "Revisão após encerramento operacional",
    reason: "Solicitação do Admin",
    status: "running",
    observation: "A aprendizagem do ciclo foi recebida e incorporada como fonte desta execução.",
    interpretation: null,
    decisions: [],
  },
  {
    id: "example-failed",
    label: "Atualização interrompida",
    reason: "Acompanhamento estratégico",
    status: "failed",
    observation: "A saída concluída de Observar permanece disponível.",
    interpretation: null,
    decisions: [],
  },
];

function decisionState(execution: ExampleExecution): string {
  if (execution.status === "running") return "Interpretar em andamento · Observar disponível";
  if (execution.status === "failed") return "Falha em Interpretar · Observar preservado";
  if (execution.decisions.some((decision) => decision.status === "pending")) return "Contém decisão pendente";
  if (execution.decisions.some((decision) => decision.status === "rejected")) return "Decisão recusada, preservada no histórico";
  return "Sem decisões nesta execução";
}

function executionBadge(execution: ExampleExecution): {
  label: string;
  variant: "default" | "secondary" | "info" | "success";
} {
  if (execution.status === "running") return { label: "Em andamento", variant: "info" };
  if (execution.status === "failed") return { label: "Atenção", variant: "secondary" };
  if (execution.decisions.some((decision) => decision.status === "pending")) {
    return { label: "Decisão pendente", variant: "default" };
  }
  if (execution.decisions.some((decision) => decision.status === "rejected")) {
    return { label: "Deliberada", variant: "secondary" };
  }
  return { label: "Concluída", variant: "success" };
}

function CurrentProgress() {
  const stages = [
    { label: "Observar", detail: "Concluído", attention: false },
    { label: "Interpretar", detail: "Concluído", attention: false },
    { label: "Decidir", detail: "1 pendência", attention: true },
  ];
  return (
    <section aria-labelledby="progress-heading" className="space-y-3">
      <div>
        <h2 id="progress-heading" className="text-base font-semibold text-hk-deep">Acompanhamento atual</h2>
        <p className="mt-1 text-sm text-hk-muted">Situação da execução estratégica mais recente.</p>
      </div>
      <Card>
        <ol className="grid gap-3 p-5 sm:grid-cols-3">
        {stages.map((stage, index) => (
          <li key={stage.label} className="rounded-xl border border-hk-border-subtle bg-hk-surface-muted/55 p-4">
            <div className="flex items-center gap-2">
              <span className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${stage.attention ? "bg-hk-action text-white" : "bg-hk-success-soft text-hk-success"}`}>
                {stage.attention ? index + 1 : <Check aria-hidden className="size-3.5" />}
              </span>
              <p className="font-semibold text-hk-deep">{stage.label}</p>
            </div>
            <p className="mt-3 text-sm text-hk-muted">{stage.detail}</p>
          </li>
        ))}
        </ol>
      </Card>
    </section>
  );
}

function ExecutionStageStrip({ execution }: { execution: ExampleExecution }) {
  const hasPendingDecision = execution.decisions.some((decision) => decision.status === "pending");
  const stages = execution.status === "running"
    ? [
        { label: "Observar", state: "Concluído", tone: "success" as const },
        { label: "Interpretar", state: "Em andamento", tone: "info" as const },
        { label: "Decidir", state: "Aguardando", tone: "neutral" as const },
      ]
    : execution.status === "failed"
      ? [
          { label: "Observar", state: "Concluído", tone: "success" as const },
          { label: "Interpretar", state: "Não concluído", tone: "danger" as const },
          { label: "Decidir", state: "Indisponível", tone: "neutral" as const },
        ]
      : [
          { label: "Observar", state: "Concluído", tone: "success" as const },
          { label: "Interpretar", state: "Concluído", tone: "success" as const },
          {
            label: "Decidir",
            state: hasPendingDecision ? "Pede atenção" : execution.decisions.length ? "Deliberado" : "Sem decisão",
            tone: hasPendingDecision ? "attention" as const : "neutral" as const,
          },
        ];

  return (
    <ol aria-label="Andamento das etapas" className="grid gap-2 sm:grid-cols-3">
      {stages.map((stage, index) => (
        <li key={stage.label} className="flex items-center gap-3 rounded-xl border border-hk-border-subtle bg-hk-surface px-4 py-3">
          <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            stage.tone === "success"
              ? "bg-hk-success-soft text-hk-success"
              : stage.tone === "info"
                ? "bg-hk-info-soft text-hk-info"
                : stage.tone === "danger"
                  ? "bg-hk-danger-soft text-hk-danger"
                  : stage.tone === "attention"
                    ? "bg-hk-action text-white"
                    : "bg-hk-surface-strong text-hk-muted"
          }`}>
            {stage.tone === "success" ? <Check aria-hidden className="size-3.5" /> : stage.tone === "danger" ? <AlertCircle aria-hidden className="size-3.5" /> : index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-hk-deep">{stage.label}</p>
            <p className="mt-0.5 text-xs text-hk-muted">{stage.state}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function ExecutionDetail({
  execution,
  onBack,
}: {
  execution: ExampleExecution;
  onBack: () => void;
}) {
  const pending = execution.decisions.filter((decision) => decision.status === "pending");
  const rejected = execution.decisions.filter((decision) => decision.status === "rejected");
  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft aria-hidden /> Voltar ao histórico
      </Button>
      <div>
        <p className="hk-overline">{execution.reason}</p>
        <h2 className="mt-2 text-xl font-semibold text-hk-deep">{execution.label}</h2>
      </div>
      <ExecutionStageStrip execution={execution} />
      <nav aria-label="Saídas desta execução" className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild>
          <a href="#execution-decide">Decidir</a>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a href="#execution-interpret">Interpretar</a>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a href="#execution-observe">Observar</a>
        </Button>
      </nav>
      {execution.status === "running" ? (
        <Card role="status" className="p-5 text-sm text-hk-muted">
          Interpretar está em andamento. Você pode sair desta página e voltar depois; Observar já está disponível.
        </Card>
      ) : null}
      {execution.status === "failed" ? (
        <Card role="alert" className="p-5 text-sm text-hk-muted">
          Interpretar não foi concluído. A saída de Observar foi preservada e continuará disponível para consulta.
        </Card>
      ) : null}
      <section id="execution-decide" aria-labelledby="decisions-heading" className="scroll-mt-24 space-y-3">
        <div>
          <p className="hk-overline">03</p>
          <h3 id="decisions-heading" className="mt-1 text-base font-semibold text-hk-deep">Decidir</h3>
          <p className="mt-1 text-sm text-hk-muted">Decisões são deliberadas individualmente pelo Admin.</p>
        </div>
        {pending.map((decision) => (
          <Card key={decision.id} className="space-y-3 border-hk-action/25 p-5">
            <Badge>Aguardando deliberação</Badge>
            <h4 className="font-semibold text-hk-deep">{decision.title}</h4>
            <p className="text-sm text-hk-ink">{decision.proposed}</p>
            <p className="text-sm text-hk-muted">{decision.evidence}</p>
            <div className="flex flex-wrap gap-2">
                <Button size="sm" disabled className="w-full sm:w-auto">Editar e aceitar</Button>
                <Button size="sm" variant="outline" disabled className="w-full sm:w-auto">Recusar</Button>
            </div>
          </Card>
        ))}
        {rejected.map((decision) => (
          <Card key={decision.id} className="space-y-3 p-5">
            <Badge variant="secondary">Não adotada</Badge>
            <h4 className="font-semibold text-hk-deep">{decision.title}</h4>
            <p className="text-sm text-hk-ink">{decision.proposed}</p>
            <p className="text-sm text-hk-muted">{decision.evidence}</p>
          </Card>
        ))}
        {execution.decisions.length === 0 && execution.status === "completed" ? (
          <Card className="p-5 text-sm text-hk-muted" role="status">
            Esta execução não gerou decisões. Observar e Interpretar continuam disponíveis.
          </Card>
        ) : null}
        {execution.decisions.length === 0 && execution.status !== "completed" ? (
          <Card className="p-5 text-sm text-hk-muted">
            Decidir ainda não possui uma saída disponível nesta execução.
          </Card>
        ) : null}
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section id="execution-interpret" aria-labelledby="interpret-heading" className="scroll-mt-24">
          <Card className="h-full p-5">
            <p className="hk-overline">02</p>
            <h3 id="interpret-heading" className="mt-1 text-base font-semibold text-hk-deep">Interpretar</h3>
            <p className="mt-3 text-sm leading-6 text-hk-ink">{execution.interpretation ?? (execution.status === "failed" ? "Esta etapa falhou; nenhuma saída foi produzida." : "Saída ainda não disponível.")}</p>
            {execution.interpretationBasis?.length ? (
              <div className="mt-5 border-t border-hk-border-subtle pt-4">
                <p className="hk-overline">Fundamentação consultada</p>
                <ul className="mt-2 space-y-1 text-sm text-hk-muted">
                  {execution.interpretationBasis.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
            ) : null}
          </Card>
        </section>
        <section id="execution-observe" aria-labelledby="observe-heading" className="scroll-mt-24">
          <Card className="h-full p-5">
            <p className="hk-overline">01</p>
            <h3 id="observe-heading" className="mt-1 text-base font-semibold text-hk-deep">Observar</h3>
            <p className="mt-3 text-sm leading-6 text-hk-ink">{execution.observation ?? "Aguardando saída de Observar."}</p>
            {execution.observationSources?.length ? (
              <div className="mt-5 border-t border-hk-border-subtle pt-4">
                <p className="hk-overline">Fontes consultadas</p>
                <ul className="mt-2 space-y-1 text-sm text-hk-muted">
                  {execution.observationSources.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
            ) : null}
          </Card>
        </section>
      </div>
    </div>
  );
}

function PreviewContent() {
  const { selected, isReady, isLoadingCustomers } = useSelectedCustomer();
  const [selectedExecutionId, setSelectedExecutionId] = useState<string | null>(null);
  const execution = EXAMPLE_EXECUTIONS.find((item) => item.id === selectedExecutionId);

  if (!isReady || isLoadingCustomers) {
    return <ContextPageLoadingState title="Análises Estratégicas" description="Acompanhe execuções, saídas estratégicas e decisões que pedem atenção." />;
  }
  if (!selected) {
    return (
      <div className="hk-page space-y-5 py-7">
        <PageHeader title="Análises Estratégicas" description="Acompanhe execuções, saídas estratégicas e decisões que pedem atenção." />
        <CustomerContextEmptyState area="as Análises Estratégicas" />
      </div>
    );
  }

  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <PageHeader
        eyebrow={selected.name}
        title="Análises Estratégicas"
        description="Acompanhe as saídas estratégicas e as decisões que pedem atenção."
        actions={
          <>
            <Button variant="outline" asChild className="w-full sm:w-auto"><Link href="/analises/legado">Análise pontual</Link></Button>
            <Button disabled className="w-full sm:w-auto">Nova execução</Button>
          </>
        }
      />
      <DemoNotice>Esta visualização não utiliza informações do cliente e nenhuma ação é salva.</DemoNotice>
      {execution ? (
        <ExecutionDetail execution={execution} onBack={() => setSelectedExecutionId(null)} />
      ) : (
        <>
          <section aria-labelledby="attention-heading" className="space-y-3">
            <h2 id="attention-heading" className="text-base font-semibold text-hk-deep">Pede atenção</h2>
            <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 gap-3">
                <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-hk-action" />
                <div>
                  <p className="font-semibold text-hk-deep">Consolidar educação do público como direção estratégica</p>
                  <p className="mt-1 text-sm text-hk-muted">Leia a direção sugerida e seus fundamentos antes de decidir.</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setSelectedExecutionId("example-recent")}>
                Consultar <ArrowRight aria-hidden />
              </Button>
            </Card>
          </section>
          <CurrentProgress />
          <section aria-labelledby="latest-heading" className="space-y-3">
            <h2 id="latest-heading" className="text-base font-semibold text-hk-deep">Última atualização</h2>
            <Card className="grid gap-5 p-5 md:grid-cols-2">
              <div>
                <p className="hk-overline">Observar · parte da saída</p>
                <p className="mt-2 text-sm leading-6 text-hk-ink">{EXAMPLE_EXECUTIONS[0].observation}</p>
              </div>
              <div>
                <p className="hk-overline">Interpretar · parte da saída</p>
                <p className="mt-2 text-sm leading-6 text-hk-ink">{EXAMPLE_EXECUTIONS[0].interpretation}</p>
              </div>
            </Card>
          </section>
          <section aria-labelledby="history-heading" className="space-y-3">
            <h2 id="history-heading" className="text-base font-semibold text-hk-deep">Histórico de execuções</h2>
            {EXAMPLE_EXECUTIONS.length === 0 ? (
              <Card className="p-5 text-sm text-hk-muted" role="status">
                Ainda não há execuções estratégicas para este cliente.
              </Card>
            ) : <Card>
              <ul className="divide-y divide-hk-border-subtle">
              {EXAMPLE_EXECUTIONS.map((item) => (
                <li key={item.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="flex min-w-0 items-center gap-2 font-semibold text-hk-deep"><Clock3 aria-hidden className="size-4 shrink-0" /><span className="truncate">{item.label}</span></p>
                      <Badge variant={executionBadge(item).variant}>{executionBadge(item).label}</Badge>
                    </div>
                    <p className="mt-1.5 text-sm text-hk-muted">{decisionState(item)}</p>
                  </div>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setSelectedExecutionId(item.id)}>Abrir saídas</Button>
                </li>
              ))}
              </ul>
            </Card>}
          </section>
          <Button variant="link" asChild><Link href="/metas"><Target aria-hidden /> Planejamento Estratégico</Link></Button>
        </>
      )}
    </div>
  );
}

export function StrategicIntelligencePreview() {
  return (
    <PermissionGate
      permission="page:analyses:view"
      fallback={<p role="alert" className="hk-page py-8 text-sm text-hk-muted">Sem permissão para acessar esta área.</p>}
    >
      <PreviewContent />
    </PermissionGate>
  );
}
