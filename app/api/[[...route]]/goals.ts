import { z } from "zod";
import { Hono } from "hono";
import { getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";
import { createId } from "@paralleldrive/cuid2";
import { and, asc, eq, sql } from "drizzle-orm";

import { db } from "@/db/drizzle";
import { goals } from "@/db/schema";

const goalSchema = z.object({
  name: z.string().min(1),
  targetAmount: z.number().int().positive(),
  savedAmount: z.number().int().min(0).optional(),
  targetDate: z.coerce.date().nullable().optional(),
});

const idParam = zValidator("param", z.object({ id: z.string() }));

const app = new Hono()
  .get("/", async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const data = await db
      .select()
      .from(goals)
      .where(eq(goals.userId, auth.userId))
      .orderBy(asc(goals.createdAt));

    return c.json({ data });
  })
  .post("/", zValidator("json", goalSchema), async (c) => {
    const auth = getAuth(c);
    const values = c.req.valid("json");

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [data] = await db
      .insert(goals)
      .values({ id: createId(), userId: auth.userId, ...values })
      .returning();

    return c.json({ data });
  })
  .post(
    "/:id/contribute",
    idParam,
    // Positivo para aportar, negativo para retirar
    zValidator("json", z.object({ amount: z.number().int() })),
    async (c) => {
      const auth = getAuth(c);
      const { id } = c.req.valid("param");
      const { amount } = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const [data] = await db
        .update(goals)
        .set({ savedAmount: sql`GREATEST(${goals.savedAmount} + ${amount}, 0)` })
        .where(and(eq(goals.id, id), eq(goals.userId, auth.userId)))
        .returning();

      if (!data) {
        return c.json({ error: "Not found" }, 404);
      }

      return c.json({ data });
    },
  )
  .patch("/:id", idParam, zValidator("json", goalSchema.partial()), async (c) => {
    const auth = getAuth(c);
    const { id } = c.req.valid("param");
    const values = c.req.valid("json");

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [data] = await db
      .update(goals)
      .set(values)
      .where(and(eq(goals.id, id), eq(goals.userId, auth.userId)))
      .returning();

    if (!data) {
      return c.json({ error: "Not found" }, 404);
    }

    return c.json({ data });
  })
  .delete("/:id", idParam, async (c) => {
    const auth = getAuth(c);
    const { id } = c.req.valid("param");

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [data] = await db
      .delete(goals)
      .where(and(eq(goals.id, id), eq(goals.userId, auth.userId)))
      .returning({ id: goals.id });

    if (!data) {
      return c.json({ error: "Not found" }, 404);
    }

    return c.json({ data });
  });

export default app;
