import { describe, expect, it } from "vitest";
import { addTransaction, getByContact } from "../src/ledger.ts";
import type { Ledger } from "../src/types.ts";

function emptyLedger(): Ledger {
  return { owner: "test", balance: 10_000, transactions: [] };
}

describe("addTransaction", () => {
  it("subtracts amount plus fee for a send", () => {
    const ledger = emptyLedger();
    const tx = addTransaction(ledger, { type: "send", amount: 5_000, contact: "Eric" });
    expect(tx.fee).toBe(100);
    expect(ledger.balance).toBe(4_900);
  });

  it("adds the amount for a receive and keeps balance a number", () => {
    const ledger = emptyLedger();
    addTransaction(ledger, { type: "receive", amount: 5_000, contact: "Aline" });
    expect(ledger.balance).toBe(15_000);
    expect(typeof ledger.balance).toBe("number");
  });

  it("fills in the date when none is given and gives unique ids", () => {
    const ledger = emptyLedger();
    const a = addTransaction(ledger, { type: "airtime", amount: 500, phone: "0788000000" });
    const b = addTransaction(ledger, { type: "airtime", amount: 500, phone: "0788000000" });
    expect(Number.isNaN(new Date(a.date).getTime())).toBe(false);
    expect(a.id).not.toBe(b.id);
  });

  it("finds contacts case-insensitively and skips airtime", () => {
    const ledger = emptyLedger();
    addTransaction(ledger, { type: "send", amount: 1_000, contact: "Aline" });
    addTransaction(ledger, { type: "airtime", amount: 1_000, phone: "0788000000" });
    expect(getByContact(ledger, "aline")).toHaveLength(1);
  });
});