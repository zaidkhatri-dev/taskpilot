import type { Metadata } from "next";
import { use } from "react";

export const metadata: Metadata = {
  title: "Boards",
};
import { BoardsList } from "@/components/board/BoardsList";

interface WorkspaceBoardsPageProps {
  params: Promise<{ workspaceId: string }>;
}

function RoutePage({ params }: WorkspaceBoardsPageProps) {
  const { workspaceId } = use(params);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6">
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Boards
        </h1>
      </header>

      <div className="flex flex-1 flex-col gap-6 p-6">
        <BoardsList workspaceId={workspaceId} />
      </div>
    </div>
  );
}

export default RoutePage;
