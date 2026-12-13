const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatMoney(amount: number): string {
  return `${money.format(amount)} RWF`;
}

// Dates are always stored as ISO strings, so this only accepts strings.
export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date "${isoDate}"`);
  }
  return date.toISOString().slice(0, 10);
}