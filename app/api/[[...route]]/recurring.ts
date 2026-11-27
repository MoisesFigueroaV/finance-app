import { z } from "zod";
import { Hono } from "hono";
import { getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";
import { createId } from "@paralleldrive/cuid2";
import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db/drizzle";
import {
  accounts,
  categories,
  FREQUENCIES,
  recurringTransactions,
  transactions,
} from "@/db/schema";
import { ownsAccounts, ownsCategories } from "@/lib/api-auth";
import { collectDueDates } from "@/lib/recurring";

const recurringSchema = z.object({
  accountId: z.string().min(1),
  categoryId: z.string().nullable().optional(),
  payee: z.string().min(1),
  amount: z.number().int(),
  notes: z.string().nullable().optional(),
  frequency: z.enum(FREQUENCIES),
  nextDate: z.coerce.date(),
  active: z.boolean().optional(),
});

const app = new Hono()
  .get("/", async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const data = await db
      .select({
        id: recurringTransactions.id,
        payee: recurringTransactions.payee,
        amount: recurringTransactions.amount,
        notes: recurringTransactions.notes,
        frequency: recurringTransactions.frequency,
        nextDate: recurringTransactions.nextDate,
        active: recurringTransactions.active,
        accountId: recurringTransactions.accountId,
        account: accounts.name,
        categoryId: recurringTransactions.categoryId,
        category: categories.name,
      })
      .from(recurringTransactions)
      .innerJoin(accounts, eq(recurringTransactions.accountId, accounts.id))
      .leftJoin(categories, eq(recurringTransactions.categoryId, categories.id))
      .where(eq(recurringTransactions.userId, auth.userId))
      .orderBy(asc(recurringTransactions.nextDate));

    return c.json({ data });
  })
  .get(
    "/:id",
    zValidator("param", z.object({ id: z.string() })),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const [data] = await db
        .select()
        .from(recurringTransactions)
        .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, auth.userId)));

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  )
  .post("/", zValidator("json", recurringSchema), async (c) => {
    const auth = getAuth(c);
    const values = c.req.valid("json");

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (
      !(await ownsAccounts(auth.userId, [values.accountId])) ||
      !(await ownsCategories(auth.userId, [values.categoryId]))
    ) {
      return c.json({ error: "Forbidden" }, 403);
    }

    const [data] = await db
      .insert(recurringTransactions)
      .values({ id: createId(), userId: auth.userId, ...values })
      .returning();

    return c.json({ data });
  })
  // Genera las transacciones vencidas y avanza nextDate
  .post("/process", async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const items = await db
      .select()
      .from(recurringTransactions)
      .where(and(eq(recurringTransactions.userId, auth.userId), eq(recurringTransactions.active, true)));

    let created = 0;

    for (const item of items) {
      const { dueDates, nextDate } = collectDueDates(item.nextDate, item.frequency);
      if (dueDates.length === 0) continue;

      // Avanzar primero evita duplicados si dos peticiones llegan a la vez
      const [claimed] = await db
        .update(recurringTransactions)
        .set({ nextDate })
        .where(
          and(
            eq(recurringTransactions.id, item.id),
            eq(recurringTransactions.nextDate, item.nextDate),
          ),
        )
        .returning({ id: recurringTransactions.id });

      if (!claimed) continue;

      await db.insert(transactions).values(
        dueDates.map((date) => ({
          id: createId(),
          accountId: item.accountId,
          categoryId: item.categoryId,
          payee: item.payee,
          amount: item.amount,
          notes: item.notes,
          date,
        })),
      );

      created += dueDates.length;
    }

    return c.json({ data: { created } });
  })
  .patch(
    "/:id",
    zValidator("param", z.object({ id: z.string() })),
    zValidator("json", recurringSchema.partial()),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");
      const values = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      if (
        (values.accountId && !(await ownsAccounts(auth.userId, [values.accountId]))) ||
        !(await ownsCategories(auth.userId, [values.categoryId]))
      ) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const [data] = await db
        .update(recurringTransactions)
        .set(values)
        .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, auth.userId)))
        .returning();

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  )
  .delete(
    "/:id",
    zValidator("param", z.object({ id: z.string() })),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const [data] = await db
        .delete(recurringTransactions)
        .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, auth.userId)))
        .returning({ id: recurringTransactions.id });

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  );

export default app;
