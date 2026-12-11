"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useIssue } from "@/hooks/issue";
import { IssueDetailSkeleton } from "@/components/issue/skeletons/IssueDetailSkeleton";
import { IssueCommentsSection } from "../comments/IssueCommentsSection";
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
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Issue Details</DialogTitle>
        </DialogHeader>
        {isPending || !issue ? (
          <IssueDetailSkeleton />
        ) : (
          <ScrollArea className="-mr-4 max-h-[75vh] pr-4">
            <div className="space-y-6">
              <IssueDetailContent issue={issue} />
              <Separator />
              <IssueCommentsSection
                workspaceId={workspaceId}
                issueId={issueId}
              />
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default IssueDetailDialog;
