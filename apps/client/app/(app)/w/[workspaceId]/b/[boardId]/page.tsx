import { use } from "react";
import { BoardView } from "@/components/board/BoardView";

interface BoardPageProps {
  params: Promise<{ workspaceId: string; boardId: string }>;
}

const RoutePage = ({ params }: BoardPageProps) => {
  const { workspaceId, boardId } = use(params);

  return <BoardView workspaceId={workspaceId} boardId={boardId} />;
};

export default RoutePage;
