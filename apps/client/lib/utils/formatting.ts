import { format, parseISO } from "date-fns";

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

export const formatShortDate = (date?: string | null): string => {
  if (!date) return "";
  return format(parseISO(date), "MMM d");
};

export const isDatePast = (date: string): boolean => {
  const today = format(new Date(), "yyyy-MM-dd");
  return date < today;
};
