import type { Metadata } from "next";
import { use } from "react";

export const metadata: Metadata = {
  title: "Issue",
};
import { IssueDetailView } from "@/components/issue/IssueDetailView";

interface IssuePageProps {
  params: Promise<{ workspaceId: string; boardId: string; issueId: string }>;
}

function RoutePage({ params }: IssuePageProps) {
  const { workspaceId, boardId, issueId } = use(params);

  return (
    <IssueDetailView
      workspaceId={workspaceId}
      boardId={boardId}
      issueId={issueId}
    />
  );
}

export default RoutePage;
