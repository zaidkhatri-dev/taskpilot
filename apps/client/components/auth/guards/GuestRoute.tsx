"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import { useSession } from "@/hooks/auth";

export interface GuestRouteProps {
  children: ReactNode;
}

export const GuestRoute = ({ children }: GuestRouteProps) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    // If session exists, authenticated users shouldn't be on guest routes
    if (session) {
      router.replace(session.isOnboarded ? "/w" : "/onboarding");
    }
  }, [isPending, session, router]);

  // While loading session or when a user is logged in (about to redirect), show loader
  const isGuest = !isPending && !session;

  if (!isGuest) {
    return <FullPageLoader />;
  }

  return children;
};

export default GuestRoute;
