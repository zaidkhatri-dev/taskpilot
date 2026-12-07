export const formatName = (name?: string | null): string => {
  if (!name) return "";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export const formatDate = (date?: Date | string): string => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const toLocalDate = (date: Date | string): Date => {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

export const formatShortDate = (date?: Date | string | null): string => {
  if (!date) return "";
  return toLocalDate(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

export const isDatePast = (date: Date | string): boolean => {
  return new Date(date) < new Date();
};
