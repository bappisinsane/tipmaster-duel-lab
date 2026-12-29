export function outcome(home, away) {
  if (home > away) return "home";
  if (home < away) return "away";
  return "draw";
}

export function evaluatePrediction(pred, actual) {
  const exact = pred.home === actual.home && pred.away === actual.away;
  const resultCorrect = outcome(pred.home, pred.away) === outcome(actual.home, actual.away);
  const gdCorrect = pred.home - pred.away === actual.home - actual.away;
  const totalError = Math.abs(pred.home - actual.home) + Math.abs(pred.away - actual.away);
  const gdError = Math.abs((pred.home - pred.away) - (actual.home - actual.away));

  let tier = 0;
  if (exact) tier = 4;
  else if (resultCorrect && gdCorrect) tier = 3;
  else if (resultCorrect) tier = 2;
  else if (gdCorrect) tier = 1;

  return { exact, resultCorrect, gdCorrect, totalError, gdError, tier };
}

function possessionDifference(pred, actual) {
  if (pred.possession == null || actual.possession == null) return null;
  return Math.abs(pred.possession - actual.possession);
}

function sideName(side) {
  return side === "a" ? "You" : "Opponent";
}

export function settleDuel(match) {
  const { stage, actual, predictions } = match;
  const a = predictions[0];
  const b = predictions[1];
  const ea = evaluatePrediction(a, actual);
  const eb = evaluatePrediction(b, actual);

  const base = {
    stage,
    actual: { ...actual },
    a: { ...a, ...ea, name: "You" },
    b: { ...b, ...eb, name: "Opponent" },
    points: { a: 0, b: 0 },
    winner: "tie",
    reason: "",
    tiebreak: null
  };

  const finish = (winner, reason, tiebreak = null) => {
    const result = { ...base, winner, reason, tiebreak };
    if (winner === "a") result.points = { a: 3, b: 0 };
    else if (winner === "b") result.points = { a: 0, b: 3 };
    else if (winner === "draw") result.points = { a: 1, b: 1 };
    else result.points = { a: 0, b: 0 };
    return result;
  };

  if (ea.exact && eb.exact) {
    if (stage === "group") {
      return finish("draw", "Both predictions are exact scores. In the group stage, that is a draw — a point each.", "score");
    }

    const pa = possessionDifference(a, actual);
    const pb = possessionDifference(b, actual);

    if (pa == null || pb == null) {
      return finish("tie", "Both predictions are exact scores, but possession is missing for the knockout tiebreak.", "possession");
    }
    if (pa < pb) {
      return finish("a", `Both predictions are exact scores. You were closer on home possession (${a.possession}% vs ${b.possession}%, actual ${actual.possession}%).`, "possession");
    }
    if (pb < pa) {
      return finish("b", `Both predictions are exact scores. Opponent was closer on home possession (${b.possession}% vs ${a.possession}%, actual ${actual.possession}%).`, "possession");
    }
    return finish("tie", `Both predictions are exact scores and the possession calls are identical (${a.possession}%). Perfect tie.`, "possession");
  }

  if (ea.exact) return finish("a", "You predicted the exact score.", "score");
  if (eb.exact) return finish("b", "Opponent predicted the exact score.", "score");

  const sameTier = ea.tier === eb.tier;
  let winner = null;

  if (ea.tier > eb.tier) winner = "a";
  else if (eb.tier > ea.tier) winner = "b";
  else if (ea.totalError < eb.totalError) winner = "a";
  else if (eb.totalError < ea.totalError) winner = "b";
  else if (ea.gdError < eb.gdError) winner = "a";
  else if (eb.gdError < ea.gdError) winner = "b";

  if (winner) {
    const winEval = winner === "a" ? ea : eb;
    const loseEval = winner === "a" ? eb : ea;
    const winName = sideName(winner);
    let reason;

    if (!sameTier) {
      if (winEval.tier === 3) reason = `${winName} had the correct result and goal difference.`;
      else if (winEval.tier === 2) reason = `${winName} had the correct result.`;
      else if (winEval.tier === 1) reason = `${winName} had the correct goal difference.`;
      else reason = `${winName} was closer on total absolute error (${winEval.totalError} vs ${loseEval.totalError} goals).`;
    } else if (ea.totalError !== eb.totalError) {
      reason = `${winName} was closer on total absolute error (${winEval.totalError} vs ${loseEval.totalError} goals).`;
    } else {
      reason = `${winName} was closer on goal-difference error (${winEval.gdError} vs ${loseEval.gdError} goals).`;
    }

    return finish(winner, reason, "score");
  }

  if (stage === "group") {
    return finish("draw", "Both predictions are equally close under the scoreline/error rubric. In the group stage, that is a draw — a point each.", "score");
  }

  const pa = possessionDifference(a, actual);
  const pb = possessionDifference(b, actual);

  if (pa == null || pb == null) {
    return finish("tie", "The scoreline comparison was tied, but possession is missing for the knockout tiebreak.", "possession");
  }
  if (pa < pb) {
    return finish("a", `The scoreline comparison was tied. You were closer on home possession (${a.possession}% vs ${b.possession}%, actual ${actual.possession}%).`, "possession");
  }
  if (pb < pa) {
    return finish("b", `The scoreline comparison was tied. Opponent was closer on home possession (${b.possession}% vs ${a.possession}%, actual ${actual.possession}%).`, "possession");
  }

  return finish("tie", `The scoreline comparison was tied and the possession calls are identical (${a.possession}%). Perfect tie.`, "possession");
}
