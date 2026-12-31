"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  useQueryClient,
  useQueryErrorResetBoundary,
} from "@tanstack/react-query";
import { House, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export interface RouteErrorFallbackProps {
  error: unknown;
  retry: () => void;
  homeHref?: string;
  homeLabel?: string;
}

function getErrorDigest(error: unknown): string | undefined {
  if (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.trim().length > 0
  ) {
    return error.digest;
  }
  return undefined;
}

export function RouteErrorFallback({
  error,
  retry,
  homeHref = "/w",
  homeLabel = "Go Home",
}: RouteErrorFallbackProps) {
  const queryClient = useQueryClient();
  const { reset: resetQueryErrors } = useQueryErrorResetBoundary();
  const digest = getErrorDigest(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  function handleRetry() {
    resetQueryErrors();
    void queryClient.resetQueries({
      predicate: (query) => query.state.status === "error",
    });
    retry();
  }

  return (
    <div className="flex min-h-[60vh] w-full flex-1 flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-4">
        <h2 className="text-xl font-bold tracking-tight">
          Something went wrong
        </h2>
        <p className="text-base text-muted-foreground">
          An unexpected error occurred. Please try again.
        </p>
        {digest && (
          <p className="text-sm text-muted-foreground">Error ID: {digest}</p>
        )}
        <div className="flex items-center justify-center gap-3">
          <Button size="lg" onClick={handleRetry}>
            <RotateCcw data-icon="inline-start" />
            Try again
          </Button>
          <Link
            href={homeHref}
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "cursor-default",
            )}
          >
            <House data-icon="inline-start" />
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
