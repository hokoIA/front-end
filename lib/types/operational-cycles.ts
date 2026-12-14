export type OperationalCycleStatus = "active" | "closing" | "closed";
export type OperationalExecutionStatus = "queued" | "running" | "completed" | "failed";
export type OperationalStage = "observe" | "interpret" | "decide";

export type OperationalStageOutput = {
  id_output: string;
  stage: OperationalStage;
  status: OperationalExecutionStatus;
  content: unknown | null;
  evidence: unknown[];
  error_code: string | null;
  started_at: string | null;
  completed_at: string | null;
};

export type OperationalExecution = {
  id_execution: string;
  id_cycle: string;
  operational_date: string;
  trigger_reason: "scheduled" | "initial";
  status: OperationalExecutionStatus;
  error_code: string | null;
  attempt_count: number;
  requested_at: string;
  started_at: string | null;
  completed_at: string | null;
  outputs?: OperationalStageOutput[];
};

export type OperationalDecision = {
  id_decision: string;
  id_execution: string;
  title: string;
  decision_text: string;
  rationale: string;
  expected_impact: string;
  risks: unknown[];
  confidence: string;
  status: "pending" | "accepted" | "expired";
  created_at: string;
  decided_at: string | null;
  id_cycle?: string;
  competence_month?: string;
  operational_date?: string;
};

export type OperationalDecisionsResponse = { success: true; items: OperationalDecision[] };
export type OperationalDecisionResponse = { success: true; decision: OperationalDecision };
export type DiscardOperationalDecisionResponse = { success: true; id_decision: string };

export type OperationalLearningStatus = "queued" | "generating" | "completed" | "failed";
export type OperationalLearningSummary = { id_learning: string; id_cycle: string; status: OperationalLearningStatus; title: string | null; error_code: string | null; competence_month: string; created_at: string; completed_at: string | null };
export type OperationalLearning = OperationalLearningSummary & { document_id: string | null; document_version: number; content: { panorama?: string; resultados_observados?: Array<{ resultado?: string; evidencias?: string[] }>; decisoes_adotadas?: Array<{ decisao?: string; avaliacao?: string }>; aprendizagens?: string[]; limites?: string[] } | null; evidence: unknown[] };
export type OperationalLearningListResponse = { success: true; items: OperationalLearningSummary[] };
export type OperationalLearningDetailResponse = { success: true; learning: OperationalLearning };

export type OperationalCycleSummary = {
  id_cycle: string;
  id_customer: number;
  competence_month: string;
  status: OperationalCycleStatus;
  started_at: string;
  closing_started_at: string | null;
  closed_at: string | null;
  last_completed_operational_date?: string | null;
  pending_decisions?: number;
  execution_count?: number;
};

export type OperationalCycleDetail = OperationalCycleSummary & {
  executions: OperationalExecution[];
  decisions: OperationalDecision[];
};

export type CurrentOperationalCycleResponse = { success: true; cycle: OperationalCycleSummary | null };
export type OperationalCyclesListResponse = { success: true; items: OperationalCycleSummary[]; next_offset: number | null };
export type OperationalCycleDetailResponse = { success: true; cycle: OperationalCycleDetail };
export type StartOperationalCycleResponse = { success: true; created: boolean; cycle: OperationalCycleSummary };
export type RetryOperationalExecutionResponse = { success: true; execution: OperationalExecution };
