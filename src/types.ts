export type TransactionType = "send" | "receive" | "withdraw" | "airtime";

type BaseTransaction = {
  id: string;
  amount: number; // whole RWF
  fee: number;
  date: string; // ISO string: one format everywhere
  note?: string;
};

export type Transaction =
  | (BaseTransaction & { type: "send"; contact: string })
  | (BaseTransaction & { type: "receive"; contact: string })
  | (BaseTransaction & { type: "withdraw"; agentCode: string })
  | (BaseTransaction & { type: "airtime"; phone: string });

// Omit that works on each member of a union separately
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type NewTransaction = DistributiveOmit<Transaction, "id" | "fee" | "date"> & { date?: string };

export type Ledger = {
  owner: string;
  balance: number;
  transactions: Transaction[];
};