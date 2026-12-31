"use client";

import { useState } from "react";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ApiError } from "@/lib/utils/network";

let isRedirectingToSignIn = false;

function handleUnauthorizedError(error: unknown, queryClient: QueryClient) {
  if (!(error instanceof ApiError) || error.status !== 401) return;
  if (typeof window === "undefined") return;

  const { pathname } = window.location;
  if (pathname === "/signin" || pathname === "/verify") return;
  if (isRedirectingToSignIn) return;
  isRedirectingToSignIn = true;

  queryClient.clear();
  document.cookie = "lastWorkspaceId=; path=/; max-age=0; samesite=lax";
  window.location.replace("/signin");
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      queryCache: new QueryCache({
        onError: (error) => {
          handleUnauthorizedError(error, client);
        },
      }),
      mutationCache: new MutationCache({
        onError: (error) => {
          handleUnauthorizedError(error, client);
        },
      }),
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          refetchOnWindowFocus: false,
          retry: (failureCount, error) => {
            if (
              error instanceof ApiError &&
              (error.status === 401 || error.status === 404)
            ) {
              return false;
            }
            return failureCount < 1;
          },
        },
      },
    });

    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
