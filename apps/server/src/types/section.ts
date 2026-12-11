import type { SectionItem } from "@repo/shared/contracts/response/section";

export type MoveSectionResult =
  | { ok: true; data: SectionItem }
  | { ok: false; message: string; status: number };
