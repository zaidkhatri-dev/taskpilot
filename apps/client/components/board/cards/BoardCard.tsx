"use client";

import type { BoardItem } from "@repo/shared/contracts/response/board";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatName } from "@/lib/utils/formatting";
import { getBoardCoverImage } from "@/lib/utils/image";
import { BoardActionMenu } from "@/components/board/BoardActionMenu";

export interface BoardCardProps {
  board: BoardItem;
  className?: string;
  workspaceId?: string;
}

export function BoardCard({
  board,
  className,
  workspaceId: propWorkspaceId,
}: BoardCardProps) {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = propWorkspaceId ?? params?.workspaceId ?? "";

  const boardId = board.id;
  const name = formatName(board.name);
  const description = board.description ?? null;
  const coverImage = getBoardCoverImage(boardId);

  return (
    <Card
      className={`relative h-full overflow-hidden pt-0 transition-all duration-200 hover:shadow-lg${
        className ? ` ${className}` : ""
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-t-4xl">
        <Image
          src={coverImage}
          alt={name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="rounded-t-4xl object-cover"
        />
      </div>
      <CardHeader>
        <CardTitle className="truncate">{name}</CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">
          {description ?? "\u00A0"}
        </CardDescription>
      </CardHeader>
      {workspaceId && boardId && (
        <div
          className="-mt-3 -mb-2 flex justify-end px-6"
          onClick={(e) => {
            // Stop the click from reaching the parent <Link>'s onClick.
            e.stopPropagation();
            // Also cancel the <a> default navigation, but only for clicks
            // that physically happen inside this div. Clicks from portaled
            // dialogs (e.g. a form submit) bubble here through the React
            // tree and must not be cancelled.
            if (e.currentTarget.contains(e.target as Node)) {
              e.preventDefault();
            }
          }}
        >
          <BoardActionMenu workspaceId={workspaceId} board={board} />
        </div>
      )}
    </Card>
  );
}

export default BoardCard;
