import { Hono } from "hono";
import { cors } from "hono/cors";
import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "./database";
import * as schema from "./database/schema";
import { auth } from "./auth";
import { authMiddleware, requireAuth } from "./middleware/auth";
import { seedUserData, rid } from "./lib/seed";

type Variables = {
  user: { id: string; name: string; email: string; image?: string | null } | null;
  session: unknown;
};

const app = new Hono<{ Variables: Variables }>()
  .use(
    cors({
      origin: (origin) => origin ?? "*",
      credentials: true,
      exposeHeaders: ["set-auth-token"],
    }),
  )
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use("*", authMiddleware)
  .get("/health", (c) => c.json({ status: "ok" }, 200))

  // Ensure demo data exists for the logged-in user
  .post("/bootstrap", requireAuth, async (c) => {
    const user = c.get("user")!;
    await seedUserData(user.id, user.name || "Member");
    return c.json({ ok: true }, 200);
  })

  .get("/me", requireAuth, async (c) => {
    const user = c.get("user")!;
    return c.json({ user }, 200);
  })

  // Accounts + summary
  .get("/accounts", requireAuth, async (c) => {
    const user = c.get("user")!;
    await seedUserData(user.id, user.name || "Member");
    const rows = await db
      .select()
      .from(schema.accounts)
      .where(eq(schema.accounts.userId, user.id));
    return c.json({ accounts: rows }, 200);
  })

  .get("/summary", requireAuth, async (c) => {
    const user = c.get("user")!;
    await seedUserData(user.id, user.name || "Member");
    const accounts = await db
      .select()
      .from(schema.accounts)
      .where(eq(schema.accounts.userId, user.id));

    // monthly income/spend (current month)
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const txns = await db
      .select()
      .from(schema.transactions)
      .where(eq(schema.transactions.userId, user.id));

    const monthTxns = txns.filter((t) => new Date(t.date) >= start);
    const income = monthTxns
      .filter((t) => t.amount > 0 && t.type !== "transfer")
      .reduce((a, t) => a + t.amount, 0);
    const spend = monthTxns
      .filter((t) => t.amount < 0 && t.type !== "transfer")
      .reduce((a, t) => a + Math.abs(t.amount), 0);

    // spending by category (last 90d, debits only, non-transfer)
    const catMap: Record<string, number> = {};
    txns
      .filter((t) => t.amount < 0 && t.type !== "transfer")
      .forEach((t) => {
        catMap[t.category] = (catMap[t.category] || 0) + Math.abs(t.amount);
      });
    const byCategory = Object.entries(catMap)
      .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
      .sort((a, b) => b.amount - a.amount);

    // monthly trend (6 months)
    const trend: { month: string; income: number; spend: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const ms = new Date(d.getFullYear(), d.getMonth(), 1);
      const me = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const mTxns = txns.filter((t) => {
        const dt = new Date(t.date);
        return dt >= ms && dt < me;
      });
      trend.push({
        month: d.toLocaleString("en-US", { month: "short" }),
        income: Math.round(mTxns.filter((t) => t.amount > 0 && t.type !== "transfer").reduce((a, t) => a + t.amount, 0)),
        spend: Math.round(mTxns.filter((t) => t.amount < 0 && t.type !== "transfer").reduce((a, t) => a + Math.abs(t.amount), 0)),
      });
    }

    // Net worth across all accounts (credit balances are negative and reduce the total)
    const totalBalance = accounts.reduce((a, acc) => a + acc.balance, 0);

    return c.json(
      {
        accounts,
        totalBalance: Math.round(totalBalance * 100) / 100,
        monthIncome: Math.round(income * 100) / 100,
        monthSpend: Math.round(spend * 100) / 100,
        byCategory,
        trend,
      },
      200,
    );
  })

  // Transactions with filtering
  .get("/transactions", requireAuth, async (c) => {
    const user = c.get("user")!;
    await seedUserData(user.id, user.name || "Member");
    const { type, accountId, q, status, limit } = c.req.query();

    const conds = [eq(schema.transactions.userId, user.id)];
    if (type && type !== "all") conds.push(eq(schema.transactions.type, type));
    if (accountId && accountId !== "all") conds.push(eq(schema.transactions.accountId, accountId));
    if (status && status !== "all") conds.push(eq(schema.transactions.status, status));

    let rows = await db
      .select()
      .from(schema.transactions)
      .where(and(...conds))
      .orderBy(desc(schema.transactions.date))
      .limit(limit ? Number(limit) : 500);

    if (q) {
      const ql = q.toLowerCase();
      rows = rows.filter(
        (t) =>
          t.merchant.toLowerCase().includes(ql) ||
          t.category.toLowerCase().includes(ql) ||
          (t.description ?? "").toLowerCase().includes(ql),
      );
    }
    return c.json({ transactions: rows }, 200);
  })

  // Transfer funds
  .post("/transfer", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ fromAccountId: string; toAccountId: string; amount: number; note?: string }>();
    const amount = Number(body.amount);
    if (!amount || amount <= 0) return c.json({ message: "Invalid amount" }, 400);
    if (body.fromAccountId === body.toAccountId) return c.json({ message: "Choose different accounts" }, 400);

    const accs = await db.select().from(schema.accounts).where(eq(schema.accounts.userId, user.id));
    const from = accs.find((a) => a.id === body.fromAccountId);
    const to = accs.find((a) => a.id === body.toAccountId);
    if (!from || !to) return c.json({ message: "Account not found" }, 404);
    if (from.type !== "credit" && from.balance < amount) return c.json({ message: "Insufficient funds" }, 400);

    const now = new Date();
    await db.update(schema.accounts).set({ balance: from.balance - amount }).where(eq(schema.accounts.id, from.id));
    await db.update(schema.accounts).set({ balance: to.balance + amount }).where(eq(schema.accounts.id, to.id));

    await db.insert(schema.transactions).values([
      {
        id: rid("txn"),
        userId: user.id,
        accountId: from.id,
        type: "transfer",
        category: "Transfer",
        merchant: `Transfer to ${to.name}`,
        description: body.note || "Internal transfer",
        amount: -amount,
        status: "completed",
        date: now,
      },
      {
        id: rid("txn"),
        userId: user.id,
        accountId: to.id,
        type: "transfer",
        category: "Transfer",
        merchant: `Transfer from ${from.name}`,
        description: body.note || "Internal transfer",
        amount: amount,
        status: "completed",
        date: now,
      },
    ]);

    await db.insert(schema.notifications).values({
      id: rid("ntf"),
      userId: user.id,
      title: "Transfer completed",
      body: `$${amount.toFixed(2)} moved from ${from.name} to ${to.name}.`,
      kind: "success",
    });

    return c.json({ ok: true }, 200);
  })

  // Pay a bill (external)
  .post("/pay-bill", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json<{ accountId: string; payee: string; amount: number }>();
    const amount = Number(body.amount);
    if (!amount || amount <= 0 || !body.payee) return c.json({ message: "Invalid input" }, 400);
    const accs = await db.select().from(schema.accounts).where(eq(schema.accounts.userId, user.id));
    const acc = accs.find((a) => a.id === body.accountId);
    if (!acc) return c.json({ message: "Account not found" }, 404);
    if (acc.type !== "credit" && acc.balance < amount) return c.json({ message: "Insufficient funds" }, 400);

    await db.update(schema.accounts).set({ balance: acc.balance - amount }).where(eq(schema.accounts.id, acc.id));
    await db.insert(schema.transactions).values({
      id: rid("txn"),
      userId: user.id,
      accountId: acc.id,
      type: "utility",
      category: "Bill Payment",
      merchant: body.payee,
      description: "Bill payment",
      amount: -amount,
      status: "completed",
      date: new Date(),
    });
    return c.json({ ok: true }, 200);
  })

  // Cards
  .get("/cards", requireAuth, async (c) => {
    const user = c.get("user")!;
    await seedUserData(user.id, user.name || "Member");
    const rows = await db.select().from(schema.cards).where(eq(schema.cards.userId, user.id));
    return c.json({ cards: rows }, 200);
  })
  .patch("/cards/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = c.req.param("id");
    const body = await c.req.json<Partial<{ frozen: boolean; contactless: boolean; onlinePayments: boolean; spendingLimit: number }>>();
    const owned = await db.select().from(schema.cards).where(and(eq(schema.cards.id, id), eq(schema.cards.userId, user.id)));
    if (owned.length === 0) return c.json({ message: "Card not found" }, 404);
    await db.update(schema.cards).set(body).where(eq(schema.cards.id, id));
    const [updated] = await db.select().from(schema.cards).where(eq(schema.cards.id, id));
    return c.json({ card: updated }, 200);
  })

  // Notifications
  .get("/notifications", requireAuth, async (c) => {
    const user = c.get("user")!;
    await seedUserData(user.id, user.name || "Member");
    const rows = await db
      .select()
      .from(schema.notifications)
      .where(eq(schema.notifications.userId, user.id))
      .orderBy(desc(schema.notifications.createdAt));
    return c.json({ notifications: rows }, 200);
  })
  .post("/notifications/read-all", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.update(schema.notifications).set({ read: true }).where(eq(schema.notifications.userId, user.id));
    return c.json({ ok: true }, 200);
  });

export type AppType = typeof app;
export default app;
