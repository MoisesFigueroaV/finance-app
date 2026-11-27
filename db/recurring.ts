import { boolean, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { accounts } from "./accounts";
import { categories } from "./categories";

export const FREQUENCIES = ["weekly", "monthly", "yearly"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export const recurringTransactions = pgTable("recurring_transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  accountId: text("account_id")
    .references(() => accounts.id, { onDelete: "cascade" })
    .notNull(),
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  payee: text("payee").notNull(),
  amount: integer("amount").notNull(),
  notes: text("notes"),
  frequency: text("frequency", { enum: FREQUENCIES }).notNull(),
  // Próxima fecha en la que se generará la transacción
  nextDate: timestamp("next_date", { mode: "date" }).notNull(),
  active: boolean("active").notNull().default(true),
});
