import { Skeleton } from "@/components/ui/skeleton";

export interface SettingsListSkeletonProps {
  variant: "invitations" | "memberships";
}

export const SettingsListSkeleton = ({ variant }: SettingsListSkeletonProps) => {
  return (
    <>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          {variant === "memberships" ? (
            <div className="flex min-w-0 items-center gap-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-16" />
            </div>
          ) : (
            <Skeleton className="h-5 w-32" />
          )}

          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-16" />
            {variant === "invitations" && <Skeleton className="h-8 w-16" />}
          </div>
        </div>
      ))}
    </>
  );
};
