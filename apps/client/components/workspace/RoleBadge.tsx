// components/workspace/RoleBadge.tsx
import { Badge } from "@/components/ui/badge";
import { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";

const ROLE_STYLES: Record<string, string> = {
  owner:
    "border-fuchsia-500/30 bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-400",
  admin: "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400",
  member:
    "border-slate-500/30 bg-slate-500/15 text-slate-700 dark:text-slate-400",
};

interface RoleBadgeProps {
  role?: WorkspaceMembershipRoles;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  if (!role) return null;

  return (
    <Badge
      variant="outline"
      className={`
        capitalize
        ${ROLE_STYLES[role.toLowerCase()]} ?? "text-muted-foreground"
      `}
    >
      {role}
    </Badge>
  );
}
