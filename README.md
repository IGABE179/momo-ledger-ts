# momo-ledger-ts

Week 11, Workshop 1: Convert a JavaScript Module to TypeScript. Advanced Frontend Web Development, SheCanCode.

**Built by:** Olga Igabe

## What I built

`momo-ledger` is a small Node library and command-line tool that records mobile-money transactions (send, receive, withdraw, airtime), works out fees and prints summaries.

It started as working JavaScript. I migrated it to **strict TypeScript** step by step, with one commit per converted file, and kept the CLI runnable after every commit:

1. Added TypeScript with `allowJs` + `checkJs` (the compiler checks the JS using only inference).
2. Modelled the data in `src/types.ts` with a **discriminated union** (`Transaction`).
3. Converted leaf files first: `format` → `fees` → `storage` → `ledger` → `summary` → `cli`.
4. Replaced `JSON.parse`'s `any` with `unknown` and the type guards `isLedger` / `isTransaction`.
5. Parsed CLI arguments honestly (`parseAmount`, `parseType`) and used `assertNever` in every `switch` over the type.
6. Turned off `allowJs`. Result: 0 type errors, 0 `any`, 0 `!`, 0 `as` casts.
7. Added 8 Vitest tests.

- [SUSPECTS.md](SUSPECTS.md): risks I noticed before migrating
- [FINDINGS.md](FINDINGS.md): the 12 bugs and risks the compiler revealed, and how I fixed them

## Project structure

```
src/
  types.ts     data model (Transaction union, NewTransaction, Ledger)
  format.ts    money and date formatting
  fees.ts      fee calculation by amount band
  storage.ts   load/save the JSON file, with type guards
  ledger.ts    add/list/filter transactions, balance
  summary.ts   totals by type and month, top contacts, total fees
  cli.ts       command-line entry: add, list, summary
tests/         Vitest tests
data/transactions.json
```

## How to run it

You need **Node.js 22.18 or newer**, because it runs `.ts` files directly.

```bash
npm install
npm run typecheck      # strict type check: should print no errors
npm test               # run the Vitest tests

node src/cli.ts list
node src/cli.ts summary
node src/cli.ts add send 5000 Eric "Lunch"
node src/cli.ts add receive 20000 Aline
node src/cli.ts add withdraw 10000 AG-4417
node src/cli.ts add airtime 500 0788123456
```

Invalid input is rejected with a clear message:

```bash
node src/cli.ts add send abc Eric    # Invalid amount "abc". Use a whole number of RWF, e.g. 5000.
node src/cli.ts add withdrw 10 x     # Type must be one of: send, receive, withdraw, airtime
```

*The fee bands are simplified example values for the exercise, not real operator tariffs.*