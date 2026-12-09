// Frame-by-frame sprite animation. makeSprite(imgId, folder, animations) -> { play, stop }.
function makeSprite(id, folder, defs) {
  const src = (a, k) => "assets/" + folder + "/" + a + "_" + String(k).padStart(2, "0") + ".png";
  Object.entries(defs).forEach(([a, d]) => { for (let k = 0; k < d.n; k++) new Image().src = src(a, k); });
  let t;
  function play(a) {
    const el = document.getElementById(id), d = defs[a]; let k = 0;
    clearInterval(t); el.src = src(a, 0);
    t = setInterval(() => {
      k++;
      if (k >= d.n) { if (d.loop) k = 0; else if (d.hold) return clearInterval(t); else return play("idle"); }
      el.src = src(a, k);
    }, 1000 / d.fps);
  }
  return { play, stop: () => clearInterval(t) };
}

// The World (player's stand)
const Sprite = makeSprite("stand", "world", {
  idle: { n: 18, fps: 12, loop: 1 }, punch: { n: 4, fps: 18 }, barrage: { n: 13, fps: 24 }, stop: { n: 16, fps: 10, hold: 1 }, guard: { n: 3, fps: 14, hold: 1 }, jump: { n: 1, fps: 1, hold: 1 }
});

// One enemy stand per round
const ENEMIES = [
  { folder: "silver",   defs: { idle: { n: 12, fps: 10, loop: 1 }, attack: { n: 4, fps: 12 } } },
  { folder: "platinum", defs: { idle: { n: 20, fps: 12, loop: 1 }, attack: { n: 4, fps: 12 } } },
  { folder: "red",      defs: { idle: { n: 9, fps: 10, loop: 1 },  attack: { n: 6, fps: 14 } } }
];
