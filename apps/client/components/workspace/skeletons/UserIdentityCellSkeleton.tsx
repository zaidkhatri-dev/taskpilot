import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

export interface UserIdentityCellSkeletonProps {
  size?: "default" | "sm";
  showEmail?: boolean;
  className?: string;
}

export function UserIdentityCellSkeleton({
  size = "default",
  showEmail = true,
  className,
}: UserIdentityCellSkeletonProps) {
  const isSmall = size === "sm";

  return (
    <div
      className={cn(
        "flex min-w-0 items-center",
        isSmall ? "gap-2" : "gap-3",
        className,
      )}
    >
      <Skeleton
        className={cn("shrink-0 rounded-full", isSmall ? "size-6" : "size-9")}
      />
      <div className="flex flex-col gap-1.5">
        <Skeleton className={isSmall ? "h-3 w-20" : "h-3.5 w-28"} />
        {showEmail && (
          <Skeleton className={isSmall ? "h-2.5 w-28" : "h-3 w-36"} />
        )}
      </div>
    </div>
  );
}
