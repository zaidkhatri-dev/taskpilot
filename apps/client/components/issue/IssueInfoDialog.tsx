"use client";

import {
  ArrowRightLeft,
  CheckCircle2,
  Crown,
  Info,
  Pencil,
  PlusCircle,
  Shield,
  User,
  UserCheck,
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
import { ScrollArea } from "@/components/ui/scroll-area";

export interface IssueInfoDialogProps {
  workspaceId: string;
}

interface RuleItem {
  label: string;
  detail: string;
  allowed: boolean;
}

interface RuleSection {
  title: string;
  icon: typeof PlusCircle;
  items: RuleItem[];
}

type Role = NonNullable<ReturnType<typeof useWorkspaceRole>>;

const ROLE_META: Record<Role, { label: string; icon: typeof Crown }> = {
  owner: { label: "Owner", icon: Crown },
  admin: { label: "Admin", icon: Shield },
  member: { label: "Member", icon: User },
};

const getRoleSections = (role: Role): RuleSection[] => {
  const isPrivileged = role === "owner" || role === "admin";

  return [
    {
      title: "Create & Move",
      icon: PlusCircle,
      items: [
        {
          label: "Create issues",
          detail:
            "Any column, with an optional assignee (any accepted workspace member).",
          allowed: true,
        },
        {
          label: "Move issues",
          detail:
            "Any issue to any column on the same board. Moving never changes the assignee.",
          allowed: true,
        },
      ],
    },
    {
      title: "Update & Delete",
      icon: Pencil,
      items: [
        {
          label: isPrivileged ? "Update any issue" : "Update own issues only",
          detail: isPrivileged
            ? "Edit any issue in the workspace. Updating never changes the assignee."
            : "Only issues you created. Updating never changes the assignee.",
          allowed: true,
        },
        {
          label: isPrivileged ? "Delete any issue" : "Delete own issues only",
          detail: isPrivileged
            ? "Remove any issue in the workspace."
            : "Only issues you created.",
          allowed: true,
        },
      ],
    },
    {
      title: "Assign & Unassign",
      icon: UserCheck,
      items: isPrivileged
        ? [
            {
              label: "Assign to anyone",
              detail:
                "Assign any issue to any accepted workspace member, or take over any issue.",
              allowed: true,
            },
            {
              label: "Unassign anyone",
              detail: "Remove the assignee from any issue.",
              allowed: true,
            },
          ]
        : [
            {
              label: "Assign unassigned issue to self",
              detail: "Pick up any unassigned issue.",
              allowed: true,
            },
            {
              label: "Assign to someone else",
              detail: "Allowed if you are the creator or current assignee.",
              allowed: true,
            },
            {
              label: "Take over a held issue",
              detail:
                "Assign someone else's issue to self only if you created it.",
              allowed: true,
            },
            {
              label: "Unassign self",
              detail: "Remove yourself from any issue assigned to you.",
              allowed: true,
            },
            {
              label: "Unassign someone else",
              detail: "Only admins and owners can unassign other members.",
              allowed: false,
            },
          ],
    },
  ];
};

export const IssueInfoDialog = ({ workspaceId }: IssueInfoDialogProps) => {
  const role = useWorkspaceRole(workspaceId);

  if (!role) return null;

  const { label: roleLabel, icon: RoleIcon } = ROLE_META[role];
  const sections = getRoleSections(role);

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label="Issue permissions info"
            className="rounded-full shadow-md"
          />
        }
      >
        <Info className="size-4" />
      </DialogTrigger>
      <DialogContent className="flex flex-col sm:max-w-lg">
        <DialogHeader className="shrink-0">
          <div className="flex items-center gap-2.5">
            <DialogTitle>Issue permissions</DialogTitle>
            <Badge variant="secondary" className="gap-1">
              <RoleIcon className="size-3" />
              {roleLabel}
            </Badge>
          </div>
        </DialogHeader>

        {/* The viewport itself gets the max height, so it scrolls while the
            dialog still shrinks to fit short content. 6rem ≈ header + padding. */}
        <ScrollArea className="-mx-6 px-6 [&_[data-slot=scroll-area-viewport]]:max-h-[calc(65vh-6rem)]">
          <div className="flex flex-col gap-4 pb-1">
            {sections.map((section, idx) => {
              const SectionIcon =
                section.title === "Create & Move"
                  ? ArrowRightLeft
                  : section.icon;

              return (
                <div key={section.title} className="flex flex-col gap-2.5">
                  {idx > 0 && <Separator />}
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <SectionIcon className="size-4 text-muted-foreground" />
                    <span>{section.title}</span>
                  </div>
                  <div className="grid gap-2">
                    {section.items.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-start gap-2.5 rounded-lg border bg-muted/30 px-3 py-2"
                      >
                        {item.allowed ? (
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                        ) : (
                          <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                        )}
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-foreground">
                            {item.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {item.detail}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
