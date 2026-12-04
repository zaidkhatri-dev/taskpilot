import { Badge } from "@/components/ui/badge";
import { formatName } from "@/lib/utils/formatting";

const SECTION_STYLES = [
  "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400",
  "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400",
  "border-purple-500/30 bg-purple-500/15 text-purple-700 dark:text-purple-400",
  "border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-400",
  "border-cyan-500/30 bg-cyan-500/15 text-cyan-700 dark:text-cyan-400",
] as const;

export interface SectionBadgeProps {
  title: string;
  index: number;
}

export const SectionBadge = ({ title, index }: SectionBadgeProps) => {
  const formattedTitle = formatName(title);
  const style = SECTION_STYLES[Math.abs(index) % SECTION_STYLES.length];

  return (
    <Badge variant="outline" className={style}>
      {formattedTitle}
    </Badge>
  );
};
