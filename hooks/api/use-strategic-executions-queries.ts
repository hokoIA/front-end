import {
  acceptStrategicDecision,
  extendStrategicGoal,
  getStrategicExecution,
  listAgencyStrategicAttention,
  listStrategicExecutions,
  listStrategicGoals,
  rejectStrategicDecision,
  startStrategicExecution,
} from "@/lib/api/strategic-executions";
import { queryKeys } from "@/lib/api/query-keys";
import type { AcceptStrategicDecisionRequest } from "@/lib/types/strategic-executions";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useAgencyStrategicAttentionQuery(enabled = true, limit = 20) {
  return useQuery({
    queryKey: queryKeys.agencyAttention.list(limit),
    queryFn: () => listAgencyStrategicAttention(limit),
    enabled,
    refetchInterval: (query) =>
      query.state.data?.items.some(
        (item) => item.type === "strategic_execution_in_progress",
      )
        ? 5000
        : false,
  });
}

export function useStrategicExecutionsQuery(idCustomer: string | null, offset = 0) {
  return useQuery({
    queryKey: queryKeys.strategicExecutions.list(idCustomer ?? "", offset),
    queryFn: () => listStrategicExecutions(idCustomer!, offset),
    enabled: Boolean(idCustomer),
    refetchInterval: (query) =>
      query.state.data?.items.some((item) => item.status === "queued" || item.status === "running")
        ? 5000
        : false,
  });
}

export function useStartStrategicExecutionMutation(idCustomer: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (idempotencyKey: string) =>
      startStrategicExecution(idCustomer, idempotencyKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.strategicExecutions.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.agencyAttention.all,
      });
    },
  });
}

export function useStrategicExecutionQuery(idCustomer: string | null, idExecution: string | null) {
  return useQuery({
    queryKey: queryKeys.strategicExecutions.detail(idCustomer ?? "", idExecution ?? ""),
    queryFn: () => getStrategicExecution(idCustomer!, idExecution!),
    enabled: Boolean(idCustomer && idExecution),
    refetchInterval: (query) => {
      const status = query.state.data?.execution.status;
      return status === "queued" || status === "running" ? 5000 : false;
    },
  });
}

export function useAcceptStrategicDecisionMutation(idCustomer: string, idExecution: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      idDecision,
      body,
    }: {
      idDecision: string;
      body: AcceptStrategicDecisionRequest;
    }) => acceptStrategicDecision(idCustomer, idExecution, idDecision, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.strategicExecutions.detail(idCustomer, idExecution),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.strategicGoals.list(idCustomer),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.agencyAttention.all });
    },
  });
}

export function useRejectStrategicDecisionMutation(idCustomer: string, idExecution: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ idDecision, expectedVersion }: { idDecision: string; expectedVersion: number }) =>
      rejectStrategicDecision(idCustomer, idExecution, idDecision, expectedVersion),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.strategicExecutions.detail(idCustomer, idExecution),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.agencyAttention.all });
    },
  });
}

export function useStrategicGoalsQuery(idCustomer: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.strategicGoals.list(idCustomer ?? ""),
    queryFn: () => listStrategicGoals(idCustomer!),
    enabled: Boolean(idCustomer) && enabled,
  });
}

export function useExtendStrategicGoalMutation(idCustomer: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      idGoal,
      expectedVersion,
      newEndsOn,
    }: {
      idGoal: string;
      expectedVersion: number;
      newEndsOn: string;
    }) => extendStrategicGoal(idCustomer, idGoal, {
      expected_version: expectedVersion,
      new_ends_on: newEndsOn,
    }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.strategicGoals.list(idCustomer),
      });
    },
  });
}
