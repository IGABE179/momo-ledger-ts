import { loadLedger, saveLedger } from "./storage.ts";
import { addTransaction, listTransactions } from "./ledger.ts";
import { totalsByType, totalsByMonth, topContacts, totalFees } from "./summary.js";
import { formatMoney, formatDate } from "./format.js";

const FILE = new URL("../data/transactions.json", import.meta.url);

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const ledger = await loadLedger(FILE);

  if (command === "add") {
    const [type, amount, who, note] = args;
    const tx = addTransaction(ledger, { type, amount, contact: who, note });
    await saveLedger(FILE, ledger);
    console.log("Added", tx.type, formatMoney(tx.amount), "fee", formatMoney(tx.fee));
  } else if (command === "list") {
    for (const t of listTransactions(ledger)) {
      console.log(formatDate(t.date), t.type.padEnd(8), formatMoney(t.amount).padStart(14), t.contact || "");
    }
    console.log("Balance:", formatMoney(ledger.balance));
  } else if (command === "summary") {
    console.log("By type:", totalsByType(ledger.transactions));
    console.log("By month:", totalsByMonth(ledger.transactions));
    console.log("Top contacts:", topContacts(ledger.transactions));
    console.log("Total fees:", formatMoney(totalFees(ledger.transactions)));
  } else {
    console.log("Usage: node src/cli.js <add|list|summary>");
    console.log("  add <send|receive|withdraw|airtime> <amount> <contact|agentCode|phone> [note]");
  }
}

main();