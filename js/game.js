(() => {
  const $ = id => document.getElementById(id);
  const rounds = CV.rounds, PMAX = 100, HUES = ["#5b2a86", "#2a5ba8", "#a8203c"];
  let combo = 0, last = 0, i = 0, eHP = 1, eMax = 1, pHP = PMAX, busy = true, frozen = false, timer, cd = { x: 0, c: 0 };

  const bars = () => { $("pbar").style.width = pHP / PMAX * 100 + "%"; $("ebar").style.width = eHP / eMax * 100 + "%"; };
  const anim = (el, cls, ms) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  function say(t, cls) {
    const s = document.createElement("span");
    s.textContent = t; s.className = cls || "";
    s.style.left = 40 + Math.random() * 40 + "%"; s.style.top = 20 + Math.random() * 35 + "%";
    s.style.setProperty("--tilt", Math.random() * 30 - 15 + "deg");
    $("fx").appendChild(s); setTimeout(() => s.remove(), 800);
  }
  function banner(t) { const b = $("banner"); b.textContent = t; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); }

  function load(n) {
    i = n; const r = rounds[n];
    eMax = eHP = r.hp; pHP = PMAX; frozen = false;
    $("round").textContent = "Round " + (n + 1) + " / " + rounds.length;
    $("ename").textContent = r.enemy;
    $("enemy").className = "actor";
    $("enemy").style.setProperty("--ec", HUES[n]);
    $("teaser").innerHTML = "<h2>" + r.title + "</h2><ul>" + r.html + "</ul>";
    Shatter.init($("shards"), "bg" + (n + 1)); bars();
  }
  function begin(n) {
    load(n); busy = true; banner("ROUND " + (n + 1) + ": " + rounds[n].enemy);
    clearInterval(timer);
    setTimeout(() => { busy = false; timer = setInterval(enemyTurn, rounds[n].rate); }, 1400);
  }
  function enemyTurn() {
    if (busy || frozen) return;
    anim($("enemy"), "strike", 300); anim($("stage"), "shake", 250);
    pHP -= rounds[i].dmg; anim($("stand"), "hurt", 300);
    if (pHP <= 0) { pHP = PMAX; say("Second wind!", "good"); }
    bars();
  }
  function hit(n, word) {
    if (busy) return;
    eHP = Math.max(0, eHP - n); anim($("enemy"), "hurt", 180); say(word);
    combo = Date.now() - last < 1200 ? combo + 1 : 1; last = Date.now();
    if (combo >= 3) { const c = $("combo"); c.textContent = combo + " HITS"; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); }
    bars(); Shatter.update(1 - eHP / eMax);
    if (eHP === 0) win();
  }
  function win() {
    busy = true; clearInterval(timer); anim($("stage"), "shake", 500); say("DEFEATED", "good");
    setTimeout(() => $("enemy").classList.add("flee"), 600);
    setTimeout(() => i < rounds.length - 1 ? begin(i + 1) : showCV(), 3000);
  }
  function punch() { if (busy) return; Sprite.play("punch"); anim($("stand"), "punch", 160); hit(6, "ORA!"); }
  function barrage() {
    if (Date.now() < cd.x || busy) return; cd.x = Date.now() + 1500;
    Sprite.play("barrage"); anim($("bx"), "cool", 1500);
    for (let k = 0; k < 6; k++) setTimeout(() => hit(3, "ORA!"), k * 90);
  }
  function stopTime() {
    if (Date.now() < cd.c || busy) return; cd.c = Date.now() + 8000;
    frozen = true; Sprite.play("stop"); $("stage").classList.add("stopped"); say("ZA WARUDO!", "good"); anim($("bc"), "cool", 8000);
    setTimeout(() => { frozen = false; Sprite.play("idle"); $("stage").classList.remove("stopped"); say("Time moves again", "good"); }, 3000);
  }
  function showCV() {
    clearInterval(timer); $("stage").hidden = true;
    const cv = $("cv"); cv.hidden = false;
    cv.innerHTML = "<h1>" + CV.name + "</h1><p class='tag'>" + CV.tagline + "</p><div class='grid'>" +
      rounds.map(r => "<section><h2>" + r.title + "</h2><ul>" + r.html + "</ul></section>").join("") +
      "</div><p><a class='b' href='index.html'>Back to site</a> <a class='b' href='game.html'>Fight again</a></p>";
  }

  $("bz").onclick = punch; $("bx").onclick = barrage; $("bc").onclick = stopTime; $("skip").onclick = showCV;
  $("start").onclick = () => { $("intro").hidden = true; begin(0); };
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (k === "z") punch(); else if (k === "x") barrage(); else if (k === "c") stopTime();
  });
  load(0); Sprite.play("idle");
})();
