"use client";

import {
  CheckCircle2,
  Crown,
  Info,
  Shield,
  User,
  UserCheck,
  UserMinus,
  XCircle,
} from "lucide-react";
import { useWorkspaceRole } from "@/hooks/workspace";
import { Badge } from "@/components/ui/badge";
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

const ROLE_META: Record<Role, { label: string; icon: typeof Crown }> = {
  owner: { label: "Owner", icon: Crown },
  admin: { label: "Admin", icon: Shield },
  member: { label: "Member", icon: User },
};

function getAssignmentPermissions(role: Role): PermissionSection[] {
  const isPrivileged = role === "owner" || role === "admin";

  return [
    {
      title: "Assign Issues",
      icon: UserCheck,
      permissions: [
        {
          title: "Assign an unassigned issue to yourself",
          description: "Pick up any issue that currently has no assignee.",
          allowed: true,
        },
        {
          title: "Assign an issue to someone else",
          description: isPrivileged
            ? "Assign any issue to any accepted workspace member."
            : "Only if you created the issue or are its current assignee.",
          allowed: true,
        },
        {
          title: "Take over someone else's issue",
          description: isPrivileged
            ? "Assign any issue currently held by another member to yourself."
            : "Only if you originally created the issue.",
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
          description: "Remove yourself as the assignee of an issue.",
          allowed: true,
        },
        {
          title: "Unassign someone else",
          description: isPrivileged
            ? "Remove any member from any assigned issue."
            : "Only admins and owners can unassign other members.",
          allowed: isPrivileged,
        },
      ],
    },
  ];
}

export function IssueInfoDialog({ workspaceId }: IssueInfoDialogProps) {
  const role = useWorkspaceRole(workspaceId);

  if (!role) return null;

  const { label, icon: RoleIcon } = ROLE_META[role];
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

      <DialogContent className="flex flex-col sm:max-w-lg">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>Assignment permissions</DialogTitle>

            <Badge variant="secondary" className="gap-1">
              <RoleIcon className="size-3" />
              {label}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground">
            Here&apos;s what you can do when assigning or unassigning workspace
            issues.
          </p>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {sections.map((section, index) => {
            const SectionIcon = section.icon;

            return (
              <div key={section.title} className="flex flex-col gap-3">
                {index > 0 && <Separator />}

                <div className="flex items-center gap-2">
                  <SectionIcon className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">{section.title}</h3>
                </div>

                <div className="grid gap-2">
                  {section.permissions.map((permission) => (
                    <div
                      key={permission.title}
                      className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3"
                    >
                      {permission.allowed ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      ) : (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                      )}

                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-medium">
                          {permission.title}
                        </p>

                        <p className="text-xs leading-relaxed text-muted-foreground">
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
