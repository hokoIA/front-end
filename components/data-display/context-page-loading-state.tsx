import { PageHeader } from "@/components/data-display/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export function ContextPageLoadingState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="hk-page space-y-6 pb-16 pt-4" role="status" aria-live="polite" aria-busy="true" aria-label={`Carregando ${title}`}>
      <PageHeader title={title} description={description} />
      <div className="space-y-4">
        <Skeleton className="h-12 w-full rounded-lg" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
