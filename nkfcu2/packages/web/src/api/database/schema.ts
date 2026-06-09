import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

// Bank accounts: checking / savings / credit
export const accounts = sqliteTable("bank_accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // checking | savings | credit
  name: text("name").notNull(),
  accountNumber: text("account_number").notNull(),
  routingNumber: text("routing_number").notNull(),
  balance: real("balance").notNull().default(0),
  creditLimit: real("credit_limit"), // for credit accounts
  currency: text("currency").notNull().default("USD"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Cards linked to accounts
export const cards = sqliteTable("cards", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id")
    .notNull()
    .references(() => accounts.id, { onDelete: "cascade" }),
  brand: text("brand").notNull(), // Visa | Mastercard
  type: text("type").notNull(), // debit | credit
  last4: text("last4").notNull(),
  expMonth: integer("exp_month").notNull(),
  expYear: integer("exp_year").notNull(),
  holderName: text("holder_name").notNull(),
  frozen: integer("frozen", { mode: "boolean" }).notNull().default(false),
  contactless: integer("contactless", { mode: "boolean" }).notNull().default(true),
  onlinePayments: integer("online_payments", { mode: "boolean" }).notNull().default(true),
  spendingLimit: real("spending_limit"),
  gradient: text("gradient").notNull().default("navy"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Transactions
export const transactions = sqliteTable("transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id")
    .notNull()
    .references(() => accounts.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // deposit|withdrawal|transfer|card_payment|utility|salary
  category: text("category").notNull(),
  merchant: text("merchant").notNull(),
  description: text("description"),
  amount: real("amount").notNull(), // positive = credit, negative = debit
  status: text("status").notNull().default("completed"), // completed|pending|failed
  date: integer("date", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Notifications
export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  kind: text("kind").notNull().default("info"), // info|success|alert|security
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
