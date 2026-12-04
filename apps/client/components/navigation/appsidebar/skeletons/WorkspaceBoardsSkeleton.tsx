import { SidebarMenuItem } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_WIDTHS = ["w-3/5", "w-4/5", "w-2/3"];

export const WorkspaceBoardsSkeleton = () => {
  return (
    <>
      {SKELETON_WIDTHS.map((width, index) => (
        <SidebarMenuItem key={index}>
          <div className="flex h-8 items-center gap-2 px-2">
            <Skeleton className="size-4 shrink-0 rounded-md" />
            <Skeleton className={`h-4 ${width}`} />
          </div>
        </SidebarMenuItem>
      ))}
    </>
  );
};
