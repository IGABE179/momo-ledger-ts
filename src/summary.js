export function totalsByType(transactions) {
  const totals = {};
  for (const t of transactions) {
    totals[t.type] = (totals[t.type] || 0) + t.amount;
  }
  return totals;
}

export function totalsByMonth(transactions) {
  const totals = {};
  for (const t of transactions) {
    const d = new Date(t.date);
    const key = d.getFullYear() + "-" + d.getMonth();
    totals[key] = (totals[key] || 0) + t.amount;
  }
  return totals;
}

export function topContacts(transactions, limit) {
  const counts = {};
  for (const t of transactions) {
    counts[t.contact] = (counts[t.contact] || 0) + t.amount;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit || 3);
}

export function totalFees(transactions) {
  return transactions.reduce((sum, t) => sum + t.fee, 0);
}