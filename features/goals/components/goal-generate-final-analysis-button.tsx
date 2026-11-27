"use client";

import { HttpError } from "@/lib/api/http-client";
import { useGoalGenerateAnalysisMutation } from "@/hooks/api/use-goals-queries";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function GoalGenerateFinalAnalysisButton({
  idGoal,
  periodEndDate,
  hasAnalysis,
  disabled,
}: {
  idGoal: string;
  /** data_fim (YYYY-MM-DD) — o backend só gera após o fim do período. */
  periodEndDate?: string;
  hasAnalysis: boolean;
  disabled?: boolean;
}) {
  const gen = useGoalGenerateAnalysisMutation();
  const today = new Date().toISOString().slice(0, 10);
  const periodNotEnded = Boolean(periodEndDate && periodEndDate > today);

  const blocked =
    Boolean(disabled) ||
    gen.isPending ||
    hasAnalysis ||
    periodNotEnded;

  return (
    <Button
      type="button"
      className="gap-2 bg-hk-deep text-white hover:bg-hk-strong"
      size="sm"
      disabled={blocked}
      title={
        periodNotEnded
          ? "Disponível após a data de fim do período."
          : hasAnalysis
            ? "Esta meta já possui avaliação registrada."
            : undefined
      }
      onClick={() => {
        void (async () => {
          try {
            await gen.mutateAsync({ idGoal });
            toast.success(
              "Avaliação gerada e registrada na meta.",
            );
          } catch (e) {
            const msg =
              e instanceof HttpError
                ? e.message
                : e instanceof Error
                  ? e.message
                  : "Não foi possível gerar a avaliação.";
            toast.error(msg);
          }
        })();
      }}
    >
      {gen.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        <CheckCircle2 className="h-4 w-4" aria-hidden />
      )}
      Gerar avaliação do período
    </Button>
  );
}
