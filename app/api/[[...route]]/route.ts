import { Hono } from "hono";
import { handle } from "hono/vercel";
import { clerkMiddleware } from "@clerk/hono";

import accounts from "./accounts";
import categories from "./categories";
import transactions from "./transactions";
import summary from "./summary";
import subscriptions from "./subscriptions";

// Clerk se aplica una sola vez para toda la API; cada ruta valida auth con getAuth(c)
const app = new Hono()
  .basePath("/api")
  .use("*", clerkMiddleware())
  .route("/accounts", accounts)
  .route("/categories", categories)
  .route("/transactions", transactions)
  .route("/summary", summary)
  .route("/subscriptions", subscriptions);

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);

export type AppType = typeof app;
