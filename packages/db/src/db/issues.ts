import { uniqueIndex, pgTable, check } from "drizzle-orm/pg-core";
import { timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { text, uuid, date } from "drizzle-orm/pg-core";
import { sections } from "./sections.js";
import { users } from "./users.js";
import {
  TITLE_LENGTH_CHECK,
  ISSUE_SECTION_ID_POSITION_IDX,
} from "../constraints.js";
import { fractionalKey } from "../types.js";

export const issues = pgTable(
  "issues",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    title: text("title").notNull(),
    description: text("description"),
    sectionId: uuid("section_id")
      .notNull()
      .references(() => sections.id, { onDelete: "cascade" }),
    assignedToId: uuid("assigned_to_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdById: uuid("created_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    position: fractionalKey("position").notNull(),
    deadline: date("deadline", { mode: "string" }),
    createdAt: timestamp({ withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp({ withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(TITLE_LENGTH_CHECK, sql`length(${table.title}) between 1 and 200`),
    uniqueIndex(ISSUE_SECTION_ID_POSITION_IDX).on(
      table.sectionId,
      table.position,
    ),
  ],
);
