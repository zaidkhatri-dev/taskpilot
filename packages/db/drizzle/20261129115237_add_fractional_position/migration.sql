DROP INDEX "section_id_position_idx";--> statement-breakpoint
ALTER TABLE "issues" ALTER COLUMN "position" SET DATA TYPE text collate "C" USING "position"::text collate "C";--> statement-breakpoint
ALTER TABLE "sections" ALTER COLUMN "position" SET DATA TYPE text collate "C" USING "position"::text collate "C";--> statement-breakpoint
CREATE UNIQUE INDEX "issue_section_id_position_idx" ON "issues" ("section_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "section_board_id_position_idx" ON "sections" ("board_id","position");