(() => {
  const $ = id => document.getElementById(id);
  const rounds = CV.rounds, PMAX = 100, keys = {};
  const stage = $("stage"), stand = $("stand"), enemy = $("enemy");
  const ICON = ["book", "gear", "star"], PREF = [330, 300, 430];
  const ABIL = ["Armor Off: speeds itself up", "The World: freezes you", "Red Bind and Crossfire Hurricane"];
  let Foe, i = 0, eHP = 1, eMax = 1, pHP = PMAX, busy = true, W = 1000, U = 1, lt = 0, gt = 0;
  let px = 0, ex = 0, jumping = false, blocking = false, wasB = false, frozenP = false, rooted = false, stopped = false;
  let acts = [], acting = false, winding = false, wait = 1000, fast = false, dashV = 0, dashT = 0, shots = [];
  let combo = 0, last = 0, cdP = 0, cdX = 0, cdC = 0;

  const ew = () => enemy.offsetWidth || 320 * U;
  const pc = () => px + stand.offsetWidth * 0.4, ec = () => ex + ew() * 0.5, dist = () => ec() - pc();
  const bars = () => { $("pbar").style.width = Math.max(0, pHP) / PMAX * 100 + "%"; $("ebar").style.width = eHP / eMax * 100 + "%"; };
  const anim = (el, cls, ms) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  const sched = (ms, fn) => acts.push({ at: gt + ms, fn });
  function say(t, cls) {
    const s = document.createElement("span");
    s.textContent = t; s.className = cls || "";
    s.style.left = 35 + Math.random() * 40 + "%"; s.style.top = 18 + Math.random() * 30 + "%";
    s.style.setProperty("--tilt", Math.random() * 30 - 15 + "deg");
    $("fx").appendChild(s); setTimeout(() => s.remove(), 800);
  }
  function banner(t) { const b = $("banner"); b.textContent = t; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); }
  function clearFoe() {
    acts = []; acting = winding = false; dashT = 0; fast = false; rooted = false; frozenP = false;
    enemy.classList.remove("charge", "fast"); stage.classList.remove("foestop");
    shots.forEach(s => s.el.remove()); shots = [];
  }

  // ---------- enemy moves ----------
  function strike(dmg, reach, o = {}) {
    if (Math.abs(dist()) <= reach * U && !(jumping && !o.air)) { hurtP(dmg, o); return true; }
    return false;
  }
  function dash(dxU, ms) { dashV = dxU * U / (ms / 1000); dashT = ms; }
  const toward = () => -Math.max(0, dist() / U - 150);
  function beam(color) {
    const b = document.createElement("div"); b.className = "beam";
    b.style.cssText = "left:0;width:" + ec() + "px;bottom:calc(12% + " + 120 * U + "px);background:" + (color || "#bff");
    $("fx").appendChild(b); setTimeout(() => b.remove(), 260);
  }
  function shoot(dmg) {
    const el = document.createElement("div"); el.className = "fire";
    el.style.bottom = "calc(12% + " + 60 * U + "px)"; $("fx").appendChild(el);
    shots.push({ el, x: ex, v: 640 * U, dmg });
  }
  const atk = () => Foe.play("attack");
  const M = [
    [ // Silver Chariot
      { name: "Rapier Thrust", w: 4, min: 0, max: 480, wind: 420, run() { atk(); dash(toward(), 160); sched(160, () => strike(7, 330)); endMove(520); } },
      { name: "Rapier Flurry", w: 3, min: 0, max: 360, wind: 380, run() { for (let k = 0; k < 5; k++) sched(k * 110, () => { atk(); strike(3, 380); }); endMove(1000); } },
      { name: "Armor Off", w: 2, min: 0, max: 9999, wind: 650, cd: 14000, run() { fast = true; enemy.classList.add("fast"); say("Speed up!", "good"); sched(7000, () => { fast = false; enemy.classList.remove("fast"); }); endMove(300); } },
      { name: "Back Hop", w: 2, min: 0, max: 240, wind: 150, quiet: 1, run() { dash(260, 260); endMove(300); } }
    ],
    [ // Star Platinum
      { name: "Star Punch", w: 4, min: 0, max: 430, wind: 380, run() { atk(); dash(toward(), 150); sched(150, () => strike(9, 330)); endMove(550); } },
      { name: "ORA ORA ORA", w: 3, min: 0, max: 360, wind: 520, run() { for (let k = 0; k < 8; k++) sched(k * 85, () => { atk(); strike(2, 380); }); endMove(1100); } },
      { name: "Star Finger", w: 3, min: 380, max: 9999, wind: 650, run() { atk(); beam(); strike(9, 99999); endMove(700); } },
      { name: "ZA WARUDO", w: 2, min: 0, max: 9999, wind: 900, cd: 13000, run() {
          stage.classList.add("foestop"); frozenP = true;
          sched(900, () => dash(toward(), 120));
          for (let k = 0; k < 3; k++) sched(1050 + k * 130, () => { atk(); strike(4, 400, { unb: 1, air: 1 }); });
          sched(1700, () => { frozenP = false; stage.classList.remove("foestop"); say("Time resumes", "good"); });
          endMove(2400); } }
    ],
    [ // Magician's Red
      { name: "Fire Palm", w: 3, min: 0, max: 300, wind: 350, run() { atk(); sched(120, () => strike(7, 340)); endMove(500); } },
      { name: "Flame Dash", w: 3, min: 300, max: 9999, wind: 520, run() { atk(); dash(toward(), 380); sched(260, () => strike(9, 330)); endMove(900); } },
      { name: "Crossfire Hurricane", w: 4, min: 250, max: 9999, wind: 480, run() { atk(); for (let k = 0; k < 3; k++) sched(k * 320, () => shoot(5)); endMove(1300); } },
      { name: "Red Bind", w: 2, min: 0, max: 600, wind: 720, cd: 11000, run() {
          atk(); beam("#ff5a2a");
          if (!jumping) {
            if (blocking) say("BLOCKED", "good");
            else { rooted = true; say("BOUND!", "warn"); for (let k = 0; k < 3; k++) sched(300 + k * 500, () => hurtP(3, { unb: 1, air: 1 })); sched(1300, () => { rooted = false; }); }
          }
          endMove(1100); } }
    ]
  ];
  function startMove(m) {
    acting = winding = true;
    if (!m.quiet) { say(m.name + "!", "warn"); enemy.classList.add("charge"); }
    sched(m.wind * (fast ? 0.6 : 1), () => { winding = false; enemy.classList.remove("charge"); m.run(); });
  }
  function endMove(ms) {
    sched(ms * (fast ? 0.6 : 1), () => { acting = false; wait = rounds[i].rate * (fast ? 0.45 : 1) * (0.4 + Math.random() * 0.7); });
  }
  function choose() {
    const d = dist() / U, c = M[i].filter(m => d >= m.min && d <= m.max && (!m.ready || gt >= m.ready));
    if (!c.length) { wait = 200; return; }
    let r = Math.random() * c.reduce((s, m) => s + m.w, 0), m = c[0];
    for (const x of c) { r -= x.w; if (r <= 0) { m = x; break; } }
    if (m.cd) m.ready = gt + m.cd;
    startMove(m);
  }
  function ai(dt) {
    if (acting) return;
    const d = dist() / U, spd = (fast ? 330 : 190) * U;
    if (d > PREF[i] + 70) ex -= spd * dt; else if (d < PREF[i] - 120) ex += spd * 0.7 * dt;
    wait -= dt * 1000; if (wait <= 0) choose();
  }

  // ---------- damage ----------
  function hurtP(d, o = {}) {
    if (busy) return;
    d = Math.round(d * rounds[i].dmg / 6);
    if (blocking && !o.unb) { d = Math.max(1, Math.round(d * 0.2)); say("BLOCKED", "good"); anim(stand, "blocked", 200); px -= 14 * U; }
    else { anim(stand, "hurt", 300); anim(stage, "shake", 250); say("-" + d, "dmg"); px -= 26 * U; }
    pHP -= d; bars(); if (pHP <= 0) ko();
  }
  function ko() {
    pHP = PMAX; eHP = Math.min(eMax, eHP + eMax * 0.25); clearFoe(); wait = 1800; acting = false;
    px = W * 0.05; ex = W - ew() - W * 0.05; say("K.O.! Try again", "good"); bars(); Shatter.update(1 - eHP / eMax);
  }
  function hitE(n, word, reach) {
    if (busy) return;
    if (Math.abs(dist()) > reach * U) { say("miss", "miss"); return; }
    if (winding) { clearFoe(); wait = 900; n = Math.round(n * 1.5); say("COUNTER!", "good"); }
    eHP = Math.max(0, eHP - n); anim(enemy, "hurt", 180); say(word); ex += 10 * U;
    combo = Date.now() - last < 1200 ? combo + 1 : 1; last = Date.now();
    if (combo >= 3) { const c = $("combo"); c.textContent = combo + " HITS"; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); }
    bars(); Shatter.update(1 - eHP / eMax);
    if (eHP === 0) win();
  }

  // ---------- rounds ----------
  function load(n) {
    i = n; const r = rounds[n];
    eMax = eHP = r.hp * 2.5; pHP = PMAX; clearFoe(); M[n].forEach(m => m.ready = 0);
    $("round").textContent = "Round " + (n + 1) + " / " + rounds.length;
    $("ename").innerHTML = r.enemy + "<small>" + ABIL[n] + "</small>";
    $("enemy").className = "actor";
    if (Foe) Foe.stop();
    Foe = makeSprite("enemy", ENEMIES[n].folder, ENEMIES[n].defs); Foe.play("idle");
    $("teaser").innerHTML = "<div class='px-box'><img class='px-icon' src='assets/px/icon_" + ICON[n] + ".png' alt=''><h2>" + r.title + "</h2><ul>" + r.html + "</ul></div>";
    Shatter.init($("shards"), "bg" + (n + 1)); bars();
    W = stage.clientWidth; U = (stand.offsetHeight || 340) / 340;
    px = W * 0.05; ex = W - ew() - W * 0.05;
  }
  function begin(n) {
    load(n); busy = true; banner("ROUND " + (n + 1) + ": " + rounds[n].enemy);
    setTimeout(() => { busy = false; wait = 1200; }, 1400);
  }
  function win() {
    busy = true; clearFoe(); anim(stage, "shake", 500); say("DEFEATED", "good");
    setTimeout(() => enemy.classList.add("flee"), 600);
    setTimeout(() => i < rounds.length - 1 ? begin(i + 1) : showCV(), 3000);
  }
  function showCV() {
    busy = true; stage.hidden = true;
    const cv = $("cv"); cv.hidden = false;
    cv.innerHTML = "<div class='wrap'><p class='clear'>QUEST COMPLETE!</p><h1>" + CV.name + "</h1><p class='tag'>" + CV.tagline + "</p><div class='grid'>" +
      rounds.map((r, k) => "<section class='px-box'><img class='px-icon' src='assets/px/icon_" + ICON[k] + ".png' alt=''><h2>" + r.title + "</h2><ul>" + r.html + "</ul></section>").join("") +
      "</div><p class='links'><a class='b' href='index.html'>Back to site</a><a class='b' href='game.html'>Fight again</a></p></div>";
  }

  // ---------- player actions ----------
  const can = () => !busy && !frozenP && !blocking;
  function punch() { if (!can() || Date.now() < cdP) return; cdP = Date.now() + 260; Sprite.play("punch"); hitE(6, "ORA!", 300); }
  function barrage() {
    if (!can() || Date.now() < cdX) return; cdX = Date.now() + 1500;
    Sprite.play("barrage"); anim($("bx"), "cool", 1500);
    for (let k = 0; k < 6; k++) setTimeout(() => hitE(3, "ORA!", 360), k * 90);
  }
  function stopTime() {
    if (!can() || Date.now() < cdC) return; cdC = Date.now() + 8000;
    stopped = true; Sprite.play("stop"); stage.classList.add("stopped"); say("ZA WARUDO!", "good"); anim($("bc"), "cool", 8000);
    setTimeout(() => { stopped = false; Sprite.play("idle"); stage.classList.remove("stopped"); say("Time moves again", "good"); }, 3000);
  }
  function jump() {
    if (!can() || jumping) return; jumping = true;
    stand.style.translate = "0 " + -170 * U + "px"; Sprite.play("jump");
    setTimeout(() => { stand.style.translate = "0 0"; }, 380);
    setTimeout(() => { jumping = false; Sprite.play("idle"); }, 760);
  }

  // ---------- main loop ----------
  function loop(ts) {
    const dt = Math.min(0.05, ((ts - lt) || 16) / 1000); lt = ts;
    if (!busy) {
      blocking = !!(keys.s || keys.arrowdown) && !jumping && !frozenP;
      if (blocking !== wasB) { wasB = blocking; stand.classList.toggle("block", blocking); Sprite.play(blocking ? "guard" : "idle"); }
      if (!blocking && !frozenP && !rooted) px += ((keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0)) * 330 * U * dt;
      if (!stopped) {
        gt += dt * 1000;
        const due = acts.filter(a => a.at <= gt); acts = acts.filter(a => a.at > gt); due.forEach(a => a.fn());
        ai(dt);
        if (dashT > 0) { ex += dashV * dt; dashT -= dt * 1000; }
        shots = shots.filter(s => {
          s.x -= s.v * dt; s.el.style.left = s.x + "px";
          const hit = s.x < pc() + 50 * U && s.x > pc() - 90 * U;
          if (hit && !jumping) { hurtP(s.dmg); s.el.remove(); return false; }
          if (s.x < -80) { s.el.remove(); return false; }
          return true;
        });
      }
    }
    px = Math.max(10, Math.min(px, W - stand.offsetWidth * 0.6));
    ex = Math.max(pc() + 90 * U - ew() * 0.5, Math.min(ex, W - ew() - 10));
    stand.style.left = px + "px"; enemy.style.left = ex + "px"; enemy.style.right = "auto";
    requestAnimationFrame(loop);
  }

  // ---------- input ----------
  $("bz").onclick = punch; $("bx").onclick = barrage; $("bc").onclick = stopTime; $("skip").onclick = showCV;
  $("start").onclick = () => { $("intro").hidden = true; begin(0); };
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (k.startsWith("arrow") || k === " ") e.preventDefault();
    keys[k] = true;
    if (e.repeat) return;
    if (k === "z") punch(); else if (k === "x") barrage(); else if (k === "c") stopTime();
    else if (k === "w" || k === "arrowup") jump();
  });
  addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
  addEventListener("blur", () => Object.keys(keys).forEach(k => keys[k] = false));
  document.querySelectorAll("#pad button").forEach(b => {
    const k = b.dataset.k;
    b.onpointerdown = e => { e.preventDefault(); keys[k] = true; if (k === "w") jump(); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => { keys[k] = false; };
  });
  load(0); Sprite.play("idle"); requestAnimationFrame(loop);
})();
