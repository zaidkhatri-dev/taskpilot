DROP INDEX IF EXISTS "issues_section_id_position_idx";--> statement-breakpoint
DROP INDEX IF EXISTS "sections_board_id_position_idx";--> statement-breakpoint
ALTER TABLE "issues" ADD COLUMN "created_by_id" uuid NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "issue_section_id_position_idx" ON "issues" ("section_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "section_board_id_position_idx" ON "sections" ("board_id","position");--> statement-breakpoint
ALTER TABLE "issues" ADD CONSTRAINT "issues_created_by_id_users_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL;