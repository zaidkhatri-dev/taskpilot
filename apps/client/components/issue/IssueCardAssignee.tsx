"use client";

import type { Board } from "@repo/contracts/response/board";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatName } from "@/lib/utils/formatting";

type AssignedTo = Board["sections"][number]["issues"][number]["assignedTo"];

export interface IssueCardAssigneeProps {
  assignedTo: AssignedTo;
}

const getInitials = (
  firstName?: string | null,
  lastName?: string | null,
): string => {
  const first = firstName?.trim().charAt(0).toUpperCase() ?? "";
  const last = lastName?.trim().charAt(0).toUpperCase() ?? "";
  return `${first}${last}` || "?";
};

export const IssueCardAssignee = ({ assignedTo }: IssueCardAssigneeProps) => {
  if (!assignedTo) {
    return (
      <div className="mt-auto flex items-center justify-end">
        <Badge
          variant="outline"
          className="font-normal text-muted-foreground"
        >
          Unassigned
        </Badge>
      </div>
    );
  }

  const fullName = formatName(
    `${assignedTo.firstName ?? ""} ${assignedTo.lastName ?? ""}`,
  );
  const initials = getInitials(assignedTo.firstName, assignedTo.lastName);

  return (
    <div className="mt-auto flex min-w-0 items-center justify-end gap-2">
      <Avatar size="sm">
        <AvatarFallback className="text-[10px] font-medium">
          {initials}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-xs text-muted-foreground">
        {fullName || "Unnamed User"}
      </span>
    </div>
  );
};
