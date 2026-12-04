"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { useSession } from "@/hooks/auth";

export interface ProtectedRouteProps {
  children: ReactNode;
  requireOnboarding: boolean;
}

export const ProtectedRoute = ({
  children,
  requireOnboarding,
}: ProtectedRouteProps) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    // No valid session → redirect to sign in
    if (!session) {
      router.replace("/signin");
      return;
    }

    if (requireOnboarding && !session.isOnboarded) {
      router.replace("/onboarding");
      return;
    }

    if (!requireOnboarding && session.isOnboarded) {
      router.replace("/w");
    }
  }, [isPending, session, requireOnboarding, router]);

  // Show loader while the session query is in-flight or a redirect is pending
  const isAuthorized =
    !isPending &&
    session !== null &&
    session !== undefined &&
    (requireOnboarding ? session.isOnboarded : !session.isOnboarded);

  if (!isAuthorized) {
    return <FullPageLoader />;
  }

  return children;
};

export default ProtectedRoute;
