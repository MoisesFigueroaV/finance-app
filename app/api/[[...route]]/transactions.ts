import { z } from "zod";
import { Hono } from "hono";
import { parse, startOfDay, endOfDay } from "date-fns";
import { createId } from "@paralleldrive/cuid2";
import { zValidator } from "@hono/zod-validator";
import { getAuth } from "@clerk/hono";
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";

import { db } from "@/db/drizzle";
import { ownsAccounts, ownsCategories } from "@/lib/api-auth";
import { transactionFingerprint } from "@/lib/import";
import {
  transactions,
  insertTransactionSchema,
  categories,
  accounts
} from "@/db/schema";

const app = new Hono()
  .get(
    "/",
    zValidator("query", z.object({
      from: z.string().optional(),
      to: z.string().optional(),
      accountId: z.string().optional(),
    })),
    async (c) => {
      const auth = getAuth(c);
      const { from, to, accountId } = c.req.valid("query");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      // Sin from/to no se filtra por fecha: se devuelven todas las transacciones
      const startDate = from
        ? startOfDay(parse(from, "yyyy-MM-dd", new Date()))
        : undefined;
      const endDate = to
        ? endOfDay(parse(to, "yyyy-MM-dd", new Date()))
        : undefined;

      const data = await db
        .select({
          id: transactions.id,
          date: transactions.date,
          category: categories.name,
          categoryId: transactions.categoryId,
          payee: transactions.payee,
          amount: transactions.amount,
          notes: transactions.notes,
          account: accounts.name,
          accountId: transactions.accountId,
        })
        .from(transactions)
        .innerJoin(accounts, eq(transactions.accountId, accounts.id))
        .leftJoin(categories, eq(transactions.categoryId, categories.id))
        .where(
          and(
            accountId ? eq(transactions.accountId, accountId) : undefined,
            eq(accounts.userId, auth.userId),
            // CAMBIO: las fechas solo se aplican si existen
            startDate ? gte(transactions.date, startDate) : undefined,
            endDate ? lte(transactions.date, endDate) : undefined,
          )
        )
        .orderBy(desc(transactions.date));

      return c.json({ data });
  })
  .get(
    "/:id",
    zValidator("param", z.object({
      id: z.string().optional(),
    })),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");

      if (!id) {
        return c.json({ error: "Missing id" }, 400);
      }

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const [data] = await db
        .select({
          id: transactions.id,
          date: transactions.date,
          categoryId: transactions.categoryId,
          payee: transactions.payee,
          amount: transactions.amount,
          notes: transactions.notes,
          accountId: transactions.accountId,
        })
        .from(transactions)
        .innerJoin(accounts, eq(transactions.accountId, accounts.id))
        .where(
          and(
            eq(transactions.id, id),
            eq(accounts.userId, auth.userId),
          ),
        );

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    }
  )
  .post(
    "/",
    zValidator("json", insertTransactionSchema.omit({
      id: true,
    })),
    async (c) => {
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

      const [data] = await db.insert(transactions).values({
        id: createId(),
        ...values,
      }).returning();

      return c.json({ data });
  })
  .post(
    "/bulk-create",
    zValidator(
      "json",
      z.array(
        insertTransactionSchema.omit({
          id: true,
        }),
      ),
    ),
    async (c) => {
      const auth = getAuth(c);
      const values = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      if (
        !(await ownsAccounts(auth.userId, values.map((v) => v.accountId))) ||
        !(await ownsCategories(auth.userId, values.map((v) => v.categoryId)))
      ) {
        return c.json({ error: "Forbidden" }, 403);
      }

      if (values.length === 0) {
        return c.json({ data: [], skipped: 0, categorized: 0 });
      }

      // Historial del usuario: para detectar duplicados y recordar categoría por beneficiario
      const history = await db
        .select({
          accountId: transactions.accountId,
          date: transactions.date,
          amount: transactions.amount,
          payee: transactions.payee,
          categoryId: transactions.categoryId,
        })
        .from(transactions)
        .innerJoin(accounts, eq(transactions.accountId, accounts.id))
        .where(eq(accounts.userId, auth.userId))
        .orderBy(desc(transactions.date));

      const seen = new Set(history.map(transactionFingerprint));
      const categoryByPayee = new Map<string, string>();
      for (const row of history) {
        const key = row.payee.trim().toLowerCase();
        if (row.categoryId && !categoryByPayee.has(key)) {
          categoryByPayee.set(key, row.categoryId);
        }
      }

      let skipped = 0;
      let categorized = 0;
      const rows: (typeof transactions.$inferInsert)[] = [];

      for (const value of values) {
        const fingerprint = transactionFingerprint(value);
        if (seen.has(fingerprint)) {
          skipped++;
          continue;
        }
        seen.add(fingerprint);

        let categoryId = value.categoryId ?? null;
        if (!categoryId) {
          categoryId = categoryByPayee.get(value.payee.trim().toLowerCase()) ?? null;
          if (categoryId) categorized++;
        }

        rows.push({ id: createId(), ...value, categoryId });
      }

      const data = rows.length > 0
        ? await db.insert(transactions).values(rows).returning()
        : [];

      return c.json({ data, skipped, categorized });
    },
  )
  .post(
    "/bulk-delete",
    zValidator(
      "json",
      z.object({
        ids: z.array(z.string()),
      }),
    ),
    async (c) => {
      const auth = getAuth(c);
      const values = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const transactionsToDelete = db.$with("transactions_to_delete").as(
        db.select({ id: transactions.id }).from(transactions)
          .innerJoin(accounts, eq(transactions.accountId, accounts.id))
          .where(and(
            inArray(transactions.id, values.ids),
            eq(accounts.userId, auth.userId),
          )),
      );

      const data = await db
        .with(transactionsToDelete)
        .delete(transactions)
        .where(
          inArray(transactions.id, sql`(select id from ${transactionsToDelete})`)
        )
        .returning({
          id: transactions.id,
        });

      return c.json({ data });
    },
  )
  .patch(
    "/:id",
    zValidator(
      "param",
      z.object({
        id: z.string().optional(),
      }),
    ),
    zValidator(
      "json",
      insertTransactionSchema.omit({
        id: true,
      })
    ),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");
      const values = c.req.valid("json");

      if (!id) {
        return c.json({ error: "Missing id" }, 400);
      }

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      if (
        !(await ownsAccounts(auth.userId, [values.accountId])) ||
        !(await ownsCategories(auth.userId, [values.categoryId]))
      ) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const transactionsToUpdate = db.$with("transactions_to_update").as(
        db.select({ id: transactions.id })
          .from(transactions)
          .innerJoin(accounts, eq(transactions.accountId, accounts.id))
          .where(and(
            eq(transactions.id, id),
            eq(accounts.userId, auth.userId),
          )),
      );

      const [data] = await db
        .with(transactionsToUpdate)
        .update(transactions)
        .set(values)
        .where(
          inArray(transactions.id, sql`(select id from ${transactionsToUpdate})`)
        )
        .returning();


      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  )
  .delete(
    "/:id",
    zValidator(
      "param",
      z.object({
        id: z.string().optional(),
      }),
    ),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");

      if (!id) {
        return c.json({ error: "Missing id" }, 400);
      }

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const transactionsToDelete = db.$with("transactions_to_delete").as(
        db.select({ id: transactions.id })
          .from(transactions)
          .innerJoin(accounts, eq(transactions.accountId, accounts.id))
          .where(and(
            eq(transactions.id, id),
            eq(accounts.userId, auth.userId),
          )),
      );

      const [data] = await db
        .with(transactionsToDelete)
        .delete(transactions)
        .where(
          inArray(
            transactions.id,
            sql`(select id from ${transactionsToDelete})`
          ),
        )
        .returning({
          id: transactions.id,
        });

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  );

export default app;
