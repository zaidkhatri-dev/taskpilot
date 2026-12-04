import { ApiResponse } from "./common.js";

export interface SectionItem {
  id: string;
  title: string;
  position: string;
}

export type GetSectionsResponse = ApiResponse<SectionItem[]>;
export type CreateSectionResponse = ApiResponse<SectionItem>;
export type UpdateSectionResponse = ApiResponse<SectionItem>;
export type MoveSectionResponse = ApiResponse<SectionItem>;
export type DeleteSectionResponse = ApiResponse<null>;
