import {
  createSection,
  deleteSection,
  getSection,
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

export const deleteSectionService = async (
  sectionId: string,
  workspaceId: string,
) => {
  const deleted = await deleteSection(sectionId, workspaceId);
  if (!deleted)
    throw new AppError("Section you are trying to delete does not exist", 404);
};
