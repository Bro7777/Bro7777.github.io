(() => {
  const $ = id => document.getElementById(id);
  const rounds = CV.rounds, PMAX = 100, keys = {};
  const stage = $("stage"), stand = $("stand"), enemy = $("enemy");
  const ICON = ["book", "gear", "star"], PREF = [330, 300, 430];
  const ABIL = ["Armor Off: speeds itself up", "The World: freezes you", "Red Bind and Crossfire Hurricane"];
  let autoMove = null;
  let Foe, i = 0, eHP = 1, eMax = 1, pHP = PMAX, busy = true, W = 1000, U = 1, lt = 0, gt = 0;
  let px = 0, ex = 0, jumping = false, blocking = false, wasB = false, frozenP = false, rooted = false, stopped = false;
  let acts = [], acting = false, winding = false, wait = 1000, fast = false, dashV = 0, dashT = 0, shots = [];
  let combo = 0, comboDmg = 0, last = 0, cdP = 0, cdX = 0, cdC = 0;
  let pw = 0, supering = false, barraging = false, stopT, hitstop = 0, slow = 1, tleft = 99, hitsTaken = 0, stunT = 0, knives = [], buf = [], tap = {}, pdash = 0, pdir = 0, cdK = 0, cdD = 0;
  let pTimers = [];

  const ew = () => enemy.offsetWidth || 320 * U;
  const pc = () => px + stand.offsetWidth * 0.4, ec = () => ex + ew() * 0.5, dist = () => ec() - pc();
  const pwBar = () => { document.querySelectorAll(".pw i").forEach((s, k) => { const v = Math.max(0, Math.min(100, pw - 100 * k)); s.firstChild.style.width = v + "%"; s.classList.toggle("full", v >= 100); }); $("lvl").textContent = Math.floor(pw / 100); };
  const pLater = (fn, ms) => { const id = setTimeout(fn, ms); pTimers.push(id); return id; };
  const clearPTimers = () => { pTimers.forEach(clearTimeout); pTimers = []; clearTimeout(stopT); barraging = supering = false; };
  function spark(cls) { const s = document.createElement("div"); s.className = "spark " + (cls || ""); s.style.left = (cls ? pc() + 60 * U : ec() - 40 * U) + "px"; s.style.bottom = "calc(12% + " + (140 * U) + "px)"; $("fx").appendChild(s); setTimeout(() => s.remove(), 260); }
  // sound effects (played only from key presses, so browsers allow them)
  const SFX = { stop: new Audio("assets/audio/zawarudo.mp3"), muda: new Audio("assets/audio/muda.mp3"),
    spPunch: new Audio("assets/audio/sp_punch.mp3"), spOra: new Audio("assets/audio/sp_ora.mp3"), spFinger: new Audio("assets/audio/sp_finger.mp3"), spStop: new Audio("assets/audio/sp_timestop.mp3"),
    wPunch: new Audio("assets/audio/w_punch.mp3"), wKnife: new Audio("assets/audio/w_knife.mp3"), scSwing: new Audio("assets/audio/sc_swing.mp3"), scCharge: new Audio("assets/audio/sc_charge.mp3"),
    mrPalm: new Audio("assets/audio/mr_palm.mp3"), mrCry: new Audio("assets/audio/mr_cry.mp3"), mrFire: new Audio("assets/audio/mr_crossfire.mp3"), mrBind: new Audio("assets/audio/mr_bind.mp3") };
  SFX.stop.volume = 0.55; Object.values(SFX).forEach(a => { a.preload = "auto"; });
  let muted = false;
  // background music: Polnareff (round 1), Jotaro (round 2), Avdol (round 3); kept quiet so the sound effects stay clear
  const BGM_VOL = 0.14;
  const BGM = ["polnareff", "jotaro", "avdol"].map(n => { const a = new Audio("assets/audio/bgm_" + n + ".mp3"); a.loop = true; a.volume = BGM_VOL; a.preload = "none"; return a; });
  let bgmOn = -1;
  function bgm(n) {
    BGM.forEach((a, k) => { if (k !== n) a.pause(); });
    bgmOn = n; if (n < 0 || muted) return;
    const a = BGM[n]; if (!a.paused) return;
    a.currentTime = 0; try { a.play().catch(() => {}); } catch (e) { /* audio unavailable */ }
  }
  function sfx(n) { if (muted) return; const a = SFX[n]; try { a.currentTime = 0; a.play().catch(() => {}); } catch (e) { /* audio unavailable */ } }
  const stopFoeSfx = () => ["spPunch", "spOra", "spFinger", "spStop", "scSwing", "scCharge", "mrPalm", "mrCry", "mrFire", "mrBind"].forEach(n => SFX[n].pause());
  function toggleMute() { muted = !muted; Object.values(SFX).forEach(a => { if (muted) a.pause(); });
    if (muted) BGM.forEach(a => a.pause()); else if (bgmOn >= 0) BGM[bgmOn].play().catch(() => {}); $("bm").textContent = "M Sound " + (muted ? "off" : "on"); }
  function gearsFx() { const g = document.createElement("img"); g.src = "assets/world/time_gears.png"; g.className = "time-gears"; g.style.left = pc() + "px"; g.style.bottom = "calc(12% + " + (120 * U) + "px)"; $("fx").appendChild(g); setTimeout(() => g.remove(), 750); }
  const clearKnives = () => { knives.forEach(k => k.el.remove()); knives = []; };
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
    enemy.classList.remove("charge", "fast", "strike"); stage.classList.remove("foestop");
    shots.forEach(s => s.el.remove()); shots = []; stopFoeSfx();
  }

  // ---------- enemy moves ----------
  function strike(dmg, reach, o = {}) {
    if (Math.abs(dist()) <= reach * U && !(jumping && !o.air)) { hurtP(dmg, o); return true; }
    return false;
  }
  function dash(dxU, ms) {
    dashV = dxU * U / (ms / 1000); dashT = ms;
    if (Foe && Foe.has("dash") && !["punch", "thrust", "flurry", "palm", "barrage", "finger", "armor", "hurricane", "bind"].includes(Foe.current())) Foe.play("dash", true);
  }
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
  const atk = (name = "attack") => {
    if (!Foe) return;
    if (!Foe.play(name, true)) Foe.play("attack", true);
    anim(enemy, "strike", 180);
  };
  const M = [
    [ // Silver Chariot
      { name: "Rapier Thrust", w: 4, min: 0, max: 480, wind: 420, run() { atk("thrust"); sfx("scSwing"); dash(toward(), 160); sched(160, () => strike(7, 330)); endMove(520); } },
      { name: "Rapier Flurry", w: 3, min: 0, max: 360, wind: 380, run() { atk("flurry"); for (let k = 0; k < 5; k++) sched(k * 110, () => { sfx("scSwing"); anim(enemy, "strike", 90); strike(3, 380); }); endMove(1000); } },
      { name: "Armor Off", w: 2, min: 0, max: 9999, wind: 650, cd: 14000, run() { Foe.play("armor", true); sfx("scCharge"); fast = true; enemy.classList.add("fast"); say("Speed up!", "good"); sched(7000, () => { fast = false; enemy.classList.remove("fast"); }); endMove(450); } },
      { name: "Back Hop", w: 2, min: 0, max: 240, wind: 150, quiet: 1, run() { dash(260, 260); endMove(300); } }
    ],
    [ // Star Platinum
      { name: "Star Punch", w: 4, min: 0, max: 430, wind: 380, run() { atk("punch"); sfx("spPunch"); dash(toward(), 150); sched(150, () => strike(9, 330)); endMove(550); } },
      { name: "ORA ORA ORA", w: 3, min: 0, max: 360, wind: 520, run() { atk("barrage"); sfx("spOra"); for (let k = 0; k < 8; k++) sched(k * 85, () => { anim(enemy, "strike", 90); strike(2, 380); }); endMove(1100); } },
      { name: "Star Finger", w: 3, min: 380, max: 9999, wind: 650, run() { atk("finger"); sfx("spFinger"); sched(120, () => { beam(); strike(9, 99999); }); endMove(700); } },
      { name: "ZA WARUDO", w: 2, min: 0, max: 9999, wind: 900, cd: 13000, run() {
          stage.classList.add("foestop"); frozenP = true; Foe.play("stop", true); sfx("spStop");
          sched(900, () => dash(toward(), 120));
          sched(1040, () => { atk("barrage"); sfx("spOra"); });
          for (let k = 0; k < 3; k++) sched(1050 + k * 130, () => { anim(enemy, "strike", 100); strike(4, 400, { unb: 1, air: 1 }); });
          sched(1700, () => { frozenP = false; stage.classList.remove("foestop"); Foe.play("idle", true); say("Time resumes", "good"); });
          endMove(2400); } }
    ],
    [ // Magician's Red
      { name: "Fire Palm", w: 3, min: 0, max: 300, wind: 350, run() { atk("palm"); sfx("mrPalm"); sched(120, () => strike(7, 340)); endMove(500); } },
      { name: "Flame Dash", w: 3, min: 300, max: 9999, wind: 520, run() { sfx("mrCry"); dash(toward(), 380); sched(260, () => strike(9, 330)); endMove(900); } },
      { name: "Crossfire Hurricane", w: 4, min: 250, max: 9999, wind: 480, run() { atk("hurricane"); for (let k = 0; k < 3; k++) sched(k * 320, () => { sfx("mrFire"); shoot(5); }); endMove(1300); } },
      { name: "Red Bind", w: 2, min: 0, max: 600, wind: 720, cd: 11000, run() {
          atk("bind"); sfx("mrBind"); beam("#ff5a2a");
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
    let moving = false;
    if (d > PREF[i] + 70) { ex -= spd * dt; moving = true; }
    else if (d < PREF[i] - 120) { ex += spd * 0.7 * dt; moving = true; }
    if (Foe && Foe.has("walk") && !["punch", "barrage", "finger", "stop", "thrust", "flurry", "armor", "palm", "hurricane", "bind", "hurt", "ko", "dash"].includes(Foe.current())) {
      Foe.play(moving ? "walk" : "idle");
    }
    wait -= dt * 1000; if (wait <= 0) choose();
  }

  // ---------- damage ----------
  function hurtP(d, o = {}) {
    if (busy) return;
    d = Math.round(d * rounds[i].dmg / 6);
    if (blocking && !o.unb) { d = Math.max(1, Math.round(d * 0.2)); say("BLOCKED", "good"); anim(stand, "blocked", 200); px -= 14 * U; spark("blue"); }
    else { anim(stand, "hurt", 300); anim(stage, "shake", 250); say("-" + d, "dmg"); px -= 26 * U; spark("red"); hitsTaken++; hitstop = 0.05; if (!jumping && !supering) Sprite.play("hurt", true); }
    pw = Math.min(300, pw + d * 1.2); pwBar();
    pHP = Math.max(0, pHP - d); bars(); if (pHP <= 0) ko();
  }
  function ko(msg) {
    busy = true; clearPTimers(); clearKnives(); clearFoe(); stopped = false; stage.classList.remove("stopped", "superfx");
    Sprite.play("ko", true); say(msg || "K.O.! Try again", "warn");
    setTimeout(() => {
      tleft = 99; pHP = PMAX; eHP = Math.min(eMax, eHP + eMax * 0.25); wait = 1400; acting = false; busy = false;
      px = W * 0.05; ex = W - ew() - W * 0.05; Sprite.play("idle", true); if (Foe) Foe.play("idle", true); bars(); Shatter.update(1 - eHP / eMax);
    }, 950);
  }
  function hitE(n, word, reach) {
    if (busy) return;
    if (Math.abs(dist()) > reach * U) { say("miss", "miss"); return; }
    const countered = winding;
    if (countered) { clearFoe(); wait = 900; n = Math.round(n * 1.5); say("COUNTER!", "good"); }
    eHP = Math.max(0, eHP - n); anim(enemy, "hurt", 180); say(word); ex += 10 * U; spark(); stunT = 0.24; hitstop = Math.max(hitstop, 0.05);
    if (eHP > 0 && Foe && Foe.has("hurt") && (!acting || countered)) Foe.play("hurt", true);
    pw = Math.min(300, pw + n * 1.5); pwBar();
    if (Date.now() - last >= 1200) { combo = 0; comboDmg = 0; } combo++; comboDmg += n; last = Date.now();
    if (combo >= 2) { const c = $("combo"); c.textContent = combo + " HITS / " + comboDmg + " DMG"; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); }
    bars(); Shatter.update(1 - eHP / eMax);
    if (eHP === 0) win();
  }

  // ---------- rounds ----------
  function measure() { W = stage.clientWidth; U = (stand.offsetHeight || 340) / 340; }
  function load(n) {
    i = n; const r = rounds[n];
    eMax = eHP = r.hp * 2.5; pHP = PMAX; clearPTimers(); clearFoe(); M[n].forEach(m => m.ready = 0);
    stopped = false; stage.classList.remove("stopped", "superfx");
    $("round").textContent = "ROUND " + (n + 1) + "/" + rounds.length; hitsTaken = 0; tleft = 99; stunT = 0; clearKnives();
    $("ename").textContent = r.enemy; $("eabil").textContent = ABIL[n]; $("eface").src = "assets/px/face_" + ENEMIES[n].folder + ".png";
    $("pwins").innerHTML = rounds.map((_, k) => "<s class='" + (k < n ? "on" : "") + "'></s>").join(""); pwBar();
    $("enemy").className = "actor";
    if (Foe) Foe.stop();
    Foe = makeSprite("enemy", ENEMIES[n].folder, ENEMIES[n].defs); Foe.play("idle", true);
    Sprite.play("idle", true);
    $("teaser").innerHTML = "<div class='px-box'><img class='px-icon' src='assets/px/icon_" + ICON[n] + ".png' alt=''><h2>" + r.title + "</h2><ul>" + r.html + "</ul></div>";
    Shatter.init($("shards"), "bg" + (n + 1)); bars();
    measure();
    px = W * 0.05; ex = W - ew() - W * 0.05;
  }
  function begin(n) {
    $("tbc").hidden = true; autoMove = null;
    load(n); busy = true; bgm(n); banner("ROUND " + (n + 1));
    setTimeout(() => banner("FIGHT!"), 1000);
    setTimeout(() => { busy = false; wait = 1200; tleft = 99; }, 1700);
  }
  function win() {
    busy = true; clearPTimers(); clearFoe(); clearKnives(); stopped = false; stage.classList.remove("stopped", "superfx");
    slow = 0.25; hitstop = 0.15; banner("K.O."); anim(stage, "shake", 500);
    const hasKO = Foe && Foe.has("ko");
    if (hasKO) Foe.play("ko", true);
    setTimeout(() => { slow = 1; banner(hitsTaken === 0 ? "PERFECT!" : "YOU WIN"); }, 1500);
    if (!hasKO) setTimeout(() => enemy.classList.add("flee"), 1900);
    if (hasKO) setTimeout(() => enemy.classList.add("vanish"), 2000);   // defeated stand fades away before the button appears
    setTimeout(() => { autoMove = W * 0.05; }, 2600);     // The World returns to the left side, then the button appears
  }
  function showCV() {
    busy = true; clearPTimers(); autoMove = null; $("tbc").hidden = true; stage.hidden = true;
    const cv = $("cv"); cv.hidden = false;
    cv.innerHTML = "<div class='wrap'><p class='clear'>QUEST COMPLETE!</p><h1>" + CV.name + "</h1><p class='tag'>" + CV.tagline + "</p><div class='grid'>" +
      rounds.map((r, k) => "<section class='px-box'><img class='px-icon' src='assets/px/icon_" + ICON[k] + ".png' alt=''><h2>" + r.title + "</h2><ul>" + r.html + "</ul></section>").join("") +
      "</div><p class='links'><a class='b' href='index.html'>Back to site</a><a class='b' href='game.html'>Fight again</a></p></div>";
  }

  // ---------- player actions ----------
  const can = () => !busy && !frozenP && !blocking && !supering && !barraging;
  function punch() {
    if (!can() || Date.now() < cdP) return;
    cdP = Date.now() + 280;
    Sprite.play("punch", true); sfx("wPunch");
    anim(stand, "punch", 160);
    pLater(() => hitE(6, "MUDA!", 300), 65);
  }
  function barrage() {
    if (!can() || Date.now() < cdX) return;
    cdX = Date.now() + 1500; barraging = true;
    Sprite.play("barrage", true); sfx("muda"); anim($("bx"), "cool", 1500);
    for (let k = 0; k < 6; k++) pLater(() => hitE(3, "MUDA!", 360), k * 90);
    pLater(() => { barraging = false; }, 540);
  }
  function stopTime() {
    if (!can() || Date.now() < cdC) return; cdC = Date.now() + 8000;
    stopped = true; Sprite.play("stop", true); sfx("stop"); gearsFx(); stage.classList.add("stopped"); say("ZA WARUDO!", "good"); anim($("bc"), "cool", 8000);
    stopT = setTimeout(() => { stopped = false; Sprite.play("idle", true); stage.classList.remove("stopped"); say("Time moves again", "good"); }, 3000);
  }
  function knife() {
    if (busy || frozenP || supering || barraging || Date.now() < cdK) return; cdK = Date.now() + 800;
    Sprite.play("heavy", true); sfx("wKnife"); say("KNIFE!", "good");
    const el = document.createElement("img"); el.src = "assets/px/knife.png"; el.className = "knife"; el.style.bottom = "calc(12% + " + 130 * U + "px)";
    $("fx").appendChild(el); knives.push({ el, x: px + stand.offsetWidth * 0.8, v: 1100 * U });
  }
  function superMove() {
    if (!can() || pw < 100) return; pw -= 100; pwBar(); supering = stopped = true; clearTimeout(stopT);
    Sprite.play("stop", true); sfx("stop"); gearsFx(); stage.classList.add("stopped", "superfx"); banner("THE WORLD!"); say("ZA WARUDO!!", "good");
    pLater(() => { px = ec() - 150 * U - stand.offsetWidth * 0.4; Sprite.play("barrage", true); sfx("muda"); for (let k = 0; k < 14; k++) pLater(() => hitE(4, "MUDA!", 99999), k * 80); }, 900);
    pLater(() => { stopped = supering = false; Sprite.play("idle", true); stage.classList.remove("stopped", "superfx"); say("Time moves again", "good"); }, 900 + 14 * 80 + 500);
  }
  function dashP(dir) {
    if (!can() || Date.now() < cdD) return;
    cdD = Date.now() + 500; pdash = 0.18; pdir = dir;
    if (!jumping) Sprite.play("dash", true);
  }
  const cmd = seq => { const n = performance.now(); return buf.filter(e => n - e.t < 450).map(e => e.k).join("").endsWith(seq); };
  function jump() {
    if (!can() || jumping) return; jumping = true;
    stand.style.translate = "0 " + -170 * U + "px"; Sprite.play("jump", true);
    pLater(() => { stand.style.translate = "0 0"; }, 380);
    pLater(() => { jumping = false; if (!busy) Sprite.play("idle", true); }, 760);
  }

  // ---------- main loop ----------
  function loop(ts) {
    let dt = Math.min(0.05, ((ts - lt) || 16) / 1000); lt = ts;
    if (hitstop > 0) { hitstop -= dt; dt = 0; } else dt *= slow;
    Sprite.tick(dt);
    if (Foe && !stopped) Foe.tick(dt * (fast ? 1.45 : 1));
    if (!busy && dt > 0) {
      blocking = !!(keys.s || keys.arrowdown) && !jumping && !frozenP;
      if (blocking !== wasB) { wasB = blocking; stand.classList.toggle("block", blocking); Sprite.play(blocking ? "guard" : "idle", true); }
      const moveDir = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
      if (!blocking && !frozenP && !rooted) px += moveDir * 330 * U * dt;
      if (pdash > 0) { px += pdir * 950 * U * dt; pdash -= dt; }
      const curAnim = Sprite.current();
      if (!jumping && !blocking && !frozenP && !supering && !barraging && pdash <= 0 && !["punch", "heavy", "barrage", "hurt", "stop", "ko"].includes(curAnim)) {
        Sprite.play(moveDir !== 0 ? "walk" : "idle");
      }
      if (!stopped && !supering) { tleft -= dt; if (tleft <= 0) ko("TIME UP! Try again"); }
      if (!stopped) {
        gt += dt * 1000;
        knives = knives.filter(k => {
          k.x += k.v * dt; k.el.style.left = k.x + "px";
          if (k.x > ec() - 60 * U) { hitE(6, "KNIFE!", 99999); k.el.remove(); return false; }
          if (k.x > W + 80) { k.el.remove(); return false; }
          return true;
        });
        const due = acts.filter(a => a.at <= gt); acts = acts.filter(a => a.at > gt); due.forEach(a => a.fn());
        if (stunT > 0) stunT -= dt; else ai(dt);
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
    if (autoMove !== null) {
      const d = autoMove - px, step = 420 * U * dt;
      if (Math.abs(d) <= step) { px = autoMove; autoMove = null; Sprite.play("idle", true); $("tbc").hidden = false; }
      else { px += Math.sign(d) * step; Sprite.play("walk"); }
    }
    px = Math.max(10, Math.min(px, W - stand.offsetWidth * 0.6));
    ex = Math.max(pc() + 90 * U - ew() * 0.5, Math.min(ex, W - ew() - 10));
    stand.style.left = px + "px"; enemy.style.left = ex + "px"; enemy.style.right = "auto";
    $("sh1").style.cssText = "left:" + (pc() - 70 * U) + "px;width:" + 140 * U + "px;opacity:" + (jumping ? 0.4 : 1);
    $("sh2").style.cssText = "left:" + (ec() - 90 * U) + "px;width:" + 180 * U + "px";
    $("timer").textContent = Math.max(0, Math.ceil(tleft));
    requestAnimationFrame(loop);
  }

  // ---------- input ----------
  $("bk").onclick = knife; $("bs").onclick = superMove; $("bz").onclick = punch; $("bx").onclick = barrage; $("bc").onclick = stopTime; $("skip").onclick = showCV; $("bm").onclick = toggleMute;
  $("tbc").onclick = () => { $("tbc").hidden = true; if (i < rounds.length - 1) begin(i + 1); else showCV(); };
  $("start").onclick = () => { $("intro").hidden = true; begin(0); };
  addEventListener("resize", measure);
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (k.startsWith("arrow") || k === " ") e.preventDefault();
    keys[k] = true;
    if (e.repeat) return;
    if (k === "m") { toggleMute(); return; }
    if (k.length === 1 && "sdzx".includes(k)) { buf.push({ k, t: performance.now() }); if (buf.length > 8) buf.shift(); }
    const dirk = k === "a" || k === "arrowleft" ? -1 : k === "d" || k === "arrowright" ? 1 : 0;
    if (dirk) { const n = performance.now(); if (tap[k] && n - tap[k] < 250) dashP(dirk); tap[k] = n; }
    if (k === "v") superMove(); else if (k === "z" && cmd("sdz")) knife(); else if (k === "z") punch(); else if (k === "x") barrage(); else if (k === "c") stopTime();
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
