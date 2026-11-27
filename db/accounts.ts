import { relations } from "drizzle-orm";
import { integer, pgTable, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { transactions } from "./transactions";

export const ACCOUNT_TYPES = ["bank", "card", "cash", "savings", "investment"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  plaidId: text("plaid_id"),
  name: text("name").notNull(),
  userId: text("user_id").notNull(),
  type: text("type", { enum: ACCOUNT_TYPES }).notNull().default("bank"),
  // Saldo inicial en miliunidades
  initialBalance: integer("initial_balance").notNull().default(0),
});

export const accountsRelations = relations(accounts, ({ many }) => ({
  transactions: many(transactions),
}));

export const insertAccountSchema = createInsertSchema(accounts, {
  name: z.string().min(1, "Add a name"),
  type: z.enum(ACCOUNT_TYPES).optional(),
}).omit({
  id: true,
  userId: true,
  plaidId: true,
});
