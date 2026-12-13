import type { Transaction, TransactionType } from "./types.ts";

export type TotalsByType = Record<TransactionType, number>;

export function totalsByType(transactions: readonly Transaction[]): TotalsByType {
  const totals: TotalsByType = { send: 0, receive: 0, withdraw: 0, airtime: 0 };
  for (const t of transactions) {
    totals[t.type] += t.amount;
  }
  return totals;
}

// Keys look like "2026-12". getUTCMonth() counts from 0, so add 1.
export function totalsByMonth(transactions: readonly Transaction[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const t of transactions) {
    const d = new Date(t.date);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    totals[key] = (totals[key] ?? 0) + t.amount;
  }
  return totals;
}

export type ContactTotal = { contact: string; total: number };

// Only send and receive have a contact; names are grouped case-insensitively.
export function topContacts(transactions: readonly Transaction[], limit = 3): ContactTotal[] {
  const totals = new Map<string, ContactTotal>();
  for (const t of transactions) {
    if (t.type !== "send" && t.type !== "receive") continue;
    const key = t.contact.trim().toLowerCase();
    const entry = totals.get(key) ?? { contact: t.contact.trim(), total: 0 };
    entry.total += t.amount;
    totals.set(key, entry);
  }
  return [...totals.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export function totalFees(transactions: readonly Transaction[]): number {
  return transactions.reduce((sum, t) => sum + t.fee, 0);
}