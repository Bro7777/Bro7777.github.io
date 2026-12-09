// Splits the stage background into 48 triangle shards that crack, then fall as damage grows.
const Shatter = {
  shards: [], order: [],
  init(box, bgClass) {
    box.innerHTML = ""; this.shards = [];
    const C = 6, R = 4;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x0 = c * 100 / C, x1 = (c + 1) * 100 / C, y0 = r * 100 / R, y1 = (r + 1) * 100 / R;
      [[[x0, y0], [x1, y0], [x0, y1]], [[x1, y0], [x1, y1], [x0, y1]]].forEach(p => {
        const d = document.createElement("div");
        d.className = "shard " + bgClass;
        d.style.clipPath = "polygon(" + p.map(a => a[0] + "% " + a[1] + "%").join(",") + ")";
        d.style.setProperty("--dx", (Math.random() * 200 - 100) + "px");
        d.style.setProperty("--rot", (Math.random() * 140 - 70) + "deg");
        box.appendChild(d); this.shards.push(d);
      });
    }
    this.order = this.shards.map((_, i) => i).sort(() => Math.random() - 0.5);
  },
  update(p) { // p = damage dealt, 0..1
    const n = this.shards.length;
    this.order.forEach((si, k) => {
      const t = k / n, s = this.shards[si];
      s.classList.toggle("crack", p >= t - 0.2 && p < t);
      s.classList.toggle("fall", p >= t);
    });
  }
};
