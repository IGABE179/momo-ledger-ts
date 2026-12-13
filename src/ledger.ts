import { calculateFee } from "./fees.ts";
import type { Ledger, NewTransaction, Transaction, TransactionType } from "./types.ts";

let lastId = 0;

// Date.now() can repeat when two transactions are added in the same millisecond.
function nextId(): string {
  lastId = Math.max(Date.now(), lastId + 1);
  return String(lastId);
}

export function addTransaction(ledger: Ledger, tx: NewTransaction): Transaction {
  const fee = calculateFee(tx.amount, tx.type);
  // Computed fields go last so nothing in `tx` can overwrite them.
  const newTx: Transaction = {
    ...tx,
    id: nextId(),
    date: tx.date ?? new Date().toISOString(),
    fee,
  };
  ledger.transactions.push(newTx);
  ledger.balance += newTx.type === "receive" ? newTx.amount : -(newTx.amount + fee);
  return newTx;
}

export function listTransactions(ledger: Ledger): readonly Transaction[] {
  return ledger.transactions;
}

export function filterByType<T extends TransactionType>(
  ledger: Ledger,
  type: T,
): Extract<Transaction, { type: T }>[] {
  return ledger.transactions.filter(
    (t): t is Extract<Transaction, { type: T }> => t.type === type,
  );
}

export function getByContact(ledger: Ledger, contact: string): Transaction[] {
  const wanted = contact.trim().toLowerCase();
  return ledger.transactions.filter(
    (t) => (t.type === "send" || t.type === "receive") && t.contact.toLowerCase() === wanted,
  );
}

export function getBalance(ledger: Ledger): number {
  return ledger.balance;
}