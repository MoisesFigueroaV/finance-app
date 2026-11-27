import { Hono } from "hono";
import { handle } from "hono/vercel";
import { clerkMiddleware } from "@clerk/hono";

import accounts from "./accounts";
import categories from "./categories";
import transactions from "./transactions";
import summary from "./summary";
import subscriptions from "./subscriptions";
import settings from "./settings";
import budgets from "./budgets";
import recurring from "./recurring";
import goals from "./goals";

// Clerk se aplica una sola vez para toda la API; cada ruta valida auth con getAuth(c)
const app = new Hono()
  .basePath("/api")
  .use("*", clerkMiddleware())
  .route("/accounts", accounts)
  .route("/categories", categories)
  .route("/transactions", transactions)
  .route("/summary", summary)
  .route("/subscriptions", subscriptions)
  .route("/settings", settings)
  .route("/budgets", budgets)
  .route("/recurring", recurring)
  .route("/goals", goals);

export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);

export type AppType = typeof app;
