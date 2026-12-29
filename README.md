# Duel Lab

A small static feature stub for the tipmaster.de World Cup product. It simulates Tipmaster's head-to-head scoreline prediction duel: two predictions are compared with the actual result, and the app explains why one prediction won.

This is an unofficial simulator. It approximates Tipmaster's stated rules, not an official implementation.

## Run

Open `index.html` in a browser, or serve the folder locally:

```sh
npx serve .
```

## Test

```sh
node test.mjs
```

The tests cover exact scores, both-exact group draws, knockout possession tiebreaks, result/goal-difference tiers, total error, goal-difference error, full ties, missing possession, and single exact scores.

## Scoring rubric

For each prediction:

- Exact score: tier 4.
- Correct result and correct goal difference: tier 3.
- Correct result only: tier 2.
- Correct goal difference only: tier 1 (defensive; with integer scorelines it usually implies the correct result).
- Neither: tier 0.

Higher tier wins. If tied, lower total absolute error wins. If still tied, lower goal-difference error wins. If still tied:

- Group stage: draw, one point each.
- Knockout: compare home possession closeness; lower possession error wins.
- If possession is equal or missing: perfect tie/unresolved.

Points shown: win 3, draw 1, loss 0. A perfect knockout tie has no winner and 0–0 points.

## Deploy

Static files, no build step. Push to a public GitHub repo and enable GitHub Pages from the main branch, root folder. The app is dependency-free and works on mobile.

## Files

- `index.html` — structure and content.
- `styles.css` — mobile-first styling.
- `scoring.js` — pure scoring logic.
- `app.js` — form validation, result rendering, example loader.
- `test.mjs` — Node test suite.
