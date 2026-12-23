import type { Metadata } from "next";
import { InvitationsList } from "@/components/workspace/InvitationsList";

export const metadata: Metadata = {
  title: "Invitations",
};

function RoutePage() {
  return (
    <div className="flex flex-1 flex-col items-center px-6 pt-16 pb-20">
      <div className="w-full max-w-2xl">
        <h1 className="mb-8 text-2xl font-semibold tracking-tight text-foreground">
          Invitations
        </h1>
        <InvitationsList />
      </div>
    </div>
  );
}

export default RoutePage;
