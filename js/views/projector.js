// Projector view: what the audience sees. Display only, no controls.
window.KSSViews.projector = async function () {
  const cfg = KSS_CONFIG, TIERS = KSS_TIERS, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  KSSUI.bubbles(18);
  // Each player's half of the screen is their own water: light at the surface,
  // darker the deeper they dive.
  const seas = document.createElement("div");
  seas.className = "seas";
  seas.innerHTML = '<div class="sea" id="sea1"></div><div class="sea" id="sea2"></div>';
  document.body.prepend(seas);
  const WATER = [ // [metres, colour]
    [0, [92, 184, 230]], [400, [48, 140, 200]], [1000, [26, 98, 160]],
    [2000, [14, 60, 112]], [3500, [7, 30, 66]], [5500, [3, 12, 30]], [7000, [1, 5, 12]],
  ];
  function waterAt(m) {
    let i = 0;
    while (i < WATER.length - 2 && m > WATER[i + 1][0]) i++;
    const [m0, c0] = WATER[i], [m1, c1] = WATER[i + 1];
    const t = Math.max(0, Math.min(1, (m - m0) / (m1 - m0)));
    return "rgb(" + c0.map((v, j) => Math.round(v + (c1[j] - v) * t)).join(",") + ")";
  }
  $("logo").innerHTML = esc(cfg.title).replace(/^KSS/, "<b>KSS</b>");
  let db;
  try { db = await kssConnect("projector"); }
  catch (e) { $("prompt").textContent = "Couldn’t load the game’s connection code. Is this computer online?"; return; }
  // big notice while we can't reach the host page (otherwise the screen would just look frozen)
  if (db.onStatus) {
    const note = document.createElement("div");
    note.className = "conn-note";
    note.innerHTML = `<div class="panel"><span class="big">📡</span><span class="dots">Connecting to the host</span>
      <small>Open the Host page on the host computer. Same link, same <b>&room=</b> if you used one.</small></div>`;
    document.body.appendChild(note);
    db.onStatus((s) => note.classList.toggle("hidden", s === "connected"));
  }
  let S = {};
  const prevCard = { p1: "", p2: "" };
  let scale = 2000;
  let firstRender = true;
  const shownKey = { p1: null, p2: null };   // which answer each diver has already "fallen" for
  const shownDepth = { p1: 0, p2: 0 };       // depth number currently on screen (for the count-up)

  // ---------- effects ----------
  const fxLayer = document.createElement("div");
  fxLayer.className = "fx-layer";
  $("ocean").appendChild(fxLayer);
  const rand = (a, b) => a + Math.random() * (b - a);
  const lanePct = (p) => (p === "p1" ? 25 : 75);

  const countRun = { p1: 0, p2: 0 };
  function countUp(p, to) {
    const from = shownDepth[p], n = p === "p1" ? 1 : 2, t0 = performance.now(), dur = 2200;
    const run = ++countRun[p];   // a newer count-up cancels this one
    shownDepth[p] = to;
    const nm = $("name" + n).textContent;
    const show = (m) => {
      $("depth" + n).textContent = KSSUI.fmtDepth(m);
      $("t" + n).textContent = `${nm} · ${KSSUI.fmtDepth(m)}`;
    };
    const step = (now) => {
      if (run !== countRun[p]) return;
      const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      show(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    // animations pause in hidden windows: make sure the final number always lands
    setTimeout(() => { if (run === countRun[p]) show(to); }, dur + 100);
  }

  // a trail of bubbles that follows the diver while it sinks
  function bubbleTrail(p) {
    const diver = $(p === "p1" ? "d1" : "d2");
    let ticks = 0;
    const iv = setInterval(() => {
      const o = $("ocean").getBoundingClientRect(), d = diver.getBoundingClientRect();
      for (let i = 0; i < 3; i++) {
        const b = document.createElement("span");
        b.className = "fx-bubble";
        const size = rand(6, 16);
        b.style.width = b.style.height = size + "px";
        b.style.left = d.left - o.left + d.width / 2 + rand(-22, 22) + "px";
        b.style.top = d.top - o.top + rand(0, 30) + "px";
        b.style.setProperty("--dx", rand(-30, 30) + "px");
        b.style.animationDuration = rand(1.2, 2) + "s";
        fxLayer.appendChild(b);
        setTimeout(() => b.remove(), 2100);
      }
      if (++ticks > 16) clearInterval(iv);
    }, 130);
  }

  function celebrate(p, r) {
    const n = p === "p1" ? 1 : 2;
    const t = r && r.tier ? TIERS[r.tier] : null;
    const color = t ? t.color : "#94a3b8";   // grey for no match / no answer
    const pts = r ? r.points || 0 : 0;

    // score popping off the diver (rides down with it)
    const pop = document.createElement("div");
    pop.className = "fx-pop";
    pop.style.color = color;
    pop.innerHTML = `+${pts}<small>${t ? t.name : r && r.raw ? "no match" : "no answer"}</small>`;
    $("d" + n).appendChild(pop);
    setTimeout(() => pop.remove(), 2600);

    // card glow in the tier colour
    const card = $("ans" + n);
    card.style.setProperty("--glow", color);
    card.classList.remove("glow"); void card.offsetWidth; card.classList.add("glow");

    if (!pts) return;
    bubbleTrail(p);

    // big banner + flash for the rarer half of the tiers; extra sparkle for the rarest
    const rank = KSS_TIER_ORDER.indexOf(r.tier);
    const top = r.tier === KSS_TIER_ORDER[KSS_TIER_ORDER.length - 1];
    if (rank >= Math.floor(KSS_TIER_ORDER.length / 2)) {
      const banner = document.createElement("div");
      banner.className = "fx-banner" + (top ? " top" : "");
      banner.style.left = lanePct(p) + "%";
      banner.style.color = color;
      banner.textContent = t.name.toUpperCase() + "!";
      // shrink long tier names so the banner stays inside this player's half of the screen
      banner.style.fontSize = `min(${top ? 4.4 : 3.4}rem, ${(64 / (t.name.length + 1)).toFixed(2)}vw)`;
      fxLayer.appendChild(banner);
      setTimeout(() => banner.remove(), 2600);

      const flash = document.createElement("div");
      flash.className = "fx-flash";
      flash.style.background = `radial-gradient(circle at 50% 40%, ${color}, transparent 70%)`;
      $("sea" + n).appendChild(flash);
      setTimeout(() => flash.remove(), 1400);
    }
    if (top) {
      const diver = $("d" + n);
      diver.classList.remove("shake"); void diver.offsetWidth; diver.classList.add("shake");
      for (let i = 0; i < 18; i++) {   // golden sparkles
        const sp = document.createElement("span");
        sp.className = "fx-spark";
        sp.style.left = lanePct(p) + "%";
        sp.style.top = "30%";
        sp.style.setProperty("--dx", rand(-220, 220) + "px");
        sp.style.setProperty("--dy", rand(-160, 160) + "px");
        sp.style.background = color;
        fxLayer.appendChild(sp);
        setTimeout(() => sp.remove(), 1300);
      }
    }
  }

  function render(force) {
    const g = S.game || { phase: "lobby" };
    const names = S.names || {};
    const total = g.total || cfg.promptsPerGame;
    const nm = (p) => names[p] || (p === "p1" ? "Player 1" : "Player 2");
    const res = (p, i) => S.res && S.res[p] && S.res[p]["q" + i];

    // splash for lobby / final
    if (g.phase === "lobby") {
      $("splash").classList.remove("hidden");
      $("splashBody").innerHTML = `<div class="eyebrow">Holiday Pep Rally</div><h1>${$("logo").innerHTML}</h1>
        <div class="vs"><b>${esc(nm("p1"))}</b> vs <b style="color:var(--accent-2)">${esc(nm("p2"))}</b></div>
        <p class="muted" style="font-size:1.3rem">${total} prompts · ${cfg.secondsPerPrompt} seconds each · rarer answers dive deeper</p>`;
    } else if (g.phase === "final") {
      const t1 = KSSUI.total(S.res && S.res.p1, total), t2 = KSSUI.total(S.res && S.res.p2, total);
      const m = (t) => KSSUI.fmtDepth(t * cfg.metersPerPoint);
      const winner = t1 === t2 ? "It’s a tie!" : `🏆 ${esc(t1 > t2 ? nm("p1") : nm("p2"))} dives deepest!`;
      $("splash").classList.remove("hidden");
      $("splashBody").innerHTML = `<div class="eyebrow">Final depth</div><h1>${winner}</h1>
        <div class="vs"><b>${esc(nm("p1"))}</b> ${m(t1)} · ${t1} pts</div>
        <div class="vs"><b style="color:var(--accent-2)">${esc(nm("p2"))}</b> ${m(t2)} · ${t2} pts</div>`;
    } else $("splash").classList.add("hidden");

    const active = g.phase === "prompt" || g.phase === "reveal";
    $("count").textContent = active ? `Prompt ${g.index + 1} of ${total}` : "";
    $("prompt").textContent = active ? g.prompt : "";
    $("card").style.visibility = active ? "visible" : "hidden";

    // Depth counts finished prompts, plus this prompt's answer as soon as the audience may
    // see it: the moment it locks in (live answers on) or at time's up (live answers off).
    const upto = g.phase === "final" ? total : !active ? 0 : g.index;
    const depth = {}, newKey = {};
    for (const p of ["p1", "p2"]) {
      let pts = KSSUI.total(S.res && S.res[p], upto);
      const r = active ? res(p, g.index) : null;
      const visible = r && (g.phase === "reveal" || g.live);
      if (visible) pts += r.points || 0;
      depth[p] = pts * cfg.metersPerPoint;
      newKey[p] = visible ? `${g.index}:${r.tier}:${r.points}` : null;
    }

    ["p1", "p2"].forEach((p, k) => {
      const n = k + 1;
      $("name" + n).textContent = nm(p);
      if (firstRender || depth[p] < shownDepth[p]) {   // jump straight there (page load / new game)
        countRun[p]++;
        shownDepth[p] = depth[p];
        $("depth" + n).textContent = KSSUI.fmtDepth(depth[p]);
        $("t" + n).textContent = `${nm(p)} · ${KSSUI.fmtDepth(depth[p])}`;
      } else if (depth[p] !== shownDepth[p]) countUp(p, depth[p]);
      else $("t" + n).textContent = `${nm(p)} · ${KSSUI.fmtDepth(depth[p])}`;
      let html = "";
      if (active) {
        const r = res(p, g.index);
        const showAns = g.phase === "reveal" || g.live;
        const ty = S.typing && S.typing[p];
        const typed = g.phase === "prompt" && g.live && ty && ty.q === g.index ? ty.text : "";
        if (!r && typed) html = `<div class="ans typing">${esc(typed)}<span class="caret"></span></div><div class="sub">typing…</div>`;
        else if (!r) html = `<div class="ans muted"><span class="dots">Thinking</span></div>`;
        else if (!showAns) html = `<div class="ans">🔒 Locked in</div><div class="sub">Answer revealed when time is up</div>`;
        else if (r.tier) {
          const t = TIERS[r.tier];
          html = `<div class="ans">“${esc(r.answer)}”</div>
                  <div><span class="badge" style="background:${t.color}">${t.name.toUpperCase()}</span>
                  <span class="sub">+${r.points} pts · dive ${(r.points * cfg.metersPerPoint).toLocaleString()}m</span></div>`;
        } else html = `<div class="ans muted">${r.raw ? `“${esc(r.raw)}” — no match` : "No answer"}</div><div class="sub">+0 pts</div>`;
      }
      if (html !== prevCard[p]) {
        const el = $("ans" + n);
        el.innerHTML = html;
        el.classList.remove("pop"); void el.offsetWidth;
        if (html.includes("badge") || html.includes("Locked")) el.classList.add("pop");
        prevCard[p] = html;
      }
    });

    // ocean scale: grows as the divers go deeper
    const deepest = Math.max(depth.p1, depth.p2);
    const want = Math.max(2000, Math.ceil((deepest * 1.25) / 1000) * 1000);
    if (want !== scale || force || !$("ruler").childElementCount) {
      scale = want;
      const step = scale <= 2000 ? 250 : scale <= 4000 ? 500 : 1000;
      let ticks = "";
      for (let m = 0; m <= scale; m += step)
        ticks += `<div class="tick" style="top:${(m / scale) * 100}%"><span>${m ? "-" + m.toLocaleString() + "m" : "Surface"}</span></div>`;
      $("ruler").innerHTML = ticks;
    }
    const h = $("ocean").clientHeight - 80; // leave room for the diver itself
    ["p1", "p2"].forEach((p, k) => {
      $("d" + (k + 1)).style.transform = `translate(-50%, ${Math.max(0, (depth[p] / scale) * h)}px)`;
      $("sea" + (k + 1)).style.backgroundColor = waterAt(depth[p]);
      // a new answer just became visible: fall + effects
      if (newKey[p] && newKey[p] !== shownKey[p] && !firstRender) celebrate(p, res(p, g.index));
      shownKey[p] = newKey[p];
    });
    if (S.game) firstRender = false;   // don't replay effects for answers that were already in
    tick();
  }

  function tick() {
    const g = S.game;
    const secs = KSSUI.secondsLeft(g, db);
    const on = g && g.phase === "prompt";
    $("timer").textContent = on ? secs : g && g.phase === "reveal" ? "TIME" : "";
    $("timer").classList.toggle("low", on && secs <= 10);
  }
  setInterval(tick, 250);
  db.on("", (root) => { S = root || {}; render(); });
  window.addEventListener("resize", () => render(true));
};
