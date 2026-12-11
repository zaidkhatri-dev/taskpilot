import { check, pgTable } from "drizzle-orm/pg-core";
import { timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { text, uuid, uniqueIndex } from "drizzle-orm/pg-core";
import { boards } from "./boards.js";
import {
  TITLE_LENGTH_CHECK,
  SECTION_BOARD_ID_POSITION_IDX,
} from "../constraints.js";
import { fractionalKey } from "../types.js";

export const sections = pgTable(
  "sections",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    title: text("title").notNull(),
    boardId: uuid("board_id")
      .notNull()
      .references(() => boards.id, { onDelete: "cascade" }),
    position: fractionalKey("position").notNull(),
    createdAt: timestamp({ withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp({ withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check(TITLE_LENGTH_CHECK, sql`length(${table.title}) between 1 and 200`),
    uniqueIndex(SECTION_BOARD_ID_POSITION_IDX).on(
      table.boardId,
      table.position,
    ),
  ],
);
