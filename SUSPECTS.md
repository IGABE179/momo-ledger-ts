# SUSPECTS.md

Things that looked risky in the JavaScript version **before** migrating.
I ran `node src/cli.js list` and `node src/cli.js summary` first: both "work".

| # | Suspect | File | Why it looks risky |
|---|---------|------|--------------------|
| 1 | `amount` comes from `process.argv` | cli.js | Command-line arguments are always strings, so `"5000"` is stored and added to the balance as text. |
| 2 | `ledger.balance += tx.amount` | ledger.js | If `amount` is a string, `+=` joins text instead of adding numbers. |
| 3 | `t.type == type` | ledger.js | Loose equality (`==`) converts types silently. |
| 4 | `...tx` is spread **after** `id`, `date` and `fee` | ledger.js | Anything in `tx` (even `date: undefined`, or a fake `fee`) overwrites the computed values. |
| 5 | `t.contact` used everywhere | summary.js, cli.js | Airtime has a `phone` and withdraw has an `agentCode`, not a `contact`, so `t.contact` is `undefined`. |
| 6 | `topContacts` groups by `t.contact` | summary.js | Airtime and withdrawals are grouped under the key `"undefined"`. "Aline" and "aline" are counted as two people. |
| 7 | `d.getMonth()` | summary.js | `getMonth()` counts from 0, so December shows as `2026-11`. It also uses local time, not UTC. |
| 8 | `formatDate(date)` | format.js | It accepts either a `Date` or a string, so there is no single date format. |
| 9 | `JSON.parse(...)` | storage.js | The result is trusted blindly. A broken file gives a ledger without `transactions`. |
| 10 | `err.code` | storage.js | `err` might not be an `Error` object. |
| 11 | `calculateFee(amount, type)` | fees.js | There is no check for 0, negative or non-number amounts. |
| 12 | The `add` command always passes `contact: who` | cli.js | A withdrawal is saved with a `contact` instead of an `agentCode`, and airtime with a `contact` instead of a `phone`. |
| 13 | `main()` is called with no `.catch` | cli.js | Errors become unhandled promise rejections. |