# FINDINGS.md

## Step 1: what `checkJs` found before any code changed

Running `npm run typecheck` with `allowJs` + `checkJs` + `strict` on the untouched JavaScript gave **28 errors**:

- **TS7006 (implicit `any`)**: no function parameter in `format`, `ledger`, `storage` or `summary` has a known type. That means nothing stops `amount` from being a string.
- **TS7053 (indexing `{}`)**: `summary.js` builds totals with `const totals = {}` and then writes `totals[t.type]`. TypeScript can't tell what keys the object has.
- **TS18046 (`err` is `unknown`)**: `storage.js` reads `err.code` without checking that `err` is really an `Error`.
- `fees.js` and `cli.js` had no errors at this stage. That is because `process.argv` is typed as `string[]` and the values flow into untyped functions. The real string bug was hidden until the functions got types in Step 3.


## Bugs and risks the compiler revealed

| # | Bug / risk the compiler revealed | File | How TypeScript found it | Fix |
|---|----------------------------------|------|-------------------------|-----|
| 1 | `amount` from the CLI was a string, so `balance += "5000"` joined text: the balance became `"1513805000-3100"` | cli | `Type 'string' is not assignable to type 'number'` once `addTransaction` took a `NewTransaction` | `parseAmount()` turns the argument into a positive whole number or throws a clear error |
| 2 | The transaction type from the CLI was never checked: `add withdrw 10 x` was saved | cli | `Type 'string' is not assignable to type '"send" \| "receive" \| "withdraw" \| "airtime"'` | `parseType()` with an `isTransactionType` type guard |
| 3 | Withdrawals and airtime were saved with a `contact` instead of an `agentCode` / `phone` | cli | `Property 'contact' does not exist on type 'Transaction'` (the discriminated union) | `buildTransaction()` builds the correct shape for each type in a `switch` with `assertNever` |
| 4 | `topContacts` grouped airtime and withdrawals under the key `"undefined"`, and counted "Aline" and "aline" as two people | summary | `t.contact` does not exist on the `withdraw` / `airtime` members, so the type had to be narrowed first | Only `send` / `receive` are counted, grouped by lower-case name |
| 5 | Month totals were off by one (December showed as `2026-11`) and used local time | summary | Typing the key as an ISO `YYYY-MM` string made me check `getMonth()`, which counts from 0 | `getUTCMonth() + 1`, padded to two digits |
| 6 | `totals = {}` was indexed by any string, so a missing type gave `undefined` instead of `0` | summary | TS7053: `Element implicitly has an 'any' type ... can't be used to index type '{}'` | `Record<TransactionType, number>` starts every type at 0 |
| 7 | `...tx` was spread after `id`, `date` and `fee`, so the input could overwrite them (even `date: undefined`) | ledger | Typing `newTx` as `Transaction` made me compare the spread with the computed fields | Spread `tx` first and put the computed fields last |
| 8 | `JSON.parse` was trusted: a broken file crashed later with `Cannot read properties of undefined` | storage | `JSON.parse` returns `any`, so I typed the result as `unknown` and the compiler required a check | `isLedger()` and `isTransaction()` type guards; a corrupted file gives a clear error |
| 9 | `err.code` was read on something that may not be an `Error` | storage | TS18046: `'err' is of type 'unknown'` | `isNotFound()` checks `err instanceof Error && "code" in err` |
| 10 | `formatDate` accepted a `Date` or a string, so there were two date formats | format | The `date: string` field in `types.ts` allows only one format | It accepts ISO strings only and throws on invalid dates |
| 11 | `calculateFee` accepted 0, negative and decimal amounts | fees | `amount: number` made me ask which numbers are valid | It throws a `RangeError` unless the amount is a positive whole number |
| 12 | `filterByType` used `==` and returned the general `Transaction[]` | ledger | Typed as a generic, the result could be narrowed | `===` and a type predicate return `Extract<Transaction, { type: T }>[]` |

**Our best one (shared with the class):** bug #1. `node src/cli.js add receive 5000 Eric` printed no error, but the balance became the text `"1513805000-3100"`. It was saved to the file and would have broken every summary after it.

## Why a discriminated union and not optional fields?

With `contact?: string; agentCode?: string; phone?: string` on one type, "a withdrawal with a contact" and "airtime with no phone" are both valid. TypeScript can't help. With the union, the `type` field decides which fields exist. A withdrawal *must* have an `agentCode` and *can't* have a `contact`. Inside `switch (t.type)` TypeScript narrows `t`, so `t.agentCode` is safe. `assertNever` makes the build fail if a new type is added and the CLI isn't updated.

## Notes about the workshop instructions

- The `storage` example imports from `"node.fs/promises"`. That's a typo for `"node:fs/promises"`.
- The notes say to keep `.js` in import paths and run `node src/cli.ts`. Node's built-in TypeScript support doesn't rewrite `./fees.js` to `./fees.ts`, so that combination fails at runtime. I import with the real `.ts` extension and set `allowImportingTsExtensions` (allowed because `noEmit` is on). `verbatimModuleSyntax` makes type-only imports use `import type`, and `erasableSyntaxOnly` blocks syntax Node can't strip (such as `enum`).