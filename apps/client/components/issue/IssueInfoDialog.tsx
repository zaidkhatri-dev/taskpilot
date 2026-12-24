"use client";

import {
  CheckCircle2,
  Info,
  UserCheck,
  UserMinus,
  XCircle,
} from "lucide-react";
import { useWorkspaceRole } from "@/hooks/workspace";
import { RoleBadge } from "@/components/workspace/RoleBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

export interface IssueInfoDialogProps {
  workspaceId: string;
}

type Role = NonNullable<ReturnType<typeof useWorkspaceRole>>;

interface Permission {
  title: string;
  description: string;
  allowed: boolean;
}

interface PermissionSection {
  title: string;
  icon: typeof UserCheck;
  permissions: Permission[];
}

function getAssignmentPermissions(role: Role): PermissionSection[] {
  const isPrivileged = role === "owner" || role === "admin";

  return [
    {
      title: "Assign Issues",
      icon: UserCheck,
      permissions: [
        {
          title: "Claim unassigned issue",
          description: "Assign any unassigned issue to yourself.",
          allowed: true,
        },
        {
          title: "Assign to someone else",
          description: isPrivileged
            ? "Any accepted workspace member."
            : "Only issues you created or currently hold.",
          allowed: true,
        },
        {
          title: "Take over an issue",
          description: isPrivileged
            ? "Reassign any member's issue to yourself."
            : "Only if you originally created it.",
          allowed: true,
        },
      ],
    },
    {
      title: "Unassign Issues",
      icon: UserMinus,
      permissions: [
        {
          title: "Unassign yourself",
          description: "Remove yourself from any issue.",
          allowed: true,
        },
        {
          title: "Unassign someone else",
          description: isPrivileged
            ? "Remove any member from an issue."
            : "Admins and owners only.",
          allowed: isPrivileged,
        },
      ],
    },
  ];
}

export function IssueInfoDialog({ workspaceId }: IssueInfoDialogProps) {
  const role = useWorkspaceRole(workspaceId);

  if (!role) return null;

  const sections = getAssignmentPermissions(role);

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label="Issue assignment permissions"
            className="rounded-full shadow-md"
          />
        }
      >
        <Info className="size-4" />
      </DialogTrigger>

      <DialogContent className="flex flex-col sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
            <DialogTitle>Assignment permissions</DialogTitle>

            <RoleBadge role={role} />
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          {sections.map((section, index) => {
            const SectionIcon = section.icon;

            return (
              <div key={section.title} className="flex flex-col gap-2">
                {index > 0 && <Separator />}

                <div className="flex items-center gap-1.5">
                  <SectionIcon className="size-3.5 text-muted-foreground" />
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {section.title}
                  </h3>
                </div>

                <div className="divide-y rounded-lg border bg-muted/30">
                  {section.permissions.map((permission) => (
                    <div
                      key={permission.title}
                      className="flex items-start gap-2.5 px-3 py-2"
                    >
                      {permission.allowed ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      ) : (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                      )}

                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug">
                          {permission.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
