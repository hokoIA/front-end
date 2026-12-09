import {
  addActivationMaterialCoverage,
  addCustomer,
  authorizeActivationEvaluation,
  deleteCustomer,
  deleteActivationCustomer,
  editCustomer,
  getActivationMaterials,
  getActivationEvaluation,
  getActivationRequirements,
  getCustomer,
  getCustomerActivation,
  listCustomers,
  postCustomerCache,
  requestActivationEvaluation,
  uploadActivationMaterial,
} from "@/lib/api/customers";
import { queryKeys } from "@/lib/api/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useCustomersQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.customers.list(),
    queryFn: listCustomers,
    enabled,
  });
}

export function useCustomerQuery(idCustomer: string | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.customers.detail(idCustomer ?? ""),
    queryFn: () => getCustomer(idCustomer!),
    enabled: Boolean(idCustomer) && enabled,
  });
}

export function useCustomerActivationQuery(idCustomer: string | null, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.customers.detail(idCustomer ?? ""), "activation"],
    queryFn: () => getCustomerActivation(idCustomer!),
    enabled: Boolean(idCustomer) && enabled,
  });
}

export function useActivationMaterialsQuery(idCustomer: string | null, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.customers.detail(idCustomer ?? ""), "activation", "materials"],
    queryFn: () => getActivationMaterials(idCustomer!),
    enabled: Boolean(idCustomer) && enabled,
    refetchInterval: (query) => {
      const hasPendingMaterial = query.state.data?.some(
        (material) => material.status === "received" || material.status === "processing",
      );
      return hasPendingMaterial ? 5000 : false;
    },
  });
}

export function useActivationRequirementsQuery(idCustomer: string | null, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.customers.detail(idCustomer ?? ""), "activation", "requirements"],
    queryFn: () => getActivationRequirements(idCustomer!),
    enabled: Boolean(idCustomer) && enabled,
  });
}

export function useUploadActivationMaterialMutation(idCustomer: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => uploadActivationMaterial(idCustomer, formData),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: [...queryKeys.customers.detail(idCustomer), "activation", "materials"],
      });
    },
  });
}

export function useAddActivationMaterialCoverageMutation(idCustomer: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      idMaterial,
      requirementCode,
      evidenceRef,
    }: {
      idMaterial: string;
      requirementCode: string;
      evidenceRef: string;
    }) => addActivationMaterialCoverage(idCustomer, idMaterial, {
      requirement_code: requirementCode,
      evidence_ref: evidenceRef,
    }),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: [...queryKeys.customers.detail(idCustomer), "activation", "materials"],
      });
      qc.invalidateQueries({
        queryKey: [...queryKeys.customers.detail(idCustomer), "activation", "requirements"],
      });
      qc.invalidateQueries({
        queryKey: [...queryKeys.customers.detail(idCustomer), "activation", "evaluation"],
      });
    },
  });
}

export function useActivationEvaluationQuery(idCustomer: string | null, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.customers.detail(idCustomer ?? ""), "activation", "evaluation"],
    queryFn: () => getActivationEvaluation(idCustomer!),
    enabled: Boolean(idCustomer) && enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.latest?.status;
      return status === "queued" || status === "running" ? 5000 : false;
    },
  });
}

export function useRequestActivationEvaluationMutation(idCustomer: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => requestActivationEvaluation(idCustomer),
    onSuccess: () => qc.invalidateQueries({
      queryKey: [...queryKeys.customers.detail(idCustomer), "activation", "evaluation"],
    }),
  });
}

export function useAuthorizeActivationEvaluationMutation(idCustomer: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (idEvaluation: string) => authorizeActivationEvaluation(idCustomer, idEvaluation),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all });
      qc.invalidateQueries({ queryKey: queryKeys.rbac.all });
    },
  });
}

export function useAddCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all });
    },
  });
}

export function useEditCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      idCustomer,
      body,
    }: {
      idCustomer: string;
      body: Record<string, unknown>;
    }) => editCustomer(idCustomer, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all });
    },
  });
}

export function useDeleteCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all });
    },
  });
}

export function useDeleteActivationCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteActivationCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all });
    },
  });
}

export function useCustomerCacheMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postCustomerCache,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.customers.all });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
  });
}
