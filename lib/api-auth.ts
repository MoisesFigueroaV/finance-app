import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db/drizzle";
import { accounts, categories } from "@/db/schema";

/** Comprueba que todas las cuentas pertenecen al usuario. */
export async function ownsAccounts(userId: string, accountIds: string[]) {
  const ids = [...new Set(accountIds)];
  if (ids.length === 0) return true;

  const rows = await db
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.userId, userId), inArray(accounts.id, ids)));

  return rows.length === ids.length;
}

/** Comprueba que todas las categorías (no nulas) pertenecen al usuario. */
export async function ownsCategories(userId: string, categoryIds: (string | null | undefined)[]) {
  const ids = [...new Set(categoryIds.filter((id): id is string => !!id))];
  if (ids.length === 0) return true;

  const rows = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.userId, userId), inArray(categories.id, ids)));

  return rows.length === ids.length;
}
