import { endpoints } from "@/lib/api/endpoints";
import { httpJson } from "@/lib/api/http-client";
import type {
  AcceptStrategicDecisionRequest,
  AcceptStrategicDecisionResponse,
  AgencyStrategicAttentionResponse,
  RejectStrategicDecisionResponse,
  StrategicExecutionDetailResponse,
  StrategicExecutionListResponse,
  StrategicGoalRecord,
  StrategicGoalsListResponse,
  StartStrategicExecutionResponse,
} from "@/lib/types/strategic-executions";

export function listAgencyStrategicAttention(limit = 20) {
  return httpJson<AgencyStrategicAttentionResponse>(
    endpoints.agency.attention(),
    { searchParams: { limit } },
  );
}

export function listStrategicExecutions(idCustomer: string, offset = 0) {
  return httpJson<StrategicExecutionListResponse>(
    endpoints.strategicExecutions.list(idCustomer),
    { searchParams: { offset } },
  );
}

export function startStrategicExecution(idCustomer: string, idempotencyKey: string) {
  return httpJson<StartStrategicExecutionResponse>(
    endpoints.strategicExecutions.start(idCustomer),
    {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
    },
  );
}

export function getStrategicExecution(idCustomer: string, idExecution: string) {
  return httpJson<StrategicExecutionDetailResponse>(
    endpoints.strategicExecutions.detail(idCustomer, idExecution),
  );
}

export function acceptStrategicDecision(
  idCustomer: string,
  idExecution: string,
  idDecision: string,
  body: AcceptStrategicDecisionRequest,
) {
  return httpJson<AcceptStrategicDecisionResponse>(
    endpoints.strategicExecutions.decisionAccept(idCustomer, idExecution, idDecision),
    { method: "POST", json: body },
  );
}

export function rejectStrategicDecision(
  idCustomer: string,
  idExecution: string,
  idDecision: string,
  expectedVersion: number,
) {
  return httpJson<RejectStrategicDecisionResponse>(
    endpoints.strategicExecutions.decisionReject(idCustomer, idExecution, idDecision),
    { method: "POST", json: { expected_version: expectedVersion } },
  );
}

export function listStrategicGoals(idCustomer: string) {
  return httpJson<StrategicGoalsListResponse>(
    endpoints.strategicGoals.list(idCustomer),
  );
}

export function extendStrategicGoal(
  idCustomer: string,
  idGoal: string,
  body: { expected_version: number; new_ends_on: string },
) {
  return httpJson<{ success: true; goal: StrategicGoalRecord }>(
    endpoints.strategicGoals.extend(idCustomer, idGoal),
    { method: "PATCH", json: body },
  );
}
