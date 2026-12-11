"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import type { Board } from "@repo/shared/contracts/response/board";
import { DragDropProvider, useDroppable } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { Plus } from "lucide-react";
import { SectionCard } from "@/components/section/SectionCard";
import { CreateSectionForm } from "@/components/section/forms/CreateSectionForm";
import { Card } from "@/components/ui/card";
import { useMoveIssue } from "@/hooks/issue";
import { useMoveSection } from "@/hooks/section";

type Section = Board["sections"][number];

export interface SectionListProps {
  sections: Section[];
  workspaceId: string;
  boardId: string;
  canCreateSection: boolean;
}

interface BoardDropZoneProps {
  children: ReactNode;
}

const BoardDropZone = ({ children }: BoardDropZoneProps) => {
  const { ref } = useDroppable({
    id: "board",
    accept: "section",
    collisionPriority: 0,
  });

  return (
    <div
      ref={ref}
      className="flex min-h-full w-max min-w-full flex-1 items-start gap-4 p-6"
    >
      {children}
    </div>
  );
};

export const SectionList = ({
  sections,
  workspaceId,
  boardId,
  canCreateSection,
}: SectionListProps) => {
  const [prevSections, setPrevSections] = useState<Section[]>(sections);
  const [orderedSections, setOrderedSections] = useState<Section[]>(sections);
  const dragSnapshotRef = useRef<Section[] | null>(null);
  const { mutate: moveSectionMutation } = useMoveSection();
  const { mutate: moveIssueMutation } = useMoveIssue();

  if (sections !== prevSections) {
    setPrevSections(sections);
    setOrderedSections(sections);
  }

  const handleDragStart: ComponentProps<
    typeof DragDropProvider
  >["onDragStart"] = () => {
    dragSnapshotRef.current = orderedSections;
  };

  const handleDragOver: ComponentProps<
    typeof DragDropProvider
  >["onDragOver"] = (event) => {
    const { source, target } = event.operation;
    if (!source || !target || source.type !== "issue") return;

    const sourceId = String(source.id);
    const targetId = String(target.id);
    if (sourceId === targetId) return;

    setOrderedSections((prev) => {
      const sourceSectionIndex = prev.findIndex((s) =>
        s.issues.some((i) => i.id === sourceId),
      );
      if (sourceSectionIndex === -1) return prev;

      const sourceSection = prev[sourceSectionIndex]!;
      const sourceIssueIndex = sourceSection.issues.findIndex(
        (i) => i.id === sourceId,
      );
      const movedIssue = sourceSection.issues[sourceIssueIndex];
      if (!movedIssue) return prev;

      let targetSectionIndex: number;
      let targetIssueIndex: number;

      if (target.type === "column") {
        const targetSectionId =
          (target.data as { sectionId?: string } | undefined)?.sectionId ??
          targetId.replace(/^column:/, "");
        targetSectionIndex = prev.findIndex((s) => s.id === targetSectionId);
        if (targetSectionIndex === -1) return prev;
        targetIssueIndex = prev[targetSectionIndex]!.issues.length;
      } else if (target.type === "issue") {
        targetSectionIndex = prev.findIndex((s) =>
          s.issues.some((i) => i.id === targetId),
        );
        if (targetSectionIndex === -1) return prev;
        targetIssueIndex = prev[targetSectionIndex]!.issues.findIndex(
          (i) => i.id === targetId,
        );
      } else {
        return prev;
      }

      if (
        sourceSectionIndex === targetSectionIndex &&
        sourceIssueIndex === targetIssueIndex
      ) {
        return prev;
      }

      const next = prev.map((s) => ({ ...s, issues: [...s.issues] }));
      const [removed] = next[sourceSectionIndex]!.issues.splice(
        sourceIssueIndex,
        1,
      );
      if (!removed) return prev;

      next[targetSectionIndex]!.issues.splice(targetIssueIndex, 0, removed);
      return next;
    });
  };

  const handleDragEnd: ComponentProps<typeof DragDropProvider>["onDragEnd"] = (
    event,
  ) => {
    const previousSections = dragSnapshotRef.current ?? orderedSections;
    dragSnapshotRef.current = null;

    if (event.canceled) {
      setOrderedSections(previousSections);
      return;
    }

    const { source, target } = event.operation;
    if (!source || !target) return;

    if (source.type === "issue") {
      const issueId = String(source.id);

      const initialSection = previousSections.find((s) =>
        s.issues.some((i) => i.id === issueId),
      );
      const initialIndex =
        initialSection?.issues.findIndex((i) => i.id === issueId) ?? -1;

      const finalSection = orderedSections.find((s) =>
        s.issues.some((i) => i.id === issueId),
      );
      const finalIndex =
        finalSection?.issues.findIndex((i) => i.id === issueId) ?? -1;

      if (!finalSection || finalIndex === -1) {
        setOrderedSections(previousSections);
        return;
      }

      if (
        initialSection?.id === finalSection.id &&
        initialIndex === finalIndex
      ) {
        return;
      }

      const beforeIssueId =
        finalIndex > 0 ? finalSection.issues[finalIndex - 1]!.id : null;
      const afterIssueId =
        finalIndex < finalSection.issues.length - 1
          ? finalSection.issues[finalIndex + 1]!.id
          : null;

      moveIssueMutation(
        {
          workspaceId,
          boardId,
          issueId,
          sectionId: finalSection.id,
          beforeIssueId,
          afterIssueId,
        },
        {
          onError: () => {
            setOrderedSections(previousSections);
          },
        },
      );
      return;
    }

    if (source.type !== "section" || !isSortable(source)) return;

    const fromIndex = source.initialIndex;
    const toIndex = source.index;

    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;

    const reordered = [...orderedSections];
    const [moved] = reordered.splice(fromIndex, 1);

    if (!moved) return;

    reordered.splice(toIndex, 0, moved);

    const beforeSectionId = toIndex > 0 ? reordered[toIndex - 1]!.id : null;
    const afterSectionId =
      toIndex < reordered.length - 1 ? reordered[toIndex + 1]!.id : null;

    setOrderedSections(reordered);

    moveSectionMutation(
      {
        workspaceId,
        boardId,
        sectionId: moved.id,
        beforeSectionId,
        afterSectionId,
      },
      {
        onError: () => {
          setOrderedSections(previousSections);
        },
      },
    );
  };

  return (
    <DragDropProvider
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <BoardDropZone>
        {orderedSections.map((section, index) => (
          <SectionCard
            key={section.id}
            section={section}
            index={index}
            workspaceId={workspaceId}
            boardId={boardId}
          />
        ))}

        {canCreateSection && (
          <CreateSectionForm
            workspaceId={workspaceId}
            boardId={boardId}
            triggerIsNativeButton={false}
            trigger={
              <Card className="flex min-h-60 w-72 shrink-0 cursor-default flex-col items-center justify-center gap-3 border-2 border-dashed border-muted-foreground/25 bg-transparent p-6 shadow-none ring-0 transition-all duration-200 hover:-translate-y-1 hover:border-muted-foreground/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex size-9 items-center justify-center rounded-full bg-background shadow-xs">
                  <Plus className="size-4 text-muted-foreground" />
                </div>
                <span className="font-heading text-base font-medium text-foreground">
                  Add Section
                </span>
              </Card>
            }
          />
        )}
      </BoardDropZone>
    </DragDropProvider>
  );
};

export default SectionList;
