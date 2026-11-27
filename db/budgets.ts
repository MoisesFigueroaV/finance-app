import { integer, pgTable, text, unique } from "drizzle-orm/pg-core";
import { categories } from "./categories";

// Límite mensual de gasto por categoría (miliunidades, positivo)
export const budgets = pgTable(
  "budgets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    categoryId: text("category_id")
      .references(() => categories.id, { onDelete: "cascade" })
      .notNull(),
    amount: integer("amount").notNull(),
  },
  (t) => [unique("budgets_user_category_unique").on(t.userId, t.categoryId)],
);
