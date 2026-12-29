"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ActiveUsersAvatarGroup } from "@/components/ws/ActiveUsersAvatarGroup";
import { ActiveUserMenuItem } from "@/components/ws/ActiveUserMenuItem";
import { useBoardActiveUsers } from "@/hooks/ws";
import { useWorkspacePermission } from "@/hooks/workspace";

export interface BoardActiveUsersProps {
  workspaceId: string;
  boardId: string;
}

/**
 * Displays a live overlapping avatar stack of users currently viewing the
 * board, with a dropdown menu showing each user's full details.
 */
export function BoardActiveUsers({
  workspaceId,
  boardId,
}: BoardActiveUsersProps) {
  const canViewActiveUsers = useWorkspacePermission(
    workspaceId,
    "board:active-users",
  );
  const { activeUsers } = useBoardActiveUsers(
    workspaceId,
    boardId,
    canViewActiveUsers,
  );

  if (!canViewActiveUsers || activeUsers.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`View ${activeUsers.length} active ${activeUsers.length === 1 ? "user" : "users"}`}
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ActiveUsersAvatarGroup users={activeUsers} />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full bg-success" />
            <span>Active on this board ({activeUsers.length})</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {activeUsers.map((user) => (
            <ActiveUserMenuItem key={user.id} user={user} />
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
