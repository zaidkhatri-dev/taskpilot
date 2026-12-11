"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import type { WorkspaceAllUsers } from "@repo/shared/contracts/response/workspace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { AssigneeField } from "@/components/issue/forms/AssigneeField";
import { useAssignIssue } from "@/hooks/issue";

export interface AssignIssueTargetAssignee {
  id: string;
  firstName: string | null;
  lastName: string | null;
  avatarId: string | null;
}

export interface AssignIssueDialogProps {
  workspaceId: string;
  issueId: string;
  currentAssignee: AssignIssueTargetAssignee | null;
  canAssignSelf: boolean;
  canAssignOther: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssignIssueDialog = ({
  workspaceId,
  issueId,
  currentAssignee,
  canAssignSelf,
  canAssignOther,
  open,
  onOpenChange,
}: AssignIssueDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <AssignIssueDialogBody
          workspaceId={workspaceId}
          issueId={issueId}
          currentAssignee={currentAssignee}
          canAssignSelf={canAssignSelf}
          canAssignOther={canAssignOther}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

const AssignIssueDialogBody = ({
  workspaceId,
  issueId,
  currentAssignee,
  canAssignSelf,
  canAssignOther,
  onSuccess,
}: {
  workspaceId: string;
  issueId: string;
  currentAssignee: AssignIssueTargetAssignee | null;
  canAssignSelf: boolean;
  canAssignOther: boolean;
  onSuccess: () => void;
}) => {
  const [selectedUser, setSelectedUser] = useState<WorkspaceAllUsers | null>(
    currentAssignee
      ? {
          userId: currentAssignee.id,
          firstName: currentAssignee.firstName,
          lastName: currentAssignee.lastName,
          avatarId: currentAssignee.avatarId,
        }
      : null,
  );

  const { boardId } = useParams<{ boardId: string }>();
  const { mutate: assignIssueMutation, isPending } = useAssignIssue();

  const isUnchanged = selectedUser?.userId === currentAssignee?.id;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedUser || isUnchanged) return;

    assignIssueMutation(
      {
        workspaceId,
        boardId,
        issueId,
        action: "assign",
        assignToId: selectedUser.userId,
      },
      {
        onSuccess: () => onSuccess(),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader className="mb-4">
        <DialogTitle>Assign current issue</DialogTitle>
      </DialogHeader>

      <AssigneeField
        workspaceId={workspaceId}
        value={selectedUser}
        onChange={setSelectedUser}
        canAssignSelf={canAssignSelf}
        canAssignOther={canAssignOther}
        allowUnassign={false}
      />

      <DialogFooter className="mt-4">
        <Button
          type="submit"
          className="w-full"
          disabled={isPending || !selectedUser || isUnchanged}
        >
          {isPending ? <Spinner /> : "Assign issue"}
        </Button>
      </DialogFooter>
    </form>
  );
};
