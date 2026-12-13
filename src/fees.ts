import type { TransactionType } from "./types.ts";

type Band = { max: number; fee: number };

// Simplified example values for the exercise, not real operator tariffs.
const BANDS: readonly Band[] = [
  { max: 1_000, fee: 20 },
  { max: 10_000, fee: 100 },
  { max: 150_000, fee: 250 },
  { max: Infinity, fee: 1_500 },
];

export function calculateFee(amount: number, type: TransactionType): number {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new RangeError("Amount must be a positive whole number of RWF");
  }
  if (type === "receive") return 0;
  const band = BANDS.find((b) => amount <= b.max);
  return band?.fee ?? 0;
}