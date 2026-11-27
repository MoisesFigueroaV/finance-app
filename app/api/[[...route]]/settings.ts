import { z } from "zod";
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";

import { db } from "@/db/drizzle";
import { userSettings } from "@/db/schema";
import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from "@/lib/utils";
import { CURRENCIES, LOCALES } from "@/lib/preferences";

const app = new Hono()
  .get("/", async (c) => {
    const auth = getAuth(c);

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const [data] = await db
      .select({ currency: userSettings.currency, locale: userSettings.locale })
      .from(userSettings)
      .where(eq(userSettings.userId, auth.userId));

    return c.json({
      data: data ?? { currency: DEFAULT_CURRENCY, locale: DEFAULT_LOCALE },
    });
  })
  .patch(
    "/",
    zValidator(
      "json",
      z.object({
        currency: z.enum(CURRENCIES.map((c) => c.code) as [string, ...string[]]).optional(),
        locale: z.enum(LOCALES.map((l) => l.code) as [string, ...string[]]).optional(),
      }),
    ),
    async (c) => {
      const auth = getAuth(c);
      const values = c.req.valid("json");

      if (!auth?.userId) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const [data] = await db
        .insert(userSettings)
        .values({ userId: auth.userId, ...values })
        .onConflictDoUpdate({ target: userSettings.userId, set: values })
        .returning({ currency: userSettings.currency, locale: userSettings.locale });

      return c.json({ data });
    },
  );

export default app;
