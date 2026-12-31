"use client";

import Link from "next/link";
import { notFound, usePathname } from "next/navigation";
import { KanbanIcon, Plus } from "lucide-react";
import { ApiError } from "@/lib/utils/network";

import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { WorkspaceBoardsSkeleton } from "@/components/navigation/appsidebar/skeletons/WorkspaceBoardsSkeleton";
import { useWorkspaceBoards } from "@/hooks/board";
import { useWorkspacePermission } from "@/hooks/workspace";
import { CreateBoardForm } from "@/components/board/forms/CreateBoardForm";
import { formatName } from "@/lib/utils/formatting";

export interface WorkspaceBoardsProps {
  workspaceId: string;
}

export function WorkspaceBoards({ workspaceId }: WorkspaceBoardsProps) {
  const pathname = usePathname();
  const canCreateBoard = useWorkspacePermission(workspaceId, "board:create");

  const {
    data: boards,
    isPending,
    isError,
    error,
  } = useWorkspaceBoards(workspaceId);

  if (isError && !boards) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Boards</SidebarGroupLabel>

      {canCreateBoard && (
        <CreateBoardForm
          workspaceId={workspaceId}
          trigger={
            <SidebarGroupAction title="New Board">
              <Plus />
              <span className="sr-only">New Board</span>
            </SidebarGroupAction>
          }
        />
      )}

      <SidebarGroupContent>
        <SidebarMenu>
          {isPending ? (
            <WorkspaceBoardsSkeleton />
          ) : boards && boards.length > 0 ? (
            boards.map((board) => {
              const boardUrl = `/w/${workspaceId}/b/${board.id}`;

              return (
                <SidebarMenuItem key={board.id}>
                  <SidebarMenuButton
                    render={<Link href={boardUrl} className="cursor-default" />}
                    isActive={
                      pathname === boardUrl ||
                      pathname.startsWith(`${boardUrl}/`)
                    }
                    tooltip={formatName(board.name)}
                  >
                    <KanbanIcon />
                    <span className="truncate">{formatName(board.name)}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })
          ) : (
            <SidebarMenuItem>
              <p className="px-3 py-2 text-xs text-muted-foreground">
                No boards yet
              </p>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
