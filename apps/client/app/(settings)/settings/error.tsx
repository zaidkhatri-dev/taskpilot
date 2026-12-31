"use client";

import { RouteErrorFallback } from "@/components/common/RouteErrorFallback";

interface RouteErrorProps {
  error: unknown;
  retry: () => void;
}

function RouteError({ error, retry }: RouteErrorProps) {
  return (
    <RouteErrorFallback
      error={error}
      retry={retry}
      homeHref="/w"
      homeLabel="Back Home"
    />
  );
}

export default RouteError;
