import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatName } from "@/lib/utils/formatting";

export interface UserIdentityCellProps {
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  avatarId?: string | null;
}

export const UserIdentityCell = ({
  firstName,
  lastName,
  email,
  avatarId,
}: UserIdentityCellProps) => {
  const fullName = formatName(`${firstName ?? ""} ${lastName ?? ""}`);
  const avatarSrc = avatarId
    ? `/avatars/${avatarId}.svg`
    : "/avatars/avatar_01.svg";

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-9 shrink-0">
        <AvatarImage
          src={avatarSrc}
          alt={fullName || email}
          width={36}
          height={36}
        />
        <AvatarFallback>
          {(fullName || email).charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 leading-tight">
        {fullName && (
          <span className="truncate text-sm font-medium">{fullName}</span>
        )}
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </div>
    </div>
  );
};
