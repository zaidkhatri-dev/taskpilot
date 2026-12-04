import { Skeleton } from "@/components/ui/skeleton";

export const BoardViewSkeleton = () => {
  return (
    <div className="flex gap-4 p-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex w-72 shrink-0 flex-col gap-3 rounded-2xl border bg-muted/40 p-3"
        >
          <Skeleton className="h-6 w-24 rounded-md" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, j) => (
              <Skeleton key={j} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
