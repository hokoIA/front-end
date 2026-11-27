/** Item de `integrations` em GET /customer/list (contrato backend). */
export type CustomerIntegration = {
  platform?: string;
  status?: string;
  expires_at?: string | null;
  resource_id?: string | null;
  resource_name?: string | null;
  [key: string]: unknown;
};

export type Customer = {
  id_customer: string;
  name: string;
  status?: string;
  id_activation?: string | null;
  integrations?: CustomerIntegration[];
  /** Campos adicionais conforme contrato real do backend */
  [key: string]: unknown;
};

export type CustomerActivationDetail = {
  customer: Customer & {
    company?: string | null;
    email?: string | null;
    phone?: string | null;
    created_at?: string | null;
  };
  activation: {
    id_activation: string;
    created_at: string;
  };
};

export type ActivationMaterialStatus = "received" | "processing" | "processed" | "failed";

export type ActivationMaterialCoverage = {
  id_coverage: string;
  revision: number;
  requirement_code: string;
  source: "automatic" | "manual";
  evidence_ref: string;
  created_at: string;
};

export type ActivationMaterial = {
  id_material: string;
  source_type: "file" | "meeting_notes" | "text";
  title: string;
  original_name?: string | null;
  mime_type?: string | null;
  size_bytes?: number | null;
  checksum_sha256?: string | null;
  status: ActivationMaterialStatus;
  document_id?: string | null;
  document_version: number;
  error_code?: string | null;
  created_at: string;
  updated_at: string;
  processing_started_at?: string | null;
  processed_at?: string | null;
  coverage: ActivationMaterialCoverage[];
};

export type ActivationRequirementsCatalog = {
  revision: number | null;
  created_at: string | null;
  ready_for_evaluation: boolean;
  requirements: Array<{
    code: string;
    label: string;
    description?: string | null;
  }>;
};

export type ActivationEvaluationStatus = "queued" | "running" | "completed" | "failed";
export type ActivationEvaluationGateStatus = "blocked" | "ready_with_limitations" | "ready";

export type ActivationEvaluation = {
  id_evaluation: string;
  round: number;
  requirement_revision: number;
  status: ActivationEvaluationStatus;
  gate_status?: ActivationEvaluationGateStatus | null;
  context_minimum_available?: boolean | null;
  requires_human_review: boolean;
  summary?: string | null;
  additional_requirements: Array<{
    code: string;
    name: string;
    category: string;
    criticality: "blocker" | "critical";
    justification: string;
    evidence: string[];
    confidence: number;
  }>;
  limitations: Array<Record<string, unknown>>;
  evidence: Array<Record<string, unknown>>;
  error_code?: string | null;
  requested_at: string;
  started_at?: string | null;
  completed_at?: string | null;
  updated_at: string;
};

export type ActivationEvaluationOverview = {
  revision: number | null;
  total_requirements: number;
  covered_requirements: number;
  ready_to_request: boolean;
  latest: ActivationEvaluation | null;
  history: ActivationEvaluation[];
};

