import { Sparkles } from "lucide-react";

export function DemoNotice({ children }: { children: React.ReactNode }) {
  return (
    <div role="note" className="flex items-start gap-2.5 rounded-lg border border-hk-border-subtle bg-hk-surface-muted/70 px-4 py-3 text-xs text-hk-muted">
      <Sparkles aria-hidden className="mt-0.5 size-4 shrink-0 text-hk-action" />
      <p><span className="font-semibold text-hk-ink">Dados demonstrativos.</span> {children}</p>
    </div>
  );
}
