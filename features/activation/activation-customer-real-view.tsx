"use client";

import { PageHeader } from "@/components/data-display/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CUSTOMER_HUB_PLATFORM_ADAPTERS } from "@/features/integrations/adapters/registry";
import type { IntegrationPlatformAdapter } from "@/features/integrations/adapters/types";
import { PlatformConnectFlow } from "@/features/integrations/components/platform-connect-flow";
import { parseCustomerIntegrationRecord } from "@/features/integrations/utils/parse-integration-apis";
import { useActivationEvaluationQuery, useActivationMaterialsQuery, useActivationRequirementsQuery, useAddActivationMaterialCoverageMutation, useAuthorizeActivationEvaluationMutation, useCustomerActivationQuery, useCustomersQuery, useEditCustomerMutation, useRequestActivationEvaluationMutation, useUploadActivationMaterialMutation } from "@/hooks/api/use-customers-queries";
import { useRbacMeQuery } from "@/hooks/api/use-rbac-queries";
import { queryKeys } from "@/lib/api/query-keys";
import type { Customer, CustomerIntegration } from "@/lib/types/customer";
import { rbacAllows } from "@/lib/types/rbac";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Cable, ClipboardCheck, Pencil } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function Surface({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <Card id={id} className="scroll-mt-24 border-hk-border bg-hk-surface p-5 shadow-hk-sm">
      <h2 className="text-base font-semibold text-hk-deep">{title}</h2>
      <div className="mt-3 text-sm text-hk-muted">{children}</div>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-hk-muted">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-hk-ink">{value?.trim() || "Não informado"}</dd>
    </div>
  );
}

function EditActivationCustomer({ customer }: { customer: Customer }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(customer.name);
  const [company, setCompany] = useState(String(customer.company ?? ""));
  const [email, setEmail] = useState(String(customer.email ?? ""));
  const [phone, setPhone] = useState(String(customer.phone ?? ""));
  const edit = useEditCustomerMutation();

  useEffect(() => {
    setName(customer.name);
    setCompany(String(customer.company ?? ""));
    setEmail(String(customer.email ?? ""));
    setPhone(String(customer.phone ?? ""));
  }, [customer]);

  function closeEditor() {
    setOpen(false);
    setName(customer.name);
    setCompany(String(customer.company ?? ""));
    setEmail(String(customer.email ?? ""));
    setPhone(String(customer.phone ?? ""));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim()) return;
    try {
      await edit.mutateAsync({
        idCustomer: customer.id_customer,
        body: { name: name.trim(), company: company.trim(), email: email.trim(), phone: phone.trim() },
      });
      toast.success("Dados do cliente atualizados.");
      setOpen(false);
    } catch {
      toast.error("Não foi possível salvar os dados do cliente.");
    }
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil aria-hidden /> Editar dados
      </Button>
      <Dialog open={open} onOpenChange={(next) => next ? setOpen(true) : closeEditor()}>
        <DialogContent className="border-hk-border">
          <DialogHeader>
            <DialogTitle>Editar dados do cliente</DialogTitle>
            <DialogDescription>Atualize as informações básicas deste cliente em ativação.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(event) => void save(event)}>
            <div className="grid gap-2"><Label htmlFor="activation-customer-name">Nome</Label><Input id="activation-customer-name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={255} /></div>
            <div className="grid gap-2"><Label htmlFor="activation-customer-company">Empresa</Label><Input id="activation-customer-company" value={company} onChange={(event) => setCompany(event.target.value)} maxLength={50} /></div>
            <div className="grid gap-2"><Label htmlFor="activation-customer-email">E-mail</Label><Input id="activation-customer-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={255} /></div>
            <div className="grid gap-2"><Label htmlFor="activation-customer-phone">Telefone</Label><Input id="activation-customer-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={15} /></div>
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeEditor}>Cancelar</Button>
              <Button type="submit" disabled={edit.isPending || !name.trim() || !email.trim()}>
                {edit.isPending ? "Salvando…" : "Salvar alterações"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function integrationStatus(integration: CustomerIntegration): string {
  const state = parseCustomerIntegrationRecord(integration);
  if (state === "connected") return "Conectada";
  if (state === "authorized") return "Autorizada";
  if (state === "needs_renewal") return "Requer renovação";
  if (state === "disconnected") return "Desconectada";
  return "Status não informado";
}

function ActivationConnections({ customerId, canConnect }: { customerId: string; canConnect: boolean }) {
  const { data: customers, isPending, isError, refetch } = useCustomersQuery();
  const [flowAdapter, setFlowAdapter] = useState<IntegrationPlatformAdapter | null>(null);
  const customer = customers?.find((item) => item.id_customer === customerId);
  const integrations = customer?.integrations ?? [];

  return (
    <>
    <Surface id="conexoes" title="Conexões de plataformas">
      {isPending ? <p role="status">Consultando conexões…</p> : null}
      {isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p>Não foi possível consultar as conexões.</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>Tentar novamente</Button>
        </div>
      ) : null}
      {!isPending && !isError && !customer ? <p>As conexões deste cliente não estão disponíveis para consulta.</p> : null}
      {!isPending && !isError && customer ? (
        <ul className="divide-y divide-hk-border-subtle" aria-label="Conexões registradas">
          {CUSTOMER_HUB_PLATFORM_ADAPTERS.map((adapter) => {
            const item = integrations.find((row) => row.platform === adapter.key);
            const state = item ? parseCustomerIntegrationRecord(item) : "disconnected";
            return (
              <li key={adapter.key} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0 font-medium text-hk-ink">
                  {adapter.label}
                  {typeof item?.resource_name === "string" && item.resource_name.trim() ? <span className="ml-2 font-normal text-hk-muted">· {item.resource_name}</span> : null}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-hk-muted">{item ? integrationStatus(item) : "Não conectada"}</span>
                  {canConnect && state !== "connected" ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => setFlowAdapter(adapter)}>
                      {state === "authorized" ? "Escolher recurso" : state === "needs_renewal" ? "Renovar" : "Conectar"}
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </Surface>
    {flowAdapter ? (
      <PlatformConnectFlow
        key={flowAdapter.key}
        open
        onOpenChange={(next) => { if (!next) setFlowAdapter(null); }}
        customerId={customerId}
        adapter={flowAdapter}
        operational={(() => {
          const item = integrations.find((row) => row.platform === flowAdapter.key);
          return item ? parseCustomerIntegrationRecord(item) : "disconnected";
        })()}
        onConnected={async () => { await refetch(); }}
      />
    ) : null}
    </>
  );
}

const materialStatusLabel = {
  received: "Recebido",
  processing: "Processando",
  processed: "Processado",
  failed: "Falha no processamento",
} as const;

function ActivationMaterials({ customerId }: { customerId: string }) {
  const queryClient = useQueryClient();
  const materials = useActivationMaterialsQuery(customerId);
  const catalog = useActivationRequirementsQuery(customerId);
  const upload = useUploadActivationMaterialMutation(customerId);
  const addCoverage = useAddActivationMaterialCoverageMutation(customerId);
  const [sourceType, setSourceType] = useState<"file" | "meeting_notes" | "text">("file");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [manualRequirement, setManualRequirement] = useState<string | null>(null);
  const [manualMaterialId, setManualMaterialId] = useState("");
  const [manualEvidence, setManualEvidence] = useState("");
  const submittedMaterialIds = useRef(new Set<string>());
  const previousMaterialStatuses = useRef<Map<string, string> | null>(null);
  const rows = materials.data ?? [];
  const isPending = materials.isPending || catalog.isPending;
  const isError = materials.isError || catalog.isError;

  useEffect(() => {
    if (!materials.data) return;

    const currentStatuses = new Map(
      materials.data.map((material) => [material.id_material, material.status]),
    );
    const previousStatuses = previousMaterialStatuses.current;
    let shouldRefreshRequirements = false;

    for (const material of materials.data) {
      const previousStatus = previousStatuses?.get(material.id_material);
      const wasBeingProcessed = previousStatus === "received" || previousStatus === "processing";
      const wasSubmittedHere = submittedMaterialIds.current.has(material.id_material);

      if ((wasBeingProcessed || wasSubmittedHere) && material.status === "processed") {
        submittedMaterialIds.current.delete(material.id_material);
        shouldRefreshRequirements = true;
        toast.success("Material processado com sucesso.", {
          description: material.title,
        });
      }

      if ((wasBeingProcessed || wasSubmittedHere) && material.status === "failed") {
        submittedMaterialIds.current.delete(material.id_material);
        toast.error("Falha no processamento do material.", {
          description: material.title,
        });
      }
    }

    previousMaterialStatuses.current = currentStatuses;
    if (shouldRefreshRequirements) {
      void Promise.all([
        catalog.refetch(),
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.customers.detail(customerId), "activation", "evaluation"],
        }),
      ]);
    }
  }, [catalog.refetch, customerId, materials.data, queryClient]);

  async function submitMaterial(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData();
    form.set("title", title.trim());
    form.set("source_type", sourceType);
    if (sourceType === "file" && file) form.set("file", file);
    if (sourceType !== "file") form.set("text", text.trim());

    try {
      const submittedMaterial = await upload.mutateAsync(form);
      submittedMaterialIds.current.add(submittedMaterial.id_material);
      setTitle("");
      setText("");
      setFile(null);
      setFileInputKey((value) => value + 1);
      toast.success("Material recebido para processamento.");
    } catch {
      toast.error("Não foi possível enviar o material.");
    }
  }

  if (isPending) return <p role="status">Consultando materiais e requisitos…</p>;
  if (isError) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3">
        <p>Não foi possível consultar os materiais da Ativação.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => void Promise.all([materials.refetch(), catalog.refetch()])}>Tentar novamente</Button>
      </div>
    );
  }

  const requirements = catalog.data?.requirements ?? [];
  const processedMaterials = rows.filter((item) => item.status === "processed");
  const currentRevision = catalog.data?.revision;
  const coveredRequirements = new Map(
    rows.flatMap((material) => material.coverage
      .filter((coverage) => coverage.revision === currentRevision)
      .map((coverage) => [coverage.requirement_code, { material, coverage }] as const)),
  );
  const selectedRequirement = requirements.find((item) => item.code === manualRequirement);

  function openManualCoverage(requirementCode: string) {
    setManualRequirement(requirementCode);
    setManualMaterialId(processedMaterials[0]?.id_material ?? "");
    setManualEvidence("");
  }

  function closeManualCoverage() {
    setManualRequirement(null);
    setManualMaterialId("");
    setManualEvidence("");
  }

  async function saveManualCoverage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!manualRequirement || !manualMaterialId || !manualEvidence.trim()) return;
    try {
      await addCoverage.mutateAsync({
        idMaterial: manualMaterialId,
        requirementCode: manualRequirement,
        evidenceRef: manualEvidence.trim(),
      });
      toast.success("Informação mínima vinculada ao material.");
      closeManualCoverage();
    } catch {
      toast.error("Não foi possível registrar essa indicação.");
    }
  }

  return (
    <div className="space-y-5">
      <form className="space-y-3 rounded-xl border border-hk-border-subtle bg-hk-surface-muted/50 p-4" onSubmit={(event) => void submitMaterial(event)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="activation-material-title">Título</Label>
            <Input id="activation-material-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} placeholder="Identifique o material" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="activation-material-type">Tipo de entrada</Label>
            <select id="activation-material-type" value={sourceType} onChange={(event) => { setSourceType(event.target.value as typeof sourceType); setFile(null); setText(""); }} className="h-9 rounded-lg border border-hk-border bg-hk-surface px-3 text-sm text-hk-ink">
              <option value="file">Arquivo</option>
              <option value="meeting_notes">Ata de reunião</option>
              <option value="text">Texto</option>
            </select>
          </div>
        </div>
        {sourceType === "file" ? (
          <div className="grid gap-1.5">
            <Label htmlFor="activation-material-file">Arquivo</Label>
            <Input key={fileInputKey} id="activation-material-file" type="file" accept=".pdf,.docx,.pptx,.txt,.md" onChange={(event) => setFile(event.target.files?.[0] ?? null)} required />
            <p className="text-xs">PDF, DOCX, PPTX, TXT ou Markdown, até 50 MB.</p>
          </div>
        ) : (
          <div className="grid gap-1.5">
            <Label htmlFor="activation-material-text">Conteúdo completo</Label>
            <textarea id="activation-material-text" value={text} onChange={(event) => setText(event.target.value)} rows={5} maxLength={2 * 1024 * 1024} className="w-full rounded-lg border border-hk-border bg-hk-surface px-3 py-2 text-sm text-hk-ink" placeholder={sourceType === "meeting_notes" ? "Cole a ata completa da reunião." : "Cole o conteúdo que deve integrar o contexto."} required />
          </div>
        )}
        <div className="flex justify-end">
          <Button type="submit" disabled={upload.isPending || !title.trim() || (sourceType === "file" ? !file : !text.trim())}>
            {upload.isPending ? "Enviando…" : "Enviar material"}
          </Button>
        </div>
      </form>

      <section aria-labelledby="activation-requirements-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="activation-requirements-title" className="font-semibold text-hk-ink">Informações mínimas</h3>
          {requirements.length > 0 ? (
            <span className="text-xs">{coveredRequirements.size} de {requirements.length} atendidas</span>
          ) : null}
        </div>
        {requirements.length === 0 ? (
          <p className="mt-2">Os requisitos mínimos ainda não foram configurados.</p>
        ) : (
          <ul className="mt-2 divide-y divide-hk-border-subtle rounded-lg border border-hk-border-subtle px-3">
            {requirements.map((item) => (
              <li key={item.code} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-hk-ink">{item.label}</p>
                    <Badge variant={coveredRequirements.has(item.code) ? "success" : "secondary"}>
                      {coveredRequirements.has(item.code) ? "Atendida" : "Pendente"}
                    </Badge>
                  </div>
                  {item.description ? <p className="mt-1 text-xs">{item.description}</p> : null}
                  {coveredRequirements.has(item.code) ? (
                    <p className="mt-1 text-xs">
                      Material: {coveredRequirements.get(item.code)?.material.title}
                      {coveredRequirements.get(item.code)?.coverage.source === "manual" ? " · indicação manual" : " · identificada automaticamente"}
                    </p>
                  ) : null}
                </div>
                {!coveredRequirements.has(item.code) ? (
                  <Button type="button" variant="outline" size="sm" disabled={processedMaterials.length === 0} onClick={() => openManualCoverage(item.code)}>
                    Indicar material
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={Boolean(manualRequirement)} onOpenChange={(open) => { if (!open) closeManualCoverage(); }}>
        <DialogContent className="border-hk-border">
          <DialogHeader>
            <DialogTitle>Indicar material para {selectedRequirement?.label}</DialogTitle>
            <DialogDescription>
              Use um material já processado e informe onde essa informação pode ser conferida. A avaliação final ainda poderá revisar a indicação.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={(event) => void saveManualCoverage(event)}>
            <div className="grid gap-1.5">
              <Label htmlFor="activation-coverage-material">Material processado</Label>
              <select id="activation-coverage-material" value={manualMaterialId} onChange={(event) => setManualMaterialId(event.target.value)} className="h-9 rounded-lg border border-hk-border bg-hk-surface px-3 text-sm text-hk-ink" required>
                {processedMaterials.map((material) => <option key={material.id_material} value={material.id_material}>{material.title}</option>)}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="activation-coverage-evidence">Referência no material</Label>
              <textarea id="activation-coverage-evidence" value={manualEvidence} onChange={(event) => setManualEvidence(event.target.value)} rows={3} maxLength={2000} className="w-full rounded-lg border border-hk-border bg-hk-surface px-3 py-2 text-sm text-hk-ink" placeholder="Ex.: seção 2, parágrafo sobre responsáveis e aprovações" required />
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={closeManualCoverage}>Cancelar</Button>
              <Button type="submit" disabled={addCoverage.isPending || !manualMaterialId || !manualEvidence.trim()}>
                {addCoverage.isPending ? "Registrando…" : "Registrar indicação"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <section aria-labelledby="activation-materials-title">
        <h3 id="activation-materials-title" className="font-semibold text-hk-ink">Materiais recebidos</h3>
        {rows.length === 0 ? (
          <p className="mt-2">Nenhum material registrado.</p>
        ) : (
          <ul className="mt-2 divide-y divide-hk-border-subtle rounded-lg border border-hk-border-subtle px-3">
            {rows.map((item) => (
              <li key={item.id_material} className="flex flex-wrap items-start justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="break-words font-medium text-hk-ink">{item.title}</p>
                  {item.original_name ? <p className="mt-1 break-words text-xs">{item.original_name}</p> : null}
                </div>
                <Badge variant={item.status === "failed" ? "secondary" : item.status === "processed" ? "success" : "info"}>
                  {materialStatusLabel[item.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const evaluationStatusLabel = {
  queued: "Na fila",
  running: "Em análise",
  completed: "Parecer disponível",
  failed: "Falha na avaliação",
} as const;

const evaluationGateLabel = {
  blocked: "Complementação recomendada",
  ready_with_limitations: "Apto com limitações",
  ready: "Apto para autorização",
} as const;

function ActivationEvaluationPanel({ customerId }: { customerId: string }) {
  const router = useRouter();
  const evaluation = useActivationEvaluationQuery(customerId);
  const requestEvaluation = useRequestActivationEvaluationMutation(customerId);
  const authorize = useAuthorizeActivationEvaluationMutation(customerId);
  const [confirmAuthorization, setConfirmAuthorization] = useState(false);

  if (evaluation.isPending) return <p role="status">Consultando a avaliação…</p>;
  if (evaluation.isError || !evaluation.data) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3">
        <p>Não foi possível consultar a avaliação.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => void evaluation.refetch()}>Tentar novamente</Button>
      </div>
    );
  }

  const { latest } = evaluation.data;
  const inProgress = latest?.status === "queued" || latest?.status === "running";
  const canRequest = evaluation.data.ready_to_request && !inProgress;
  const canAuthorize = latest?.status === "completed";

  async function startEvaluation() {
    try {
      await requestEvaluation.mutateAsync();
      toast.success("Avaliação solicitada. Você pode sair e voltar depois.");
    } catch {
      toast.error("Não foi possível solicitar a avaliação.");
    }
  }

  async function confirm() {
    if (!latest) return;
    try {
      await authorize.mutateAsync(latest.id_evaluation);
      toast.success("Cliente autorizado e disponível para o trabalho estratégico.");
      router.push("/clientes");
      router.refresh();
    } catch {
      toast.error("Não foi possível autorizar o cliente.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium text-hk-ink">
            {evaluation.data.covered_requirements} de {evaluation.data.total_requirements} informações mínimas atendidas
          </p>
          {!evaluation.data.ready_to_request ? (
            <p className="mt-1 text-xs">Conclua o processamento e a cobertura das informações pendentes antes de solicitar a avaliação.</p>
          ) : (
            <p className="mt-1 text-xs">Os mínimos estão cobertos. A avaliação pode identificar exigências adicionais específicas deste cliente.</p>
          )}
        </div>
        <Button type="button" disabled={!canRequest || requestEvaluation.isPending} onClick={() => void startEvaluation()}>
          {requestEvaluation.isPending ? "Solicitando…" : latest?.status === "failed" ? "Tentar novamente" : "Solicitar avaliação"}
        </Button>
      </div>

      {latest ? (
        <div className="rounded-xl border border-hk-border-subtle bg-hk-surface-muted/50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={latest.status === "failed" ? "secondary" : latest.status === "completed" ? "success" : "info"}>
              {evaluationStatusLabel[latest.status]}
            </Badge>
            <span className="text-xs">Rodada {latest.round}</span>
            {latest.gate_status ? <Badge variant="secondary">{evaluationGateLabel[latest.gate_status]}</Badge> : null}
          </div>
          {inProgress ? <p className="mt-3" role="status">A análise continua em segundo plano. Esta área será atualizada automaticamente.</p> : null}
          {latest.status === "failed" ? <p className="mt-3">A execução falhou sem alterar o status do cliente. Os materiais permanecem disponíveis para uma nova tentativa.</p> : null}
          {latest.summary ? <p className="mt-3 text-hk-ink">{latest.summary}</p> : null}
          {latest.additional_requirements.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-hk-ink">Complementos recomendados</h3>
              <ul className="mt-2 space-y-2">
                {latest.additional_requirements.map((item) => (
                  <li key={item.code} className="rounded-lg border border-hk-border-subtle bg-hk-surface p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-hk-ink">{item.name}</p>
                      <Badge variant={item.criticality === "blocker" ? "info" : "secondary"}>
                        {item.criticality === "blocker" ? "Bloqueador recomendado" : "Importante"}
                      </Badge>
                    </div>
                    {item.justification ? <p className="mt-1 text-xs">{item.justification}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : latest.status === "completed" ? <p className="mt-3">Nenhum documento adicional foi solicitado nesta rodada.</p> : null}
          {canAuthorize ? (
            <div className="mt-4 flex justify-end">
              <Button type="button" onClick={() => setConfirmAuthorization(true)}>
                {latest.gate_status === "ready" ? "Autorizar cliente" : "Autorizar mesmo assim"}
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <p>Nenhuma avaliação foi solicitada.</p>
      )}

      <Dialog open={confirmAuthorization} onOpenChange={setConfirmAuthorization}>
        <DialogContent className="border-hk-border">
          <DialogHeader>
            <DialogTitle>Autorizar este cliente?</DialogTitle>
            <DialogDescription>
              O cliente passará a ficar ativo e poderá iniciar a inteligência estratégica. Essa ação não cria ciclo operacional automaticamente.
              {latest?.gate_status !== "ready" ? " As limitações apontadas no parecer serão assumidas pelo Admin." : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setConfirmAuthorization(false)}>Cancelar</Button>
            <Button type="button" disabled={authorize.isPending} onClick={() => void confirm()}>
              {authorize.isPending ? "Autorizando…" : "Confirmar autorização"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function ActivationCustomerRealView({ customerId }: { customerId: string }) {
  const { data: rbac, isPending: checkingAccess } = useRbacMeQuery();
  const allowed = rbacAllows(rbac, "activation:manage");
  const { data, isPending, isError, refetch } = useCustomerActivationQuery(customerId, allowed);

  if (checkingAccess) return <div className="hk-page py-8 text-sm text-hk-muted" role="status">Verificando acesso…</div>;
  if (!allowed) {
    return <div className="hk-page hk-page--narrow py-10"><Surface title="Acesso não autorizado">
      <p>Você não tem permissão para gerenciar a Ativação deste cliente.</p>
      <Button asChild variant="outline" className="mt-4"><Link href="/clientes">Voltar para Clientes</Link></Button>
    </Surface></div>;
  }
  if (isPending) return <div className="hk-page py-8 text-sm text-hk-muted" role="status">Carregando cliente…</div>;
  if (isError || !data) {
    return <div className="hk-page hk-page--narrow py-10"><Surface title="Não foi possível abrir a Ativação">
      <p>Verifique se o cliente ainda está em Ativação e tente novamente.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void refetch()}>Tentar novamente</Button>
        <Button asChild variant="outline"><Link href="/clientes">Voltar para Clientes</Link></Button>
      </div>
    </Surface></div>;
  }

  const { customer } = data;
  return (
    <div className="hk-page space-y-6 pb-16 pt-4">
      <Link href="/clientes" className="inline-flex items-center gap-2 text-sm font-medium text-hk-muted hover:text-hk-action">
        <ArrowLeft className="size-4" aria-hidden /> Clientes &amp; Integrações
      </Link>
      <PageHeader eyebrow="Clientes / Em ativação" title={customer.name}
        description="Consulte o que já está registrado e continue a preparação deste cliente."
        meta={<Badge variant="info">Em ativação</Badge>} />

      <Surface title="Resumo do cliente">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <p className="max-w-xl">O cadastro básico está salvo. Este cliente ainda não está disponível para o trabalho estratégico e operacional.</p>
          <EditActivationCustomer customer={customer} />
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-hk-border-subtle pt-4 sm:grid-cols-2 xl:grid-cols-4">
          <Detail label="Nome" value={customer.name} />
          <Detail label="Empresa" value={customer.company} />
          <Detail label="E-mail" value={customer.email} />
          <Detail label="Telefone" value={customer.phone} />
        </dl>
      </Surface>

      <nav aria-label="Áreas da ativação" className="grid gap-3 sm:grid-cols-3">
        <a href="#materiais" className="flex items-center gap-3 rounded-xl border border-hk-border bg-hk-surface px-4 py-3 text-sm font-semibold text-hk-deep shadow-hk-sm transition-colors hover:bg-hk-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hk-action"><BookOpen className="size-4 text-hk-action" aria-hidden /> Materiais</a>
        <a href="#conexoes" className="flex items-center gap-3 rounded-xl border border-hk-border bg-hk-surface px-4 py-3 text-sm font-semibold text-hk-deep shadow-hk-sm transition-colors hover:bg-hk-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hk-action"><Cable className="size-4 text-hk-action" aria-hidden /> Conexões</a>
        <a href="#avaliacao" className="flex items-center gap-3 rounded-xl border border-hk-border bg-hk-surface px-4 py-3 text-sm font-semibold text-hk-deep shadow-hk-sm transition-colors hover:bg-hk-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hk-action"><ClipboardCheck className="size-4 text-hk-action" aria-hidden /> Avaliação</a>
      </nav>

      <div className="grid gap-4 lg:grid-cols-2">
        <Surface id="materiais" title="Materiais e contexto">
          <ActivationMaterials customerId={customerId} />
        </Surface>
        <ActivationConnections customerId={customerId} canConnect={rbacAllows(rbac, "platforms:connect")} />
      </div>
      <Surface id="avaliacao" title="Avaliação da ativação">
        <ActivationEvaluationPanel customerId={customerId} />
      </Surface>
    </div>
  );
}
