import { readFile, writeFile } from "node:fs/promises";
import type { Ledger, Transaction } from "./types.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTransaction(value: unknown): value is Transaction {
  if (!isRecord(value)) return false;
  const base =
    typeof value.id === "string" &&
    typeof value.amount === "number" &&
    typeof value.fee === "number" &&
    typeof value.date === "string" &&
    (value.note === undefined || typeof value.note === "string");
  if (!base) return false;

  switch (value.type) {
    case "send":
    case "receive":
      return typeof value.contact === "string";
    case "withdraw":
      return typeof value.agentCode === "string";
    case "airtime":
      return typeof value.phone === "string";
    default:
      return false;
  }
}

export function isLedger(value: unknown): value is Ledger {
  return (
    isRecord(value) &&
    typeof value.owner === "string" &&
    typeof value.balance === "number" &&
    Array.isArray(value.transactions) &&
    value.transactions.every(isTransaction)
  );
}

function isNotFound(err: unknown): boolean {
  return err instanceof Error && "code" in err && err.code === "ENOENT";
}

export async function loadLedger(file: string | URL): Promise<Ledger> {
  let text: string;
  try {
    text = await readFile(file, "utf8");
  } catch (err) {
    if (isNotFound(err)) {
      return { owner: "me", balance: 0, transactions: [] };
    }
    throw err;
  }
  const raw: unknown = JSON.parse(text);
  if (!isLedger(raw)) throw new Error("Ledger file is corrupted");
  return raw;
}

export async function saveLedger(file: string | URL, ledger: Ledger): Promise<void> {
  await writeFile(file, JSON.stringify(ledger, null, 2) + "\n");
}