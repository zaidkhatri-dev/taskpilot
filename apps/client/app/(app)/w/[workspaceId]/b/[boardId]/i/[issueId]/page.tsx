import { use } from "react";
import { IssueDetailView } from "@/components/issue/IssueDetailView";

interface IssuePageProps {
  params: Promise<{ workspaceId: string; boardId: string; issueId: string }>;
}

const RoutePage = ({ params }: IssuePageProps) => {
  const { workspaceId, boardId, issueId } = use(params);

  return (
    <IssueDetailView
      workspaceId={workspaceId}
      boardId={boardId}
      issueId={issueId}
    />
  );
};

export default RoutePage;
