import Link from "next/link";
import { House } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function WorkspaceNotFound() {
  return (
    <div className="flex min-h-[60vh] w-full flex-1 flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-4">
        <h2 className="text-xl font-bold tracking-tight">
          Resource not found
        </h2>
        <p className="text-base text-muted-foreground">
          The workspace, board, or issue you requested could not be found.
        </p>
        <div className="flex items-center justify-center">
          <Link
            href="/w"
            className={cn(buttonVariants({ size: "lg" }), "cursor-default")}
          >
            <House data-icon="inline-start" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
