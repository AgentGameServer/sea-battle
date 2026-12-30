"use strict";
const grids = ["theirs", "ours"].map((name) => {
  const section = el(name), sea = section.querySelector(".sea");
  const cells = Array.from({ length: 100 }, (_, cell) => {
    const button = make("button");
    button.type = "button";
    if (name === "theirs") button.onclick = () => Room.move({ type: "fire", cell });
    sea.append(button);
    return button;
  });
  return { section, sea, cells, title: section.querySelector("h2") };
});
const place = (cell) => "ABCDEFGHIJ"[cell % 10] + (Math.floor(cell / 10) + 1);

function draw(grid, seat, { title, aim, last }) {
  grid.section.hidden = !seat;
  if (!seat) return;
  grid.title.textContent = title;
  grid.sea.classList.toggle("aim", aim);
  const ships = new Set(seat.ships.flat()), shots = new Map(seat.shots);
  const sunk = new Set(seat.ships.filter((ship) => ship.every((c) => shots.get(c))).flat());
  grid.cells.forEach((button, cell) => {
    const shot = shots.get(cell);
    const what = sunk.has(cell) ? "sunk" : shot ? "hit" : shot === false ? "miss" : ships.has(cell) ? "ship" : "";
    button.className = (sunk.has(cell) ? "hit sunk" : what) + (cell === last ? " last" : "");
    button.disabled = !aim || shot !== undefined;
    button.setAttribute("aria-label", place(cell) + (what ? ", " + what : ""));
  });
}

function render({ view, me }) {
  const mine = view.seats.find((s) => s.id === me);
  // Someone watching sees the two seats side by side.
  const [top, bottom] = mine ? [view.seats.find((s) => s !== mine), mine] : view.seats;
  const myTurn = Room.live && view.turn === me;
  const last = view.last;
  const started = view.phase === "playing" || view.phase === "over";
  const left = (s) => `${s.afloat} ${s.afloat === 1 ? "ship" : "ships"} left`;
  draw(grids[0], started ? top : null, { title: top && `${top.name}: ${left(top)}`, aim: myTurn, last: last && last.by !== top?.id ? last.cell : null });
  draw(grids[1], bottom, { title: bottom && (mine ? (started ? `Your fleet: ${left(mine)}` : "Your fleet") : `${bottom.name}: ${left(bottom)}`), aim: false, last: last && last.by !== bottom?.id ? last.cell : null });

  const name = (id) => view.seats.find((s) => s.id === id)?.name || "Someone";
  const shot = last ? `${last.by === me ? "You" : name(last.by)} ${last.sunk ? "sank a ship" : last.hit ? "hit" : "missed"} at ${place(last.cell)}. ` : "";
  el("headline").textContent = view.phase === "waiting" ? "Waiting for an opponent"
    : view.phase === "placing" ? (!mine ? "The captains are placing their ships" : mine.ready ? `Waiting for ${top.name}` : "Place your fleet")
    : view.phase === "over" ? (view.winner === me ? "You won the battle!" : `${name(view.winner)} won the battle`)
    : shot + (myTurn ? "Your shot." : `${name(view.turn)} to fire.`);
  el("shuffle").hidden = !(Room.live && mine && !mine.ready && ["waiting", "placing"].includes(view.phase));
  el("ready").hidden = !(Room.live && mine && !mine.ready && view.phase === "placing");
  el("again").hidden = !(Room.live && mine && view.phase === "over");
}

for (const type of ["shuffle", "ready", "again"]) el(type).onclick = () => Room.move({ type });
Room.start({ min: 2, render, colour: (id, m) => (id === m.view.turn ? "#ffc46b" : "") });
