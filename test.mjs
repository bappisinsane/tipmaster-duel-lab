import assert from "node:assert/strict";
import { settleDuel } from "./scoring.js";

let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok - ${name}`);
    console.error(error);
  }
}

function duel(actual, a, b, stage = "group") {
  return { stage, actual, predictions: [a, b] };
}

test("exact score beats a non-exact score", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 2, away: 1, possession: 50 },
    { home: 3, away: 2, possession: 55 },
    "knockout"
  ));
  assert.equal(result.winner, "a");
  assert.deepEqual(result.points, { a: 3, b: 0 });
});

test("both exact scores draw in the group stage", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 2, away: 1, possession: 50 },
    { home: 2, away: 1, possession: 65 },
    "group"
  ));
  assert.equal(result.winner, "draw");
  assert.deepEqual(result.points, { a: 1, b: 1 });
});

test("both exact scores: knockout possession tiebreak", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 2, away: 1, possession: 55 },
    { home: 2, away: 1, possession: 70 },
    "knockout"
  ));
  assert.equal(result.winner, "a");
  assert.equal(result.tiebreak, "possession");
});

test("both exact scores: equal possession is a perfect tie", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 2, away: 1, possession: 55 },
    { home: 2, away: 1, possession: 55 },
    "knockout"
  ));
  assert.equal(result.winner, "tie");
  assert.deepEqual(result.points, { a: 0, b: 0 });
});

test("correct result and goal difference beats correct result only", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 3, away: 2, possession: 55 },
    { home: 2, away: 0, possession: 50 },
    "group"
  ));
  assert.equal(result.winner, "a");
  assert.match(result.reason, /correct result and goal difference/);
});

test("correct result beats neither", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 2, away: 0, possession: 50 },
    { home: 0, away: 0, possession: 50 },
    "group"
  ));
  assert.equal(result.winner, "a");
});

test("lower total absolute error wins when neither has result or goal difference", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 0, away: 0, possession: 50 },
    { home: 0, away: 3, possession: 50 },
    "group"
  ));
  assert.equal(result.winner, "a");
  assert.match(result.reason, /total absolute error/);
});

test("lower goal-difference error wins when total error is tied", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 4, away: 0, possession: 50 },
    { home: 4, away: 2, possession: 50 },
    "group"
  ));
  assert.equal(result.winner, "b");
  assert.match(result.reason, /goal-difference error/);
});

test("full tie in the group stage is a draw", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 3, away: 2, possession: 55 },
    { home: 1, away: 0, possession: 65 },
    "group"
  ));
  assert.equal(result.winner, "draw");
  assert.deepEqual(result.points, { a: 1, b: 1 });
});

test("full knockout tie uses possession", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 3, away: 2, possession: 55 },
    { home: 1, away: 0, possession: 70 },
    "knockout"
  ));
  assert.equal(result.winner, "a");
  assert.equal(result.tiebreak, "possession");
});

test("full knockout tie with equal possession is a perfect tie", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 3, away: 2, possession: 55 },
    { home: 1, away: 0, possession: 55 },
    "knockout"
  ));
  assert.equal(result.winner, "tie");
});

test("missing possession in a knockout tie is unresolved", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 3, away: 2, possession: null },
    { home: 1, away: 0, possession: 60 },
    "knockout"
  ));
  assert.equal(result.winner, "tie");
  assert.match(result.reason, /possession is missing/);
});

test("a single exact score wins in the group stage", () => {
  const result = settleDuel(duel(
    { home: 2, away: 1, possession: 60 },
    { home: 2, away: 1, possession: 50 },
    { home: 3, away: 2, possession: 55 },
    "group"
  ));
  assert.equal(result.winner, "a");
});

if (failed > 0) {
  console.error(`\n${failed} test(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("\nAll tests passed.");
}
