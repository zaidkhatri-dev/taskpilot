import { format, formatDistanceToNow, parseISO } from "date-fns";

export function formatName(name?: string | null): string {
  if (!name) return "";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function formatDate(date?: string | null): string {
  return !date ? "—" : format(parseISO(date), "MMM d, yyyy");
}

export function formatShortDate(date?: string | null): string {
  return !date ? "" : format(parseISO(date), "MMM d");
}

export function isDatePast(date: string): boolean {
  const today = format(new Date(), "yyyy-MM-dd");
  return date < today;
}

export function formatRelativeTime(date?: string | null): string {
  return date ? formatDistanceToNow(parseISO(date), { addSuffix: true }) : "";
}
