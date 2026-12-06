import {
  sqliteTable,
  text,
  integer,
  primaryKey,
} from "drizzle-orm/sqlite-core";

export const demoSessions = sqliteTable(
  "demo_sessions",
  {
    id: text("id").notNull(),
    kind: text("kind").notNull(),
    payload: text("payload").notNull(),
    revision: integer("revision").notNull().default(0),
    expiresAt: integer("expires_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.id, t.kind] })],
);
