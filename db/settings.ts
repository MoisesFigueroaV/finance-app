import { pgTable, text } from "drizzle-orm/pg-core";

export const userSettings = pgTable("user_settings", {
  userId: text("user_id").primaryKey(),
  currency: text("currency").notNull().default("USD"),
  locale: text("locale").notNull().default("en-US"),
});
