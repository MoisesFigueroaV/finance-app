import { z } from "zod";
import { Hono } from "hono";
import { getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";
import { createId } from "@paralleldrive/cuid2";
import { endOfMonth, startOfMonth } from "date-fns";
import { and, eq, gte, lt, lte, sql } from "drizzle-orm";

import { db } from "@/db/drizzle";
import { accounts, budgets, categories, transactions } from "@/db/schema";
import { ownsCategories } from "@/lib/api-auth";

const app = new Hono()
  // Categorías del usuario con su presupuesto y lo gastado en el mes actual
  .get("/", async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const now = new Date();
    const from = startOfMonth(now);
    const to = endOfMonth(now);

    const spent = db
      .select({
        categoryId: transactions.categoryId,
        spent: sql<number>`SUM(ABS(${transactions.amount}))`.as("spent"),
      })
      .from(transactions)
      .innerJoin(accounts, eq(transactions.accountId, accounts.id))
      .where(
        and(
          eq(accounts.userId, auth.userId),
          lt(transactions.amount, 0),
          gte(transactions.date, from),
          lte(transactions.date, to),
        ),
      )
      .groupBy(transactions.categoryId)
      .as("spent");

    const data = await db
      .select({
        categoryId: categories.id,
        category: categories.name,
        budgetId: budgets.id,
        amount: budgets.amount,
        spent: sql<number>`COALESCE(${spent.spent}, 0)`.mapWith(Number),
      })
      .from(categories)
      .leftJoin(
        budgets,
        and(eq(budgets.categoryId, categories.id), eq(budgets.userId, auth.userId)),
      )
      .leftJoin(spent, eq(spent.categoryId, categories.id))
      .where(eq(categories.userId, auth.userId))
      .orderBy(categories.name);

    return c.json({ data, period: { from: from.toISOString(), to: to.toISOString() } });
  })
  .put(
    "/:categoryId",
    zValidator("param", z.object({ categoryId: z.string() })),
    zValidator("json", z.object({ amount: z.number().int().positive() })),
    async (c) => {
      const auth = getAuth(c);
      const { categoryId } = c.req.valid("param");
      const { amount } = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      if (!(await ownsCategories(auth.userId, [categoryId]))) {
        return c.json({ error: "Not found" }, 404);
      }

      const [data] = await db
        .insert(budgets)
        .values({ id: createId(), userId: auth.userId, categoryId, amount })
        .onConflictDoUpdate({
          target: [budgets.userId, budgets.categoryId],
          set: { amount },
        })
        .returning();

      return c.json({ data });
    },
  )
  .delete(
    "/:categoryId",
    zValidator("param", z.object({ categoryId: z.string() })),
    async (c) => {
      const auth = getAuth(c);
      const { categoryId } = c.req.valid("param");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const [data] = await db
        .delete(budgets)
        .where(and(eq(budgets.userId, auth.userId), eq(budgets.categoryId, categoryId)))
        .returning({ id: budgets.id });

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  );

export default app;
