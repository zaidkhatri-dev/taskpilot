import {
  createSection,
  deleteSection,
  getSection,
  moveSection,
  updateSection,
} from "./repository.js";
import { AppError } from "@/errors/app-error.js";
import { isUnchanged } from "@/utils/miscellaneous.js";

export const createSectionService = async (
  boardId: string,
  title: string,
  workspaceId: string,
) => {
  const section = await createSection(boardId, title, workspaceId);

  if (!section) {
    throw new AppError("Board not found", 404);
  }

  return section;
};

export const updateSectionService = async (
  sectionId: string,
  title: string,
  workspaceId: string,
) => {
  const existing = await getSection(sectionId, workspaceId);
  if (!existing)
    throw new AppError("Section you are trying to update does not exist", 404);

  if (isUnchanged({ title }, existing)) return existing;

  const section = await updateSection(sectionId, title, workspaceId);
  if (!section)
    throw new AppError("Section you are trying to update does not exist", 404);

  return section;
};

export const moveSectionService = async (
  sectionId: string,
  beforeSectionId: string | null,
  afterSectionId: string | null,
  workspaceId: string,
) => {
  if (beforeSectionId === sectionId || afterSectionId === sectionId) {
    throw new AppError("A section cannot be moved relative to itself", 400);
  }

  const result = await moveSection(
    sectionId,
    beforeSectionId,
    afterSectionId,
    workspaceId,
  );

  if (!result) {
    throw new AppError("Section not found", 404);
  }

  if ("status" in result) {
    throw new AppError(result.message, result.status);
  }

  return result;
};

export const deleteSectionService = async (
  sectionId: string,
  workspaceId: string,
) => {
  const deleted = await deleteSection(sectionId, workspaceId);
  if (!deleted)
    throw new AppError("Section you are trying to delete does not exist", 404);
};
