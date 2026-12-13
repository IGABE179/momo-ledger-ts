import { describe, expect, it } from "vitest";
import { calculateFee } from "../src/fees.ts";

describe("calculateFee", () => {
  it("charges the first band for exactly 1,000 RWF", () => {
    expect(calculateFee(1_000, "send")).toBe(20);
  });

  it("moves to the next band just above 1,000 RWF", () => {
    expect(calculateFee(1_001, "send")).toBe(100);
  });

  it("charges nothing to receive money", () => {
    expect(calculateFee(50_000, "receive")).toBe(0);
  });

  it("rejects 0 and negative amounts", () => {
    expect(() => calculateFee(0, "send")).toThrow(RangeError);
    expect(() => calculateFee(-500, "withdraw")).toThrow(RangeError);
  });
});