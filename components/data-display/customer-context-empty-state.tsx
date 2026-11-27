import { Card } from "@/components/ui/card";
import { Users } from "lucide-react";

export function CustomerContextEmptyState({ area }: { area: string }) {
  return (
    <Card role="status" className="flex max-w-2xl items-start gap-3 border-dashed p-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-hk-info-soft text-hk-info">
        <Users aria-hidden className="size-5" />
      </span>
      <div>
        <h2 className="font-semibold text-hk-deep">Selecione um cliente</h2>
        <p className="mt-1 text-sm leading-6 text-hk-muted">
          Use o seletor da Área do cliente, no menu lateral, para acessar {area}.
        </p>
      </div>
    </Card>
  );
}
