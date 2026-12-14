import { endpoints } from "@/lib/api/endpoints";
import { httpJson } from "@/lib/api/http-client";
import type {
  CurrentOperationalCycleResponse,
  OperationalCycleDetailResponse,
  OperationalCyclesListResponse,
  RetryOperationalExecutionResponse,
  StartOperationalCycleResponse,
} from "@/lib/types/operational-cycles";

export function getCurrentOperationalCycle(idCustomer: string) {
  return httpJson<CurrentOperationalCycleResponse>(endpoints.operationalCycles.current(idCustomer));
}

export function listOperationalCycles(idCustomer: string, offset = 0) {
  return httpJson<OperationalCyclesListResponse>(
    endpoints.operationalCycles.list(idCustomer),
    { searchParams: { offset } },
  );
}

export function getOperationalCycle(idCustomer: string, idCycle: string) {
  return httpJson<OperationalCycleDetailResponse>(
    endpoints.operationalCycles.detail(idCustomer, idCycle),
  );
}

export function startOperationalCycle(idCustomer: string) {
  return httpJson<StartOperationalCycleResponse>(
    endpoints.operationalCycles.start(idCustomer),
    { method: "POST" },
  );
}

export function retryOperationalExecution(idCustomer: string, idExecution: string) {
  return httpJson<RetryOperationalExecutionResponse>(
    endpoints.operationalCycles.retry(idCustomer, idExecution),
    { method: "POST" },
  );
}
