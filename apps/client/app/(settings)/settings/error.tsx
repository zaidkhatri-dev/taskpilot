"use client";

import {
  RouteErrorFallback,
  type RouteErrorFallbackProps,
} from "@/components/common/RouteErrorFallback";

function RouteError({ error, reset }: RouteErrorFallbackProps) {
  return <RouteErrorFallback error={error} reset={reset} />;
}

export default RouteError;
