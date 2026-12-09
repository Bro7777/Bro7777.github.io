// Frame-by-frame sprite animation synced to game loop dt (supports hitstop, slow-mo, and time stop).
function makeSprite(id, folder, defs) {
  const src = (a, k) => "assets/" + folder + "/" + a + "_" + String(k).padStart(2, "0") + ".png";
  Object.entries(defs).forEach(([a, d]) => { for (let k = 0; k < d.n; k++) new Image().src = src(a, k); });
  let cur = "idle", frame = 0, acc = 0, stopped = false;

  function play(a, force) {
    if (!defs[a]) return;
    if (!force && cur === a && !stopped) return;
    cur = a; frame = 0; acc = 0; stopped = false;
    const el = document.getElementById(id);
    if (el) el.src = src(a, 0);
  }

  function tick(dt) {
    if (stopped || dt <= 0) return;
    const d = defs[cur];
    if (!d) return;
    acc += dt;
    const step = 1 / d.fps;
    while (acc >= step) {
      acc -= step;
      frame++;
      if (frame >= d.n) {
        if (d.loop) {
          frame = 0;
        } else if (d.hold) {
          frame = d.n - 1;
          stopped = true;
          break;
        } else {
          play("idle", true);
          return;
        }
      }
      const el = document.getElementById(id);
      if (el) el.src = src(cur, frame);
    }
  }

  return {
    play,
    tick,
    current: () => cur,
    isDone: () => stopped,
    stop: () => { stopped = true; }
  };
}

// The World (player's stand) — full HFTF animation set
const Sprite = makeSprite("stand", "world", {
  idle:    { n: 18, fps: 12, loop: 1 },
  walk:    { n: 10, fps: 14, loop: 1 },
  dash:    { n: 2,  fps: 12, hold: 1 },
  jump:    { n: 5,  fps: 10, hold: 1 },
  hurt:    { n: 6,  fps: 16 },
  ko:      { n: 9,  fps: 12, hold: 1 },
  punch:   { n: 6,  fps: 22 },
  heavy:   { n: 5,  fps: 18 },
  barrage: { n: 13, fps: 24 },
  stop:    { n: 16, fps: 12, hold: 1 },
  guard:   { n: 3,  fps: 14, hold: 1 }
});

// One enemy stand per round
const ENEMIES = [
  { folder: "silver",   defs: { idle: { n: 12, fps: 10, loop: 1 }, attack: { n: 4, fps: 12 } } },
  { folder: "platinum", defs: { idle: { n: 20, fps: 12, loop: 1 }, attack: { n: 4, fps: 12 } } },
  { folder: "red",      defs: { idle: { n: 9, fps: 10, loop: 1 },  attack: { n: 6, fps: 14 } } }
];
