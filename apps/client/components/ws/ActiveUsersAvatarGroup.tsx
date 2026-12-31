"use client";

import type { ActiveUserData } from "@repo/shared/contracts/response/ws";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { formatName } from "@/lib/utils/formatting";
import { clientConfig } from "@/client-config";

export interface ActiveUsersAvatarGroupProps {
  users: ActiveUserData[];
}

function getUserDisplayName(user: ActiveUserData): string {
  const fullName = formatName(`${user.firstName ?? ""} ${user.lastName ?? ""}`);
  return fullName || user.email;
}

/**
 * Renders an overlapping stack of active user avatars with an overflow count
 * badge when the number of active users exceeds the visible limit.
 */
export function ActiveUsersAvatarGroup({ users }: ActiveUsersAvatarGroupProps) {
  const visibleUsers = users.slice(0, clientConfig.WS_MAX_VISIBLE_AVATARS);
  const overflowCount = users.length - visibleUsers.length;

  return (
    <AvatarGroup>
      {visibleUsers.map((user) => {
        const displayName = getUserDisplayName(user);
        const avatarSrc = user.avatarId
          ? `/avatars/${user.avatarId}.svg`
          : "/avatars/fallback_avatar.svg";

        return (
          <Avatar
            key={user.id}
            size="default"
            className="ring-2 ring-background"
          >
            <AvatarImage
              src={avatarSrc}
              alt={displayName}
              width={32}
              height={32}
            />
            <AvatarFallback>
              {displayName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        );
      })}
      {overflowCount > 0 && (
        <AvatarGroupCount className="ring-2 ring-background">
          +{overflowCount}
        </AvatarGroupCount>
      )}
    </AvatarGroup>
  );
}
