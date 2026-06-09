import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

function rid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}
function pad(n: number, len: number) {
  return String(n).padStart(len, "0");
}
function randDigits(len: number) {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join("");
}

function money(min: number, max: number) {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

// Realistic everyday transactions for a typical person.
// Each category has a weight (how often it shows up) and a realistic spend range.
const MERCHANTS: Record<
  string,
  { merchants: { name: string; desc: string }[]; cat: string; min: number; max: number; weight: number }
> = {
  groceries: {
    merchants: [
      { name: "Whole Foods Market", desc: "Groceries" },
      { name: "Trader Joe's", desc: "Groceries" },
      { name: "Kroger", desc: "Weekly groceries" },
      { name: "Costco Wholesale", desc: "Bulk shopping" },
      { name: "Safeway", desc: "Groceries" },
      { name: "Aldi", desc: "Groceries" },
    ],
    cat: "Groceries",
    min: 22,
    max: 240,
    weight: 9,
  },
  dining: {
    merchants: [
      { name: "Chipotle", desc: "Lunch" },
      { name: "Olive Garden", desc: "Dinner" },
      { name: "Panera Bread", desc: "Lunch" },
      { name: "Chick-fil-A", desc: "Lunch" },
      { name: "Local Bistro", desc: "Dinner out" },
      { name: "DoorDash", desc: "Food delivery" },
      { name: "Domino's Pizza", desc: "Takeout" },
      { name: "Thai Garden", desc: "Dinner" },
    ],
    cat: "Dining",
    min: 9,
    max: 95,
    weight: 9,
  },
  coffee: {
    merchants: [
      { name: "Starbucks", desc: "Coffee" },
      { name: "Dunkin'", desc: "Coffee & bagel" },
      { name: "Local Coffee Co.", desc: "Latte" },
    ],
    cat: "Dining",
    min: 4,
    max: 16,
    weight: 8,
  },
  transport: {
    merchants: [
      { name: "Shell", desc: "Gas" },
      { name: "Chevron", desc: "Fuel" },
      { name: "Uber", desc: "Ride" },
      { name: "Lyft", desc: "Ride" },
      { name: "Metro Transit", desc: "Transit pass" },
    ],
    cat: "Transport",
    min: 8,
    max: 75,
    weight: 7,
  },
  shopping: {
    merchants: [
      { name: "Amazon", desc: "Online order" },
      { name: "Target", desc: "Household items" },
      { name: "Walmart", desc: "Shopping" },
      { name: "Best Buy", desc: "Electronics" },
      { name: "IKEA", desc: "Home goods" },
      { name: "H&M", desc: "Clothing" },
      { name: "Nike", desc: "Shoes & apparel" },
    ],
    cat: "Shopping",
    min: 15,
    max: 320,
    weight: 7,
  },
  utilities: {
    merchants: [
      { name: "Duke Energy", desc: "Electric bill" },
      { name: "City Water & Sewer", desc: "Water bill" },
      { name: "Spectrum", desc: "Internet" },
      { name: "AT&T", desc: "Phone bill" },
    ],
    cat: "Utilities",
    min: 45,
    max: 220,
    weight: 3,
  },
  health: {
    merchants: [
      { name: "CVS Pharmacy", desc: "Pharmacy" },
      { name: "Walgreens", desc: "Pharmacy" },
      { name: "Planet Fitness", desc: "Gym membership" },
      { name: "Dr. Patel Clinic", desc: "Copay" },
    ],
    cat: "Health",
    min: 12,
    max: 180,
    weight: 4,
  },
  entertainment: {
    merchants: [
      { name: "Netflix", desc: "Subscription" },
      { name: "Spotify", desc: "Premium" },
      { name: "AMC Theatres", desc: "Movie night" },
      { name: "Steam", desc: "Game purchase" },
      { name: "Apple", desc: "App Store" },
    ],
    cat: "Entertainment",
    min: 8,
    max: 90,
    weight: 4,
  },
};
// Recurring monthly subscriptions / small bills
const SUBSCRIPTIONS = [
  { name: "Spotify Premium", amount: 11.99 },
  { name: "Netflix", amount: 15.49 },
  { name: "Planet Fitness", amount: 24.99 },
  { name: "iCloud Storage", amount: 2.99 },
  { name: "Amazon Prime", amount: 14.99 },
];

export async function seedUserData(userId: string, holderName: string) {
  // idempotent: skip if already seeded
  const existing = await db.select().from(schema.accounts).where(eq(schema.accounts.userId, userId)).limit(1);
  if (existing.length > 0) return;

  const routing = "042100175";

  const checkingId = rid("acc");
  const savingsId = rid("acc");
  const creditId = rid("acc");

  // Fixed high-value balances. Total = 847,310.22 + 2,910,964.52 - 189,000.00 = 3,569,274.74
  const checkingBal = 847310.22;
  const savingsBal = 2910964.52;
  const creditUsed = 189000.0;

  await db.insert(schema.accounts).values([
    {
      id: checkingId,
      userId,
      type: "checking",
      name: "Premier Checking",
      accountNumber: randDigits(10),
      routingNumber: routing,
      balance: Math.round(checkingBal * 100) / 100,
      currency: "USD",
    },
    {
      id: savingsId,
      userId,
      type: "savings",
      name: "Wealth Reserve Savings",
      accountNumber: randDigits(10),
      routingNumber: routing,
      balance: Math.round(savingsBal * 100) / 100,
      currency: "USD",
    },
    {
      id: creditId,
      userId,
      type: "credit",
      name: "NKFCU Signature Reserve",
      accountNumber: randDigits(10),
      routingNumber: routing,
      balance: -(Math.round(creditUsed * 100) / 100),
      creditLimit: 250000,
      currency: "USD",
    },
  ]);

  const year = new Date().getFullYear();
  await db.insert(schema.cards).values([
    {
      id: rid("card"),
      userId,
      accountId: checkingId,
      brand: "Visa",
      type: "debit",
      last4: randDigits(4),
      expMonth: 7,
      expYear: year + 4,
      holderName: holderName.toUpperCase(),
      gradient: "navy",
    },
    {
      id: rid("card"),
      userId,
      accountId: creditId,
      brand: "Mastercard",
      type: "credit",
      last4: randDigits(4),
      expMonth: 11,
      expYear: year + 3,
      holderName: holderName.toUpperCase(),
      gradient: "platinum",
      spendingLimit: 250000,
    },
  ]);

  // ── Transaction history: day-to-day life of a young woman with wealthy parents ──
  // Window: starts Dec 6 and runs the next 3 months (Dec 6 → ~Mar 6).
  const txns: (typeof schema.transactions.$inferInsert)[] = [];
  const catKeys = Object.keys(MERCHANTS);

  // Anchor the window to Dec 6 of the most recent December (so it always lands in the past).
  const todayY = new Date();
  const startYear = todayY.getMonth() > 2 || (todayY.getMonth() === 2 && todayY.getDate() >= 6) ? todayY.getFullYear() - 1 : todayY.getFullYear() - 1;
  const START = new Date(startYear, 11, 6, 9, 0, 0); // Dec 6
  const END = new Date(startYear + 1, 2, 6, 23, 59, 0); // Mar 6 (next 3 months)
  const NOW = new Date();
  const lastDay = (END < NOW ? END : NOW).getTime();
  const spanDays = Math.round((lastDay - START.getTime()) / 86400000);

  function dateAtDay(dayOffset: number, hourBase = 9) {
    const ms = START.getTime() + dayOffset * 86400000 + (hourBase + Math.floor(Math.random() * 11)) * 3600000 + Math.floor(Math.random() * 60) * 60000;
    const d = new Date(Math.min(ms, lastDay));
    return d;
  }
  function dateInMonthIdx(monthOffset: number, day: number, hourBase = 9) {
    const d = new Date(startYear, 11 + monthOffset, day, hourBase, Math.floor(Math.random() * 60));
    return new Date(Math.min(d.getTime(), lastDay));
  }

  // Weighted picker over lifestyle categories
  const weightedKeys: string[] = [];
  for (const k of catKeys) {
    const w = MERCHANTS[k].weight;
    for (let i = 0; i < w; i++) weightedKeys.push(k);
  }

  // Monthly salary direct deposit into checking (around the 6th of each month)
  const monthsInWindow = 4; // Dec, Jan, Feb, Mar (start days only)
  for (let m = 0; m < monthsInWindow; m++) {
    const d = dateInMonthIdx(m, 6, 8);
    if (d.getTime() > lastDay) continue;
    txns.push({
      id: rid("txn"),
      userId,
      accountId: checkingId,
      type: "deposit",
      category: "Income",
      merchant: "Acme Corp Payroll",
      description: "Direct Deposit — Salary",
      amount: money(25000, 40000),
      status: "completed",
      date: d,
    });
  }
  // Occasional extra income deposits
  for (const [mo, day, label, merch, lo, hi] of [
    [0, 24, "Year-end bonus", "Acme Corp Payroll", 15000, 25000],
    [0, 31, "Tax refund", "IRS Treasury", 8000, 15000],
    [2, 1, "Reimbursement", "Venmo Transfer", 10000, 20000],
  ] as [number, number, string, string, number, number][]) {
    const d = dateInMonthIdx(mo, day, 10);
    if (d.getTime() > lastDay) continue;
    txns.push({
      id: rid("txn"),
      userId,
      accountId: checkingId,
      type: "deposit",
      category: "Income",
      merchant: merch,
      description: label,
      amount: money(lo, hi),
      status: "completed",
      date: d,
    });
  }

  // Recurring monthly subscriptions
  for (let m = 0; m < monthsInWindow; m++) {
    SUBSCRIPTIONS.forEach((s, i) => {
      const d = dateInMonthIdx(m, 7 + i, 6);
      if (d.getTime() > lastDay) return;
      txns.push({
        id: rid("txn"),
        userId,
        accountId: checkingId,
        type: "utility",
        category: "Subscriptions",
        merchant: s.name,
        description: "Auto-renewal",
        amount: -s.amount,
        status: "completed",
        date: d,
      });
    });
  }

  // Day-to-day lifestyle spending — roughly 1–3 purchases most days across the window.
  for (let day = 0; day <= spanDays; day++) {
    const perDay = Math.random() < 0.18 ? 0 : 1 + Math.floor(Math.random() * 3); // some quiet days, mostly active
    for (let i = 0; i < perDay; i++) {
      const key = weightedKeys[Math.floor(Math.random() * weightedKeys.length)];
      const grp = MERCHANTS[key];
      const m = grp.merchants[Math.floor(Math.random() * grp.merchants.length)];
      const useCredit = Math.random() > 0.4; // mostly on the platinum card
      const amt = money(grp.min, grp.max);
      const d = dateAtDay(day, key === "coffee" ? 7 : 10);
      txns.push({
        id: rid("txn"),
        userId,
        accountId: useCredit ? creditId : checkingId,
        type: "card_payment",
        category: grp.cat,
        merchant: m.name,
        description: m.desc,
        amount: -amt,
        status: day >= spanDays - 2 && Math.random() > 0.6 ? "pending" : "completed",
        date: d,
      });
    }
  }

  // A few monthly savings top-ups
  for (let m = 0; m < 3; m++) {
    const amt = money(5000, 15000);
    const d = dateInMonthIdx(m, 12, 11);
    if (d.getTime() > lastDay) continue;
    txns.push({
      id: rid("txn"),
      userId,
      accountId: checkingId,
      type: "transfer",
      category: "Transfer",
      merchant: "Transfer to Wealth Reserve Savings",
      description: "Monthly savings transfer",
      amount: -amt,
      status: "completed",
      date: d,
    });
    txns.push({
      id: rid("txn"),
      userId,
      accountId: savingsId,
      type: "transfer",
      category: "Transfer",
      merchant: "Transfer from Premier Checking",
      description: "Monthly savings transfer",
      amount: amt,
      status: "completed",
      date: d,
    });
  }

  // Monthly credit-card payoff (paying off the platinum from checking)
  for (let m = 0; m < 3; m++) {
    const d = dateInMonthIdx(m, 26, 9);
    if (d.getTime() > lastDay) continue;
    txns.push({
      id: rid("txn"),
      userId,
      accountId: checkingId,
      type: "payment",
      category: "Card Payment",
      merchant: "NKFCU Signature Reserve Payment",
      description: "Statement payment",
      amount: -money(6000, 18000),
      status: "completed",
      date: d,
    });
  }

  for (const chunk of chunkArray(txns, 50)) {
    await db.insert(schema.transactions).values(chunk);
  }

  await db.insert(schema.notifications).values([
    {
      id: rid("ntf"),
      userId,
      title: "Welcome to NKFCU Digital Banking",
      body: "Your accounts are ready. Explore your dashboard and manage your money securely.",
      kind: "success",
    },
    {
      id: rid("ntf"),
      userId,
      title: "Direct deposit received",
      body: "Your salary direct deposit of $32,500.00 from Acme Corp Payroll was credited to Premier Checking.",
      kind: "info",
    },
    {
      id: rid("ntf"),
      userId,
      title: "New device sign-in",
      body: "A new sign-in to your account was detected. If this wasn't you, secure your account.",
      kind: "security",
    },
    {
      id: rid("ntf"),
      userId,
      title: "Statement available",
      body: "Your monthly statement for Premier Checking is ready to view.",
      kind: "info",
    },
  ]);
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export { rid };
