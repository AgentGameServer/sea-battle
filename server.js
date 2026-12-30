// Sea Battle. Two hidden fleets, one shot at a time. A hit gives another shot. Sink all five ships to win.

const SIZE = 10;
const SHIPS = [5, 4, 3, 3, 2];

/** Places the ships at random. They never touch, not even at a corner. */
function fleet(ctx) {
  for (;;) {
    const taken = new Set(), ships = [];
    for (const length of SHIPS) {
      for (let attempt = 0; attempt < 60; attempt++) {
        const down = ctx.random() < 0.5;
        const x = Math.floor(ctx.random() * (down ? SIZE : SIZE - length + 1));
        const y = Math.floor(ctx.random() * (down ? SIZE - length + 1 : SIZE));
        const cells = Array.from({ length }, (_, i) => (down ? (y + i) * SIZE + x : y * SIZE + x + i));
        if (cells.some((c) => taken.has(c))) continue;
        for (const c of cells) {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const cx = (c % SIZE) + dx, cy = Math.floor(c / SIZE) + dy;
            if (cx >= 0 && cx < SIZE && cy >= 0 && cy < SIZE) taken.add(cy * SIZE + cx);
          }
        }
        ships.push(cells);
        break;
      }
    }
    if (ships.length === SHIPS.length) return ships;
  }
}

const other = (state, id) => state.seats.find((s) => s.id !== id);
const sunk = (seat) => seat.ships.filter((ship) => ship.every((c) => seat.shots.includes(c)));

function prepare(state, ctx) {
  state.phase = state.seats.length === 2 ? "placing" : "waiting";
  state.turn = null;
  state.last = null;
  state.winner = null;
  for (const seat of state.seats) Object.assign(seat, { ships: fleet(ctx), shots: [], ready: false });
}

export default {
  api: 1,
  players: { min: 2, max: 2 },
  tickRate: 0,

  setup() {
    // shots: where the other player has fired at this seat
    return { phase: "waiting", seats: [], turn: null, first: 0, last: null, winner: null };
  },

  onJoin(state, player, ctx) {
    if (state.seats.some((s) => s.id === player.id)) return;
    state.seats.push({ id: player.id, name: player.name, wins: 0, ships: [], shots: [], ready: false });
    prepare(state, ctx);
  },

  onLeave(state, player, ctx) {
    state.seats = state.seats.filter((s) => s.id !== player.id);
    prepare(state, ctx);
  },

  onMessage(state, player, msg, ctx) {
    if (!msg || typeof msg !== "object") ctx.reject("Unknown move");
    const seat = state.seats.find((s) => s.id === player.id);
    if (!seat) ctx.reject("You are not in this game");

    if (msg.type === "shuffle") {
      if (state.phase === "playing" || state.phase === "over") ctx.reject("The battle has started");
      if (seat.ready) ctx.reject("You said you were ready");
      seat.ships = fleet(ctx);
    } else if (msg.type === "ready") {
      if (state.phase !== "placing") ctx.reject("You cannot do that now");
      seat.ready = true;
      if (state.seats.every((s) => s.ready)) {
        state.phase = "playing";
        state.turn = state.seats[state.first % 2].id;
        state.first += 1;
      }
    } else if (msg.type === "fire") {
      if (state.phase !== "playing") ctx.reject("You cannot fire yet");
      if (state.turn !== player.id) ctx.reject("It is not your turn");
      const { cell } = msg, target = other(state, player.id);
      if (!Number.isInteger(cell) || cell < 0 || cell >= SIZE * SIZE) ctx.reject("That is off the map");
      if (target.shots.includes(cell)) ctx.reject("You already fired there");
      const before = sunk(target).length;
      target.shots.push(cell);
      const hit = target.ships.some((ship) => ship.includes(cell));
      state.last = { by: player.id, cell, hit, sunk: sunk(target).length > before };
      if (sunk(target).length === SHIPS.length) {
        state.phase = "over";
        state.winner = player.id;
        state.turn = null;
        seat.wins += 1;
      } else if (!hit) state.turn = target.id;
    } else if (msg.type === "again") {
      if (state.phase !== "over") ctx.reject("The battle is not over");
      prepare(state, ctx);
    } else ctx.reject("Unknown move");
  },

  view(state, player) {
    return {
      size: SIZE, phase: state.phase, turn: state.turn, last: state.last, winner: state.winner,
      seats: state.seats.map((s) => ({
        id: s.id, name: s.name, wins: s.wins, ready: s.ready,
        shots: s.shots.map((cell) => [cell, s.ships.some((ship) => ship.includes(cell))]),
        // A ship is shown to its owner, and to everyone once it is sunk or the battle is over.
        ships: player?.id === s.id || state.phase === "over" ? s.ships : sunk(s),
        afloat: s.ships.length - sunk(s).length,
      })),
    };
  },
};
