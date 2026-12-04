import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const UpdateUserFormSkeleton = () => {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-24 rounded-full" />
        <Skeleton className="h-9 w-36 rounded-md" />
      </div>
      <Card className="w-full">
        <CardContent className="space-y-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </CardContent>
      </Card>
      <div className="flex w-full justify-center sm:justify-end">
        <Skeleton className="h-10 w-28" />
      </div>
    </div>
  );
};
