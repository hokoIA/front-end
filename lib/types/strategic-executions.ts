export type StrategicExecutionStatus = "queued" | "running" | "completed" | "failed";
export type StrategicStage = "observe" | "interpret" | "decide";
export type StrategicDecisionStatus = "pending" | "accepted" | "rejected";

export type StrategicExecution = {
  id_execution: string;
  id_customer: number;
  trigger_reason: "activation" | "periodic" | "operational_close" | "manual";
  status: StrategicExecutionStatus;
  requested_at: string;
  started_at: string | null;
  completed_at: string | null;
  error_code: string | null;
};

export type StrategicStageOutput = {
  id_output: string;
  stage: StrategicStage;
  status: StrategicExecutionStatus;
  content: unknown;
  evidence: unknown[];
  error_code: string | null;
  started_at: string | null;
  completed_at: string | null;
};

export type StrategicExecutionDetail = StrategicExecution & {
  outputs: StrategicStageOutput[];
  decisions: StrategicDecision[];
};

export type StrategicDecision = {
  id_decision: string;
  source_decision_key: string;
  title: string;
  original_text: string;
  original_payload: Record<string, unknown>;
  evidence: unknown[];
  status: StrategicDecisionStatus;
  adopted_title: string | null;
  adopted_text: string | null;
  version: number;
  deliberated_by_user_id: number | null;
  deliberated_at: string | null;
  created_at: string;
  updated_at: string;
};

export type StrategicGoalStatus = "active" | "inactive";
export type StrategicPublicationStatus =
  | "queued"
  | "publishing"
  | "published"
  | "failed"
  | "superseded";

export type StrategicGoalRecord = {
  id_strategic_goal: string;
  id_decision: string;
  title: string;
  description: string;
  starts_on: string;
  ends_on: string;
  status: StrategicGoalStatus;
  version: number;
  deactivated_at: string | null;
  created_at: string;
  updated_at: string;
};

export type StrategicGoal = StrategicGoalRecord & {
  id_execution: string;
  source_decision_key: string;
  extensions: Array<{
    previous_ends_on: string;
    new_ends_on: string;
    changed_by_user_id: number | null;
    changed_at: string;
  }>;
  publication_status: StrategicPublicationStatus | null;
  publication_version: number | null;
};

export type StrategicExecutionListResponse = {
  success: true;
  items: StrategicExecution[];
  next_offset: number | null;
};

export type StartStrategicExecutionResponse = {
  success: true;
  execution: StrategicExecution;
  reused: boolean;
};

export type StrategicExecutionDetailResponse = {
  success: true;
  execution: StrategicExecutionDetail;
};

export type AcceptStrategicDecisionRequest = {
  expected_version: number;
  title: string;
  description: string;
  starts_on: string;
  ends_on: string;
};

export type AcceptStrategicDecisionResponse = {
  success: true;
  decision: StrategicDecision;
  goal: StrategicGoalRecord;
  publication: {
    id_publication: string;
    status: StrategicPublicationStatus;
    document_version: number;
  };
};

export type RejectStrategicDecisionResponse = {
  success: true;
  decision: StrategicDecision;
};

export type StrategicGoalsListResponse = {
  success: true;
  items: StrategicGoal[];
};

export type AgencyStrategicAttentionItem = {
  type:
    | "strategic_decision_pending"
    | "operational_decision_pending"
    | "strategic_execution_failed"
    | "strategic_execution_in_progress";
  priority: "high" | "medium" | "info";
  id_customer: number;
  customer_name: string;
  id_execution: string;
  id_decision: string | null;
  title: string | null;
  execution_status: "queued" | "running" | "failed" | null;
  occurred_at: string;
};

export type AgencyStrategicAttentionResponse = {
  success: true;
  items: AgencyStrategicAttentionItem[];
};
