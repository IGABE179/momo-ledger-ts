import { readFile, writeFile } from "node:fs/promises";

export async function loadLedger(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") {
      return { owner: "me", balance: 0, transactions: [] };
    }
    throw err;
  }
}

export async function saveLedger(file, ledger) {
  await writeFile(file, JSON.stringify(ledger, null, 2));
}