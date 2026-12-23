import type { Metadata } from "next";
import { use } from "react";

export const metadata: Metadata = {
  title: "Board",
};
import { BoardView } from "@/components/board/BoardView";

interface BoardPageProps {
  params: Promise<{ workspaceId: string; boardId: string }>;
}

function RoutePage({ params }: BoardPageProps) {
  const { workspaceId, boardId } = use(params);

  return <BoardView workspaceId={workspaceId} boardId={boardId} />;
}

export default RoutePage;
