export function formatMoney(amount) {
  return amount.toLocaleString("en-US") + " RWF";
}

export function formatDate(date) {
  if (date instanceof Date) {
    return date.toISOString().slice(0, 10);
  }
  return date.slice(0, 10);
}