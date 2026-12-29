import { settleDuel, outcome } from "./scoring.js";

const $ = (id) => document.getElementById(id);

function readGoal(value, label) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > 20) {
    throw new Error(`${label} must be a whole number from 0 to 20.`);
  }
  return n;
}

function readPossession(value, label) {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  if (!Number.isInteger(n) || n < 0 || n > 100) {
    throw new Error(`${label} must be a whole number from 0 to 100, or left blank.`);
  }
  return n;
}

function getMatch() {
  const homeTeam = $("homeTeam").value.trim() || "Home";
  const awayTeam = $("awayTeam").value.trim() || "Away";
  const stage = $("stage").value;

  const actual = {
    home: readGoal($("actualHome").value, "Actual home goals"),
    away: readGoal($("actualAway").value, "Actual away goals"),
    possession: readPossession($("actualPossession").value, "Actual home possession")
  };

  const predictions = [
    {
      name: "You",
      home: readGoal($("youHome").value, "Your home goals"),
      away: readGoal($("youAway").value, "Your away goals"),
      possession: readPossession($("youPossession").value, "Your home possession")
    },
    {
      name: "Opponent",
      home: readGoal($("oppHome").value, "Opponent home goals"),
      away: readGoal($("oppAway").value, "Opponent away goals"),
      possession: readPossession($("oppPossession").value, "Opponent home possession")
    }
  ];

  return { homeTeam, awayTeam, stage, actual, predictions };
}

function outcomeLabel(value) {
  if (value === "home") return "Home win";
  if (value === "away") return "Away win";
  return "Draw";
}

function signed(n) {
  return n > 0 ? `+${n}` : String(n);
}

function dash(value) {
  return value == null ? "—" : String(value);
}

function renderResult(result) {
  const title = $("resultTitle");
  const reason = $("resultReason");
  const points = $("resultPoints");
  const body = $("comparisonBody");

  if (result.winner === "a") title.textContent = "You win";
  else if (result.winner === "b") title.textContent = "Opponent wins";
  else if (result.winner === "draw") title.textContent = "Draw";
  else title.textContent = "Perfect tie";

  reason.textContent = result.reason;

  if (result.winner === "draw") {
    points.textContent = "You 1 — Opponent 1";
  } else if (result.winner === "tie") {
    points.textContent = "No winner — perfect tie";
  } else if (result.winner === "a") {
    points.textContent = "You 3 — Opponent 0";
  } else {
    points.textContent = "You 0 — Opponent 3";
  }

  const a = result.a;
  const b = result.b;
  const actual = result.actual;

  const rows = [
    ["Score", `${a.home}–${a.away}`, `${b.home}–${b.away}`, `${actual.home}–${actual.away}`],
    ["Result", outcomeLabel(outcome(a.home, a.away)), outcomeLabel(outcome(b.home, b.away)), outcomeLabel(outcome(actual.home, actual.away))],
    ["Goal difference", signed(a.home - a.away), signed(b.home - b.away), signed(actual.home - actual.away)],
    ["Total error", String(a.totalError), String(b.totalError), "—"],
    ["Goal-difference error", String(a.gdError), String(b.gdError), "—"],
    ["Tier", String(a.tier), String(b.tier), "—"],
    ["Home possession %", dash(a.possession), dash(b.possession), dash(actual.possession)]
  ];

  body.replaceChildren();

  for (const [label, av, bv, act] of rows) {
    const tr = document.createElement("tr");

    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = label;

    const tdA = document.createElement("td");
    tdA.textContent = av;

    const tdB = document.createElement("td");
    tdB.textContent = bv;

    const tdActual = document.createElement("td");
    tdActual.textContent = act;

    tr.append(th, tdA, tdB, tdActual);
    body.append(tr);
  }

  $("result").hidden = false;
  $("error").hidden = true;
  $("result").scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleSettle() {
  try {
    const result = settleDuel(getMatch());
    renderResult(result);
  } catch (error) {
    const box = $("error");
    box.textContent = error.message;
    box.hidden = false;
  }
}

function loadExample() {
  $("homeTeam").value = "Germany";
  $("awayTeam").value = "Spain";
  $("stage").value = "knockout";
  $("actualHome").value = "2";
  $("actualAway").value = "1";
  $("actualPossession").value = "60";
  $("youHome").value = "3";
  $("youAway").value = "2";
  $("youPossession").value = "55";
  $("oppHome").value = "2";
  $("oppAway").value = "0";
  $("oppPossession").value = "62";
  handleSettle();
}

$("settle").addEventListener("click", handleSettle);
$("example").addEventListener("click", loadExample);
