import {
  acceptOperationalDecision,
  discardOperationalDecision,
  getCurrentOperationalCycle,
  getOperationalCycle,
  getOperationalLearning,
  listOperationalDecisions,
  listOperationalLearnings,
  listOperationalCycles,
  retryOperationalExecution,
  startOperationalCycle,
} from "@/lib/api/operational-cycles";
import { queryKeys } from "@/lib/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCurrentOperationalCycleQuery(idCustomer: string | null) {
  return useQuery({
    queryKey: queryKeys.operationalCycles.current(idCustomer ?? ""),
    queryFn: () => getCurrentOperationalCycle(idCustomer!),
    enabled: Boolean(idCustomer),
  });
}

export function useOperationalCyclesQuery(idCustomer: string | null, offset = 0) {
  return useQuery({
    queryKey: queryKeys.operationalCycles.list(idCustomer ?? "", offset),
    queryFn: () => listOperationalCycles(idCustomer!, offset),
    enabled: Boolean(idCustomer),
  });
}

export function useOperationalCycleQuery(
  idCustomer: string | null,
  idCycle: string | null,
) {
  return useQuery({
    queryKey: queryKeys.operationalCycles.detail(idCustomer ?? "", idCycle ?? ""),
    queryFn: () => getOperationalCycle(idCustomer!, idCycle!),
    enabled: Boolean(idCustomer && idCycle),
    refetchInterval: (query) =>
      query.state.data?.cycle.executions.some(
        (execution) => execution.status === "queued" || execution.status === "running",
      )
        ? 5000
        : false,
  });
}

export function useStartOperationalCycleMutation(idCustomer: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => startOperationalCycle(idCustomer),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.operationalCycles.all }),
  });
}

export function useRetryOperationalExecutionMutation(idCustomer: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (idExecution: string) => retryOperationalExecution(idCustomer, idExecution),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.operationalCycles.all }),
  });
}

export function useOperationalDecisionsQuery(idCustomer: string | null) {
  return useQuery({
    queryKey: queryKeys.operationalCycles.decisions(idCustomer ?? ""),
    queryFn: () => listOperationalDecisions(idCustomer!),
    enabled: Boolean(idCustomer),
  });
}

export function useAcceptOperationalDecisionMutation(idCustomer: string) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (idDecision: string) => acceptOperationalDecision(idCustomer, idDecision), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: queryKeys.operationalCycles.all }); void queryClient.invalidateQueries({ queryKey: queryKeys.agencyAttention.all }); } });
}

export function useDiscardOperationalDecisionMutation(idCustomer: string) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (idDecision: string) => discardOperationalDecision(idCustomer, idDecision), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: queryKeys.operationalCycles.all }); void queryClient.invalidateQueries({ queryKey: queryKeys.agencyAttention.all }); } });
}

export function useOperationalLearningsQuery(idCustomer: string | null) {
  return useQuery({ queryKey: queryKeys.operationalCycles.learnings(idCustomer ?? ""), queryFn: () => listOperationalLearnings(idCustomer!), enabled: Boolean(idCustomer) });
}

export function useOperationalLearningQuery(idCustomer: string | null, idLearning: string | null) {
  return useQuery({ queryKey: queryKeys.operationalCycles.learning(idCustomer ?? "", idLearning ?? ""), queryFn: () => getOperationalLearning(idCustomer!, idLearning!), enabled: Boolean(idCustomer && idLearning), refetchInterval: (query) => ["queued", "generating"].includes(query.state.data?.learning.status ?? "") ? 5000 : false });
}
