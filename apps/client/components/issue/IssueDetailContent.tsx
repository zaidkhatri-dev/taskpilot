import { cn } from "cn";
import { formatShortDate, isDatePast } from "@/lib/utils/formatting";
import type { GetIssueResponse } from "@repo/shared/contracts/response/issue";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserIdentityCellWithoutEmail } from "@/components/workspace/UserIdentityCell";

type IssueData = NonNullable<GetIssueResponse["data"]>;

export interface IssueDetailContentProps {
  issue: IssueData;
}

export const IssueDetailContent = ({ issue }: IssueDetailContentProps) => {
  const isOverdue = issue.deadline ? isDatePast(issue.deadline) : false;

  return (
    <ScrollArea className="-mr-4 max-h-[60vh] pr-4">
      <Card className="w-full">
        <CardContent className="space-y-6">
          <section className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Title</h3>
            <p className="whitespace-pre-wrap text-sm">{issue.title}</p>
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Description
            </h3>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {issue.description || "No description"}
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Deadline
            </h3>
            <p className={cn("text-sm", isOverdue && "text-destructive")}>
              {issue.deadline ? formatShortDate(issue.deadline) : "No deadline"}
            </p>
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Assignee
            </h3>
            {issue.assignedTo ? (
              <UserIdentityCellWithoutEmail {...issue.assignedTo} size="sm" />
            ) : (
              <p className="text-sm">Unassigned</p>
            )}
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Created By
            </h3>
            <UserIdentityCellWithoutEmail {...issue.createdBy} size="sm" />
          </section>
        </CardContent>
      </Card>
    </ScrollArea>
  );
};

export default IssueDetailContent;
