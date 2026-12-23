import type { Metadata } from "next";
import { MembershipsList } from "@/components/workspace/MembershipsList";

export const metadata: Metadata = {
  title: "Memberships",
};

function RoutePage() {
  return (
    <div className="flex flex-1 flex-col items-center px-6 pt-16 pb-20">
      <div className="w-full max-w-2xl">
        <h1 className="mb-8 text-2xl font-semibold tracking-tight text-foreground">
          Memberships
        </h1>
        <MembershipsList />
      </div>
    </div>
  );
}

export default RoutePage;
