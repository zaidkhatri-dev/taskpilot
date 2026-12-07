"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIssue } from "@/hooks/issue";
import { IssueDetailSkeleton } from "@/components/issue/skeletons/IssueDetailSkeleton";
import { IssueDetailContent } from "./IssueDetailContent";

export interface IssueDetailDialogProps {
  workspaceId: string;
  issueId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const IssueDetailDialog = ({
  workspaceId,
  issueId,
  open,
  onOpenChange,
}: IssueDetailDialogProps) => {
  const {
    data: issue,
    isPending,
    isError,
    error,
  } = useIssue(workspaceId, issueId, open);
  if (isError && !issue) throw error;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Issue Details</DialogTitle>
        </DialogHeader>
        {isPending || !issue ? (
          <IssueDetailSkeleton />
        ) : (
          <IssueDetailContent issue={issue} />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default IssueDetailDialog;
