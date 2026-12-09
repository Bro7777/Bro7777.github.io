// Frame-by-frame animation for The World (sprites in assets/world/).
const Sprite = (() => {
  const D = { idle: { n: 18, fps: 12, loop: 1 }, punch: { n: 4, fps: 18 }, barrage: { n: 13, fps: 24 }, stop: { n: 16, fps: 10, hold: 1 } };
  const src = (a, k) => "assets/world/" + a + "_" + String(k).padStart(2, "0") + ".png";
  Object.entries(D).forEach(([a, d]) => { for (let k = 0; k < d.n; k++) new Image().src = src(a, k); });
  let t;
  function play(a) {
    const el = document.getElementById("stand"), d = D[a]; let k = 0;
    clearInterval(t); el.src = src(a, 0);
    t = setInterval(() => {
      k++;
      if (k >= d.n) { if (d.loop) k = 0; else if (d.hold) return clearInterval(t); else return play("idle"); }
      el.src = src(a, k);
    }, 1000 / d.fps);
  }
  return { play };
})();
