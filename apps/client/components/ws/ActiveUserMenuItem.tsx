"use client";

import type { ActiveUserData } from "@repo/shared/contracts/response/ws";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserIdentityCell } from "@/components/workspace/UserIdentityCell";

export interface ActiveUserMenuItemProps {
  user: ActiveUserData;
}

/**
 * Renders a single active user's full profile details inside the active users
 * dropdown menu.
 */
export function ActiveUserMenuItem({ user }: ActiveUserMenuItemProps) {
  return (
    <DropdownMenuItem closeOnClick={false}>
      <UserIdentityCell
        firstName={user.firstName}
        lastName={user.lastName}
        email={user.email}
        avatarId={user.avatarId}
        size="sm"
      />
    </DropdownMenuItem>
  );
}
