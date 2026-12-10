"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import type { Board } from "@repo/shared/contracts/response/board";
import { DragDropProvider, useDroppable } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { Plus } from "lucide-react";
import { SectionCard } from "@/components/section/SectionCard";
import { CreateSectionForm } from "@/components/section/forms/CreateSectionForm";
import { Card } from "@/components/ui/card";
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
  const { mutate: moveSectionMutation } = useMoveSection();

  if (sections !== prevSections) {
    setPrevSections(sections);
    setOrderedSections(sections);
  }

  const handleDragEnd: ComponentProps<typeof DragDropProvider>["onDragEnd"] = (
    event,
  ) => {
    if (event.canceled) return;

    const { source, target } = event.operation;
    if (!source || !target || !isSortable(source)) return;

    const fromIndex = source.initialIndex;
    const toIndex = source.index;

    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;

    const previousSections = orderedSections;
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
    <DragDropProvider onDragEnd={handleDragEnd}>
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
