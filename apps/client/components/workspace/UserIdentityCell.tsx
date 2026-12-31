import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "cn";
import { formatName } from "@/lib/utils/formatting";
import { UserIdentityCellSkeleton } from "./skeletons/UserIdentityCellSkeleton";

export { UserIdentityCellSkeleton };

export interface UserIdentityCellProps {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  avatarId?: string | null;
  size?: "default" | "sm";
  suffix?: string;
  isLoading?: boolean;
  className?: string;
}

export function UserIdentityCell({
  firstName,
  lastName,
  email,
  avatarId,
  size = "default",
  suffix,
  isLoading = false,
  className,
}: UserIdentityCellProps) {
  if (isLoading) {
    return <UserIdentityCellSkeleton size={size} className={className} />;
  }
  const fullName = formatName(`${firstName ?? ""} ${lastName ?? ""}`);
  const displayName = fullName || (email ? "" : "Unnamed User");
  const label = displayName ? `${displayName}${suffix ?? ""}` : "";
  const fallbackText = (displayName || email || "?").charAt(0).toUpperCase();
  const avatarSrc = avatarId
    ? `/avatars/${avatarId}.svg`
    : "/avatars/fallback_avatar.svg";
  const isSmall = size === "sm";

  return (
    <div
      className={cn(
        "flex min-w-0 items-center",
        isSmall ? "gap-2" : "gap-3",
        className,
      )}
    >
      <Avatar
        size={isSmall ? "sm" : "default"}
        className={cn("shrink-0", !isSmall && "size-9")}
      >
        <AvatarImage
          src={avatarSrc}
          alt={label || email || "User avatar"}
          width={isSmall ? 24 : 36}
          height={isSmall ? 24 : 36}
        />
        <AvatarFallback
          className={isSmall ? "text-[10px] font-medium" : undefined}
        >
          {fallbackText}
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 leading-tight">
        {label && (
          <span
            className={cn(
              "truncate",
              isSmall ? "text-xs font-medium" : "text-sm font-medium",
            )}
          >
            {label}
          </span>
        )}
        {email && (
          <span className="truncate text-xs text-muted-foreground">
            {email}
          </span>
        )}
      </div>
    </div>
  );
}

export type UserIdentityCellWithoutEmailProps = Omit<
  UserIdentityCellProps,
  "email"
>;

export function UserIdentityCellWithoutEmail(
  props: UserIdentityCellWithoutEmailProps,
) {
  return <UserIdentityCell {...props} email={undefined} />;
}
