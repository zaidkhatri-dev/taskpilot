import { Badge } from "@/components/ui/badge";
import { getSectionStyle } from "@/lib/utils/color";
import { formatName } from "@/lib/utils/formatting";

export interface SectionBadgeProps {
  title: string;
  index?: number;
}

export const SectionBadge = ({ title }: SectionBadgeProps) => {
  const formattedTitle = formatName(title);
  const style = getSectionStyle(title);

  return (
    <Badge variant="outline" className={style}>
      {formattedTitle}
    </Badge>
  );
};
