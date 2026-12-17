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
  let firstRender = true;
  const shownKey = { p1: null, p2: null };   // which answer each diver has already "fallen" for
  const tagName = { p1: "", p2: "" };

  // ---------- effects ----------
  const fxLayer = document.createElement("div");
  fxLayer.className = "fx-layer";
  $("ocean").appendChild(fxLayer);
  const rand = (a, b) => a + Math.random() * (b - a);
  const lanePct = (p) => (p === "p1" ? 25 : 75);

  // ---------- dive animation ----------
  // Each diver eases from its old depth to its new one. Everything on screen (depth numbers,
  // camera, scales, water colour, mini map) is drawn from these animated depths every frame.
  const anim = { p1: { from: 0, to: 0, t0: 0, dur: 1 }, p2: { from: 0, to: 0, t0: 0, dur: 1 } };
  function setTarget(p, to, instant) {
    const now = performance.now(), from = instant ? to : curDepth(p, now);
    const dur = instant ? 1 : Math.min(4500, 1500 + Math.abs(to - from) * 2.5);
    anim[p] = { from, to, t0: now, dur };
  }
  function curDepth(p, now) {
    const a = anim[p], t = Math.min(1, Math.max(0, (now - a.t0) / a.dur));
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // ease in-out
    return a.from + (a.to - a.from) * e;
  }

  // ---------- camera ----------
  // Under SHARE_UNDER metres apart: one shared view, centred between the divers and zoomed to fit
  // both. Further apart: each lane has its own camera with its diver fixed in the middle.
  const LANE_VIEW_M = 30;      // metres of ocean shown when each diver has its own camera
  const PAD_M = 12;            // room above and below the divers in the shared view
  const SHARE_UNDER = 100;     // metres apart where the view splits
  const BLEND_M = 20;          // shared -> split blends over this many metres around SHARE_UNDER
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ocean = $("ocean");
  const rulerC = $("ruler");
  const mkRuler = (cls) => { const r = document.createElement("div"); r.className = "ruler " + cls; ocean.prepend(r); return r; };
  const rulerL = mkRuler("side left"), rulerR = mkRuler("side right");
  const mini = document.createElement("div");
  mini.className = "minimap hidden";
  mini.innerHTML = `<div class="mm-title">Depth map</div><div class="mm-lbl">Surface</div><div class="mm-track"><div class="mm-water"></div>
    <div class="mm-win p1"></div><div class="mm-win p2"></div><div class="mm-dot p1"></div><div class="mm-dot p2"></div></div>
    <div class="mm-lbl mm-max"></div>`;
  ocean.appendChild(mini);

  // scenery: each lane's sea is a window into its own stretch of ocean
  const lanes = [1, 2].map((n) => {
    const sea = $("sea" + n);
    sea.innerHTML = `<div class="sky"></div><div class="rays"></div><div class="snow"></div>
      <div class="lane-world l${n}"><div class="wall ${n === 1 ? "left" : "right"}"></div><div class="life"></div></div>`;
    const q = (c) => sea.querySelector(c);
    return { n, sky: q(".sky"), rays: q(".rays"), snow: q(".snow"), wall: q(".wall"), life: q(".life"), fish: new Map() };
  });
  const last = {};
  const setIf = (key, el, prop, val) => { if (last[key] !== val) { last[key] = val; prop === "text" ? (el.textContent = val) : (el.style[prop] = val); } };

  // sea life, placed deterministically in 14 m bands so it's always in the same spot for a given depth
  const BAND_M = 14;
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const CREATURES = [
    [0,    ["🐠", "🐟", "🐡", "🐠", "🐟"]],
    [80,   ["🐟", "🐠", "🐢", "🪼", "🐟", "🦑"]],
    [300,  ["🦑", "🪼", "🐙", "🦈", "🐟", "🐋"]],
    [1000, ["🪼", "🦐", "🦑", "🪼", "🐙"]],
  ];
  function creature(band, n) {
    const r = rng(band * 7919 + n * 104729);
    if (r() > 0.55) return null;
    const m = band * BAND_M + r() * BAND_M;
    if (m < 4) return null;
    const pool = CREATURES.filter(([from]) => m >= from).pop()[1];
    return { m, icon: pool[Math.floor(r() * pool.length)], x: 10 + r() * 80, size: 1.6 + r() * 1.8,
             dur: 4 + r() * 6, delay: -r() * 10, dir: r() < 0.5 ? -1 : 1, glow: m > 900 };
  }
  function drawLife(L, topM, botM, pxPerM) {
    const b0 = Math.max(0, Math.floor(topM / BAND_M) - 1), b1 = Math.ceil(botM / BAND_M) + 1;
    if (b1 - b0 > 400) return;   // only while zoomed in enough for it to matter
    for (const [b, f] of L.fish) if (b < b0 || b > b1) { f.el.remove(); L.fish.delete(b); }
    for (let b = b0; b <= b1; b++) {
      if (!L.fish.has(b)) {
        const c = creature(b, L.n);
        let el = null;
        if (c) {
          el = document.createElement("div");
          el.className = "fish" + (c.glow ? " glow" : "");
          el.style.left = c.x + "%";
          el.style.fontSize = c.size + "rem";
          el.innerHTML = `<span style="animation-duration:${c.dur}s;animation-delay:${c.delay}s;--flip:${c.dir}">${c.icon}</span>`;
          L.life.appendChild(el);
        }
        L.fish.set(b, { el: el || { remove() {}, style: {} }, m: c ? c.m : 0, real: !!c });
      }
      const f = L.fish.get(b);
      if (f.real) f.el.style.transform = `translateY(${((f.m - topM) * pxPerM).toFixed(1)}px)`;
    }
  }

  function drawRuler(el, key, top, view, pxPerM, show) {
    setIf(key + "d", el, "display", show ? "" : "none");
    if (!show) return;
    const minor = view <= 40 ? 5 : view <= 90 ? 10 : 25;
    const first = Math.floor(top / minor) * minor, want = [];
    for (let m = Math.max(0, first); m <= top + view + minor; m += minor) want.push(m);
    while (el.childElementCount < want.length) {
      const t = document.createElement("div"); t.className = "tick"; t.innerHTML = "<span></span>"; el.appendChild(t);
    }
    [...el.children].forEach((t, i) => {
      const m = want[i];
      if (m === undefined) { t.style.display = "none"; return; }
      t.style.display = "";
      t.style.transform = `translateY(${((m - top) * pxPerM).toFixed(1)}px)`;
      const major = m % (minor * 2) === 0;
      t.classList.toggle("minor", !major);
      t.firstChild.textContent = !major ? "" : m ? `-${m.toLocaleString()}m` : "Surface";
    });
  }

  function niceMax(m) {
    const steps = [100, 200, 250, 500, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 7000, 8000, 10000];
    return steps.find((x) => x >= m) || Math.ceil(m / 1000) * 1000;
  }

  function frame(now) {
    const d = { p1: curDepth("p1", now), p2: curDepth("p2", now) };
    const H = ocean.clientHeight;
    if (!H) return;
    const gap = Math.abs(d.p1 - d.p2), mid = (d.p1 + d.p2) / 2;
    const split = clamp((gap - (SHARE_UNDER - BLEND_M / 2)) / BLEND_M, 0, 1);
    const sharedView = Math.max(LANE_VIEW_M, gap + PAD_M * 2);
    const view = sharedView + (LANE_VIEW_M - sharedView) * split;
    // leave room for the diver drawing: its icon is centred on its depth, its name tag hangs below
    const ICON_HALF = 26, BELOW = 52;
    const pxPerM = (H - ICON_HALF - BELOW) / view;
    const yOf = (m, top) => ICON_HALF + (m - top) * pxPerM;   // ocean y of a depth
    const camTop = {};
    for (const p of ["p1", "p2"]) camTop[p] = mid + (d[p] - mid) * split - view / 2;
    const oceanTop = ocean.getBoundingClientRect().top;

    ["p1", "p2"].forEach((p, k) => {
      const n = k + 1, m = Math.round(d[p]), L = lanes[k];
      setIf("dl" + n, $("depth" + n), "text", KSSUI.fmtDepth(m));
      setIf("tg" + n, $("t" + n), "text", `${tagName[p]} · ${KSSUI.fmtDepth(m)}`);
      setIf("dv" + n, $("d" + n), "transform", `translate(-50%, ${(yOf(d[p], camTop[p]) - ICON_HALF).toFixed(1)}px)`);

      // what this lane's sea shows: depth at the top and bottom of the whole screen
      const topM = camTop[p] - (oceanTop + ICON_HALF) / pxPerM, botM = topM + innerHeight / pxPerM;
      const grad = `linear-gradient(180deg, ${waterAt(Math.max(0, topM - 20))} 0%, ${waterAt(Math.max(0, (topM + botM) / 2 + 40))} 55%, ${waterAt(Math.max(0, botM + 140))} 100%)`;
      setIf("sea" + n, $("sea" + n), "backgroundImage", grad);
      const surfaceY = -topM * pxPerM;   // screen y of the ocean surface
      setIf("sky" + n, L.sky, "display", surfaceY > -40 ? "" : "none");
      if (surfaceY > -40) setIf("skyt" + n, L.sky, "transform", `translateY(${(surfaceY - innerHeight).toFixed(1)}px)`);
      setIf("ray" + n, L.rays, "opacity", clamp(1 - d[p] / 150, 0, 1).toFixed(2));
      setIf("sn" + n, L.snow, "backgroundPosition", `0 ${(-(topM * pxPerM) % 240).toFixed(1)}px`);
      // trench walls close in as the diver goes deeper
      setIf("ww" + n, L.wall, "width", `${(clamp((d[p] - 40) / 500, 0, 1) * 16).toFixed(2)}%`);
      setIf("wp" + n, L.wall, "backgroundPosition", `0 ${(-(topM * pxPerM) % 320).toFixed(1)}px`);
      drawLife(L, topM, botM, pxPerM);
    });

    const splitView = split > 0;
    const rTop = (p) => camTop[p] - ICON_HALF / pxPerM;   // depth at the ocean's top edge
    const rView = H / pxPerM;
    drawRuler(rulerC, "rc", rTop("p1"), rView, pxPerM, !splitView);
    drawRuler(rulerL, "rl", rTop("p1"), rView, pxPerM, splitView);
    drawRuler(rulerR, "rr", rTop("p2"), rView, pxPerM, splitView);

    // depth map: only while the two cameras are apart
    mini.classList.toggle("hidden", !splitView);
    if (splitView) {
      const max = niceMax(Math.max(d.p1, d.p2, anim.p1.to, anim.p2.to) * 1.15);
      setIf("mmx", mini.querySelector(".mm-max"), "text", `-${max.toLocaleString()}m`);
      const stops = [0, 0.25, 0.5, 0.75, 1].map((f) => `${waterAt(max * f)} ${f * 100}%`).join(",");
      setIf("mmw", mini.querySelector(".mm-water"), "background", `linear-gradient(180deg, ${stops})`);
      for (const p of ["p1", "p2"]) {
        const pct = (v) => `${clamp((v / max) * 100, 0, 100).toFixed(2)}%`;
        setIf("mmd" + p, mini.querySelector(".mm-dot." + p), "top", pct(d[p]));
        setIf("mmwt" + p, mini.querySelector(".mm-win." + p), "top", pct(Math.max(0, camTop[p])));
        setIf("mmwh" + p, mini.querySelector(".mm-win." + p), "height", `max(3px, ${((view / max) * 100).toFixed(2)}%)`);
      }
    }
  }
  (function loop(now) { frame(now); requestAnimationFrame(loop); })(performance.now());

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
      if (++ticks > Math.max(16, anim[p].dur / 130)) clearInterval(iv);
    }, 130);
  }

  function celebrate(p, r) {
    const n = p === "p1" ? 1 : 2;
    const t = r && r.tier ? KSSUI.tier(r.tier) : null;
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
      flash.style.background = `radial-gradient(circle at ${lanePct(p)}% 50%, ${color}, transparent 45%)`;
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
      $("splashBody").innerHTML = `<div class="eyebrow">KSS Winter Sendoff</div><h1>${$("logo").innerHTML}</h1>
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
      tagName[p] = nm(p);
      // jump straight there on page load / new game; otherwise dive smoothly
      if (firstRender || depth[p] < anim[p].to) setTarget(p, depth[p], true);
      else if (depth[p] !== anim[p].to) setTarget(p, depth[p], false);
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
          const t = KSSUI.tier(r.tier);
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

    ["p1", "p2"].forEach((p) => {
      // a new answer just became visible: fall + effects
      if (newKey[p] && newKey[p] !== shownKey[p] && !firstRender) celebrate(p, res(p, g.index));
      shownKey[p] = newKey[p];
    });
    frame(performance.now());
    if (S.game) firstRender = false;   // don't replay effects for answers that were already in
    tick();
  }

  function tick() {
    const g = S.game;
    const secs = KSSUI.secondsLeft(g, db);
    const on = g && g.phase === "prompt";
    $("timer").textContent = on ? secs : g && g.phase === "reveal" ? "TIME" : "";
    $("timer").classList.toggle("low", on && secs <= 10);
    frame(performance.now());
  }
  setInterval(tick, 250);
  db.on("", (root) => { S = root || {}; render(); });
  window.addEventListener("resize", () => render(true));
};
