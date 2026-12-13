# FINDINGS.md

## Step 1: what `checkJs` found before any code changed

Running `npm run typecheck` with `allowJs` + `checkJs` + `strict` on the untouched JavaScript gave **28 errors**:

- **TS7006 (implicit `any`)**: no function parameter in `format`, `ledger`, `storage` or `summary` has a known type. That means nothing stops `amount` from being a string.
- **TS7053 (indexing `{}`)**: `summary.js` builds totals with `const totals = {}` and then writes `totals[t.type]`. TypeScript can't tell what keys the object has.
- **TS18046 (`err` is `unknown`)**: `storage.js` reads `err.code` without checking that `err` is really an `Error`.
- `fees.js` and `cli.js` had no errors at this stage. That is because `process.argv` is typed as `string[]` and the values flow into untyped functions. The real string bug was hidden until the functions got types in Step 3.