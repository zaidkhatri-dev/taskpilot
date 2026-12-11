import type { MoveSectionResult } from "@/types/section.js";

const fail = (status: number, message: string): MoveSectionResult => ({
  ok: false,
  status,
  message,
});

export { fail };
