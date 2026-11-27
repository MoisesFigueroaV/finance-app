import { beforeEach, describe, expect, it, vi } from "vitest";

// --- Mocks -------------------------------------------------------------
// Sesión simulada: cada test decide el userId
const authState = vi.hoisted(() => ({ userId: null as string | null }));

vi.mock("@clerk/hono", () => ({
  clerkMiddleware: () => async (_c: unknown, next: () => Promise<void>) => next(),
  getAuth: () => ({ userId: authState.userId }),
}));

// Query builder encadenable: cualquier método devuelve el mismo objeto y al
// hacer `await` resuelve con el resultado configurado.
const dbState = vi.hoisted(() => ({ results: [] as unknown[][] }));

vi.mock("@/db/drizzle", () => {
  const chain = (): unknown => {
    const proxy: unknown = new Proxy(() => {}, {
      get(_target, prop) {
        if (prop === "then") {
          const result = dbState.results.shift() ?? [];
          return (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
            Promise.resolve(result).then(resolve, reject);
        }
        return () => proxy;
      },
      apply: () => proxy,
    });
    return proxy;
  };

  return {
    db: new Proxy({}, { get: () => () => chain() }),
  };
});

vi.mock("@lemonsqueezy/lemonsqueezy.js", () => ({
  lemonSqueezySetup: vi.fn(),
  createCheckout: vi.fn(),
  getSubscription: vi.fn(),
}));

const { GET, POST, PATCH } = await import("@/app/api/[[...route]]/route");

const call = (handler: (req: Request) => Response | Promise<Response>, path: string, init?: RequestInit) =>
  handler(
    new Request(`http://localhost/api${path}`, {
      ...init,
      headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    }),
  );

beforeEach(() => {
  authState.userId = null;
  dbState.results = [];
});

// --- Tests -------------------------------------------------------------
describe("authentication", () => {
  it.each(["/accounts", "/categories", "/transactions", "/summary", "/budgets", "/recurring", "/goals", "/settings"])(
    "GET %s returns 401 without a session",
    async (path) => {
      const res = await call(GET, path);
      expect(res.status).toBe(401);
    },
  );
});

describe("validation", () => {
  it("rejects a goal without a positive target", async () => {
    authState.userId = "user_1";
    const res = await call(POST, "/goals", {
      method: "POST",
      body: JSON.stringify({ name: "Trip", targetAmount: -5 }),
    });
    expect(res.status).toBe(400);
  });

  it("rejects an unsupported currency", async () => {
    authState.userId = "user_1";
    const res = await call(PATCH, "/settings", {
      method: "PATCH",
      body: JSON.stringify({ currency: "XYZ" }),
    });
    expect(res.status).toBe(400);
  });
});

describe("settings", () => {
  it("returns defaults when the user has no settings yet", async () => {
    authState.userId = "user_1";
    dbState.results = [[]];

    const res = await call(GET, "/settings");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { currency: "USD", locale: "en-US" } });
  });
});

describe("transactions", () => {
  it("refuses to create a transaction in an account the user does not own", async () => {
    authState.userId = "user_1";
    // ownsAccounts → no encuentra la cuenta
    dbState.results = [[]];

    const res = await call(POST, "/transactions", {
      method: "POST",
      body: JSON.stringify({
        accountId: "someone-elses-account",
        amount: -1000,
        payee: "Coffee",
        date: "2026-01-01",
      }),
    });
    expect(res.status).toBe(403);
  });

  it("skips duplicates and auto-categorizes on bulk import", async () => {
    authState.userId = "user_1";
    const existing = {
      accountId: "acc_1",
      date: new Date("2026-01-05T00:00:00Z"),
      amount: -1500,
      payee: "Netflix",
      categoryId: "cat_subs",
    };

    dbState.results = [
      [{ id: "acc_1" }], // ownsAccounts
      [existing], // historial
      [{ id: "new_1", categoryId: "cat_subs" }], // insert returning
    ];

    const res = await call(POST, "/transactions/bulk-create", {
      method: "POST",
      body: JSON.stringify([
        { accountId: "acc_1", date: "2026-01-05", amount: -1500, payee: "netflix" }, // duplicado
        { accountId: "acc_1", date: "2026-02-05", amount: -1500, payee: "Netflix" }, // nuevo → categoría
      ]),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.skipped).toBe(1);
    expect(body.categorized).toBe(1);
  });
});
