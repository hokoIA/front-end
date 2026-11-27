"use client";

import { GoalCreateFlow } from "@/features/goals/components/goal-create-flow";
import { GoalDetailView } from "@/features/goals/components/goal-detail-view";
import { GoalSuggestionFlow } from "@/features/goals/components/goal-suggestion-flow";
import { GoalsEmptyState } from "@/features/goals/components/goals-empty-state";
import { GoalsErrorState } from "@/features/goals/components/goals-error-state";
import { GoalsFiltersToolbar } from "@/features/goals/components/goals-filters-toolbar";
import { GoalsList } from "@/features/goals/components/goals-list";
import { GoalsNoCustomerState } from "@/features/goals/components/goals-no-customer-state";
import { GoalsOverviewBar } from "@/features/goals/components/goals-overview-bar";
import { GoalsPageHeader } from "@/features/goals/components/goals-page-header";
import { StrategicGoalsSection } from "@/features/goals/components/strategic-goals-section";
import { defaultPlanningFilters } from "@/features/goals/types/filters";
import type { GoalSuggestion } from "@/features/goals/types/suggestions";
import type { GoalUiModel } from "@/features/goals/types/ui";
import { computePlanningOverview } from "@/features/goals/utils/compute-planning-overview";
import { filterPlanningGoals } from "@/features/goals/utils/filter-goals";
import { normalizeGoal } from "@/features/goals/utils/normalize-goal";
import { useAuthStatusQuery } from "@/hooks/api/use-auth-queries";
import { useGoalsQuery } from "@/hooks/api/use-goals-queries";
import { useRbacMeQuery } from "@/hooks/api/use-rbac-queries";
import { useStrategicGoalsQuery } from "@/hooks/api/use-strategic-executions-queries";
import { rbacAllows } from "@/lib/types/rbac";
import { useSelectedCustomer } from "@/components/providers/selected-customer-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Target } from "lucide-react";
import { useMemo, useState } from "react";

export function PlanningHubView() {
  const { data: auth } = useAuthStatusQuery();
  const authed = auth?.authenticated === true;
  const { customers, selected, isReady, isLoadingCustomers } = useSelectedCustomer();
  const contextCustomer = selected?.id_customer ?? "all";
  const listParams = selected ? { id_customer: selected.id_customer } : null;
  const { data: rbac } = useRbacMeQuery();
  const canReadStrategicGoals = rbacAllows(rbac, "strategic:direction:read");
  const canManageStrategicGoals = rbacAllows(rbac, "strategic:manage");

  const {
    data: goalsRaw = [],
    isPending: goalsLoading,
    isError: goalsError,
    error: goalsErr,
    refetch,
  } = useGoalsQuery(authed && isReady && Boolean(selected), listParams);
  const strategicGoals = useStrategicGoalsQuery(
    selected?.id_customer ?? null,
    authed && isReady && canReadStrategicGoals,
  );

  const [filters, setFilters] = useState(defaultPlanningFilters);
  const [createOpen, setCreateOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [detailGoal, setDetailGoal] = useState<GoalUiModel | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [suggestionSeed, setSuggestionSeed] = useState<GoalSuggestion | null>(
    null,
  );

  const customersById = useMemo(
    () => new Map(customers.map((c) => [String(c.id_customer), c.name])),
    [customers],
  );

  const normalized = useMemo(
    () =>
      goalsRaw.map((g, i) => {
        const n = normalizeGoal(g, i);
        const cid = n.customerId;
        if (cid && !n.customerName) {
          const nm = customersById.get(String(cid));
          if (nm) return { ...n, customerName: nm };
        }
        return n;
      }),
    [goalsRaw, customersById],
  );

  const filtered = useMemo(
    () => filterPlanningGoals(normalized, filters, contextCustomer),
    [normalized, filters, contextCustomer],
  );

  const overview = useMemo(
    () => computePlanningOverview(normalized, contextCustomer),
    [normalized, contextCustomer],
  );
  const strategicActive = strategicGoals.data?.items.filter((goal) => goal.status === "active").length ?? 0;
  const currentDirectionCount = overview.active + strategicActive;

  const requireCustomerId = selected?.id_customer ?? null;

  const openDetail = (g: GoalUiModel) => {
    setDetailGoal(g);
    setDetailOpen(true);
  };

  if (!isReady || isLoadingCustomers) {
    return (
      <div className="hk-page flex flex-col gap-6 py-7">
        <GoalsPageHeader />
        <div className="hk-skeleton h-28 rounded-xl" role="status" aria-label="Carregando cliente" />
      </div>
    );
  }

  if (!selected) {
    return (
      <div className="hk-page flex flex-col gap-6 py-7">
        <GoalsPageHeader />
        <GoalsNoCustomerState />
      </div>
    );
  }

  if (goalsError) {
    return (
      <div className="hk-page flex flex-col gap-6 py-7">
        <GoalsPageHeader />
        <GoalsErrorState
          error={goalsErr instanceof Error ? goalsErr : null}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="hk-page space-y-7 pb-16 pt-3 lg:space-y-8 lg:pt-4">
      <GoalsPageHeader />

      <section aria-labelledby="current-direction-heading">
        <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-hk-info-soft text-hk-action">
              <Target aria-hidden className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="current-direction-heading" className="font-semibold text-hk-deep">Direção vigente</h2>
                {!goalsLoading && (!canReadStrategicGoals || !strategicGoals.isPending) ? <Badge variant={currentDirectionCount > 0 ? "success" : "secondary"}>{currentDirectionCount} {currentDirectionCount === 1 ? "meta vigente" : "metas vigentes"}</Badge> : null}
              </div>
              <p className="mt-1 text-sm text-hk-muted">
                Metas dentro do período de validade orientam o planejamento e permanecem separadas das decisões ainda não deliberadas.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {canReadStrategicGoals ? (
        <StrategicGoalsSection
          idCustomer={selected.id_customer}
          goals={strategicGoals.data?.items ?? []}
          loading={strategicGoals.isPending}
          error={strategicGoals.isError}
          canManage={canManageStrategicGoals}
          onRetry={() => void strategicGoals.refetch()}
        />
      ) : null}

      <GoalsOverviewBar
        active={overview.active}
        completed={overview.completed}
        expired={overview.expired}
        cancelled={overview.cancelled}
        platformsWithActive={overview.platformsWithActive}
        customersWithActivePlanning={overview.customersWithActivePlanning}
        withAnalysis={overview.withAnalysis}
        readyForFinalHint={overview.readyForFinalHint}
        loading={goalsLoading}
      />

      <section aria-label="Ações principais" className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-hk-border bg-hk-surface p-5 shadow-hk-sm">
            <Target className="h-8 w-8 text-hk-action" aria-hidden />
            <h3 className="mt-3 font-semibold text-hk-deep">Nova meta</h3>
            <p className="mt-1 flex-1 text-sm text-hk-muted">
              Crie uma meta para o cliente e acompanhe em real-time.
            </p>
            <Button
              type="button"
              className="mt-4 w-full bg-hk-deep text-white hover:bg-hk-strong"
              onClick={() => {
                setSuggestionSeed(null);
                setCreateOpen(true);
              }}
            >
              Abrir fluxo de nova meta
            </Button>
          </div>
          <div className="flex flex-col rounded-xl border border-hk-border bg-hk-surface p-5 shadow-hk-sm">
            <Lightbulb className="h-8 w-8 text-hk-deep" aria-hidden />
            <h3 className="mt-3 font-semibold text-hk-deep">
              Pedir sugestões da IA
            </h3>
            <p className="mt-1 flex-1 text-sm text-hk-muted">
              Use o modelo treinado com os dados do cliente para gerar uma meta.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 w-full border-hk-action/40 text-hk-deep hover:bg-hk-cyan/10"
              onClick={() => setSuggestOpen(true)}
            >
              Solicitar sugestões
            </Button>
          </div>
        </div>
      </section>

      <GoalsFiltersToolbar
        value={filters}
        onChange={setFilters}
      />

      {filtered.length === 0 && !goalsLoading ? (
        <GoalsEmptyState
          onCreate={() => {
            setSuggestionSeed(null);
            setCreateOpen(true);
          }}
          onSuggest={() => setSuggestOpen(true)}
        />
      ) : (
        <GoalsList
          goals={filtered}
          loading={goalsLoading}
          onOpenGoal={openDetail}
        />
      )}

      <GoalCreateFlow
        key={suggestionSeed?.id ?? "goal-create-manual"}
        open={createOpen}
        onOpenChange={(o) => {
          setCreateOpen(o);
          if (!o) setSuggestionSeed(null);
        }}
        customers={customers}
        requireCustomerId={requireCustomerId}
        initialFromSuggestion={suggestionSeed}
      />

      <GoalSuggestionFlow
        open={suggestOpen}
        onOpenChange={setSuggestOpen}
        customers={customers}
        requireCustomerId={requireCustomerId}
        onTransformToGoal={(s) => {
          setSuggestionSeed(s);
          setCreateOpen(true);
        }}
      />

      <GoalDetailView
        goal={detailGoal}
        open={detailOpen}
        onOpenChange={(o) => {
          setDetailOpen(o);
          if (!o) setDetailGoal(null);
        }}
      />
    </div>
  );
}
