// Projector view: what the audience sees. Display only, no controls.
// Laid out like the concept art: a fixed 1280×960 pixel-art stage that is scaled to fit the screen.
// Each player has a lane of ocean that scrolls with their depth; the middle shows both divers on
// the depth map, tethered by a chain.
window.KSSViews.projector = async function () {
  const cfg = KSS_CONFIG, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  KSSUI.fitStage($("stage"), 1280, 960);
  $("title").textContent = cfg.title;

  const PX_PER_M = 0.4;      // lane scroll: 0.4 px of artwork per metre (the ocean art covers 0–7,000 m)
  const MAX_M = 7000;
  const PLAYERS = ["p1", "p2"];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (m) => (Math.round(m / 10) * 10).toLocaleString("en-US") + "m";
  const rand = (a, b) => a + Math.random() * (b - a);

  // depth scales: built once, then slid up and down with the lane
  for (const n of [1, 2]) {
    let ticks = "", labels = "";
    for (let m = 0; m <= MAX_M; m += 100) {
      const major = m % 500 === 0, y = m * PX_PER_M, w = major ? 20 : 8;
      ticks += `M0 ${y}h${w}v4h-${w}z`;
      if (major) labels += `<div class="rl" style="top:${y - 11}px">${m.toLocaleString("en-US")}</div>`;
    }
    const h = MAX_M * PX_PER_M + 4;
    $("rail" + n).innerHTML = `<svg width="24" height="${h}" viewBox="0 0 24 ${h}" aria-hidden="true"><path d="${ticks}" fill="#9fb6cc"/></svg>${labels}`;
  }

  let db;
  try { db = await kssConnect("projector"); }
  catch (e) {
    $("splash").classList.remove("hidden");
    $("splashBody").innerHTML = "<h2>Couldn’t load the game’s connection code.</h2><p>Is this computer online?</p>";
    return;
  }
  // big notice while we can't reach the host page (otherwise the screen would just look frozen)
  if (db.onStatus) {
    const note = document.createElement("div");
    note.className = "conn-note";
    note.innerHTML = `<div class="px-panel"><span class="big">📡</span><span class="dots">Connecting to the host</span>
      <small>Open the Host page on the host computer. Same link, same <b>&room=</b> if you used one.</small></div>`;
    document.body.appendChild(note);
    db.onStatus((s) => note.classList.toggle("hidden", s === "connected"));
  }

  let S = {};
  let firstRender = true;
  const shownKey = { p1: null, p2: null };   // which answer each diver has already "fallen" for
  const lastHtml = {};
  const setHtml = (id, html) => { if (lastHtml[id] !== html) { lastHtml[id] = html; $(id).innerHTML = html; } };

  // ---------- dive animation ----------
  const anim = { p1: { from: 0, to: 0, t0: 0, dur: 1 }, p2: { from: 0, to: 0, t0: 0, dur: 1 } };
  function setTarget(p, to, instant) {
    const now = performance.now(), from = instant ? to : curDepth(p, now);
    const dur = instant ? 1 : Math.min(3200, 1200 + Math.abs(to - from) * 1.6);
    anim[p] = { from, to, t0: now, dur };
  }
  function curDepth(p, now) {
    const a = anim[p], t = Math.min(1, Math.max(0, (now - a.t0) / a.dur));
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // ease in-out
    return a.from + (a.to - a.from) * e;
  }

  // the dotted chain from each lane's krill to its grabber on the depth map
  function chain(arm, right) {
    const y = 136 + arm, pts = [[372, 500], [444, 500], [584, y]];
    let out = "";
    for (let i = 0; i < 2; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
      for (let j = 0; j < n; j++) {
        const x = Math.round((x0 + (x1 - x0) * j / n) / 4) * 4, yy = Math.round((y0 + (y1 - y0) * j / n) / 4) * 4;
        out += "M" + (right ? 1276 - x : x) + " " + yy + "h4v4h-4z";
      }
    }
    return out;
  }

  const last = {};
  const setIf = (key, el, prop, val) => { if (last[key] !== val) { last[key] = val; prop === "text" ? (el.textContent = val) : (el.style[prop] = val); } };
  function frame(now) {
    PLAYERS.forEach((p, k) => {
      const n = k + 1, d = curDepth(p, now), dc = clamp(d, 0, MAX_M);
      const y = Math.round(-dc * PX_PER_M);
      setIf("s" + n, $("scroll" + n), "transform", `translateY(${y}px)`);
      setIf("r" + n, $("rail" + n), "transform", `translateY(${y}px)`);
      setIf("t" + n, $("dtag" + n), "text", fmt(d));
      const arm = Math.round(dc * 0.022) * 4;
      setIf("a" + n, $("arm" + n), "transform", `translateY(${arm}px)`);
      if (last["c" + n] !== arm) { last["c" + n] = arm; $("chain" + n).setAttribute("d", chain(arm, n === 2)); }
      const a = anim[p], diving = now < a.t0 + a.dur && a.to > a.from;
      if (last["dv" + n] !== diving) { last["dv" + n] = diving; $("krill" + n).classList.toggle("diving", diving); }
    });
  }
  (function loop(now) { frame(now); requestAnimationFrame(loop); })(performance.now());

  // ---------- effects ----------
  // where each krill sits inside its lane (lane 2's scene is mirrored)
  const krillAt = { p1: [264, 272], p2: [176, 272] };
  function bubbleTrail(p) {
    const n = p === "p1" ? 1 : 2, fx = $("fx" + n), [kx, ky] = krillAt[p];
    let ticks = 0;
    const iv = setInterval(() => {
      for (let i = 0; i < 3; i++) {
        const b = document.createElement("span");
        b.className = "fx-bub";
        const size = [8, 12, 16][Math.floor(Math.random() * 3)];
        b.style.width = b.style.height = size + "px";
        b.style.left = Math.round((kx + rand(-50, 40)) / 4) * 4 + "px";
        b.style.top = Math.round((ky + rand(-10, 30)) / 4) * 4 + "px";
        b.style.setProperty("--dx", Math.round(rand(-24, 24) / 4) * 4 + "px");
        b.style.animationDuration = rand(1.2, 2) + "s";
        fx.appendChild(b);
        setTimeout(() => b.remove(), 2100);
      }
      if (++ticks > Math.max(12, anim[p].dur / 130)) clearInterval(iv);
    }, 130);
  }

  function celebrate(p, r) {
    const n = p === "p1" ? 1 : 2;
    const t = r && r.tier ? KSSUI.tier(r.tier) : null;
    const color = t ? t.color : "#94a3b8";   // grey for no match / no answer
    const pts = r ? r.points || 0 : 0;
    const tb = $("tier" + n);
    tb.classList.remove("pop"); void tb.offsetWidth; tb.classList.add("pop");
    const btn = $("btn" + n);
    btn.classList.remove("press"); void btn.offsetWidth; btn.classList.add("press");
    if (!pts) return;
    bubbleTrail(p);

    // big banner + flash for the rarer half of the tiers; extra sparkle for the rarest
    const rank = KSS_TIER_ORDER.indexOf(r.tier);
    const top = r.tier === KSS_TIER_ORDER[KSS_TIER_ORDER.length - 1];
    const fx = $("fx" + n), [kx, ky] = krillAt[p];
    if (rank >= Math.floor(KSS_TIER_ORDER.length / 2)) {
      const banner = document.createElement("div");
      banner.className = "fx-banner" + (top ? " top" : "");
      banner.style.left = kx + "px";
      banner.style.color = color;
      banner.textContent = t.name.toUpperCase() + "!";
      // shrink long tier names so the banner stays inside the lane
      banner.style.fontSize = Math.min(top ? 76 : 64, Math.floor(700 / (t.name.length + 1))) + "px";
      fx.appendChild(banner);
      setTimeout(() => banner.remove(), 2600);

      const flash = document.createElement("div");
      flash.className = "fx-flash";
      flash.style.background = `radial-gradient(circle at ${kx}px ${ky}px, ${color}, transparent 70%)`;
      fx.appendChild(flash);
      setTimeout(() => flash.remove(), 1400);
    }
    if (top) {
      const k = $("krill" + n);
      k.classList.remove("shake"); void k.offsetWidth; k.classList.add("shake");
      for (let i = 0; i < 20; i++) {   // sparkles
        const sp = document.createElement("span");
        sp.className = "fx-spark";
        sp.style.left = kx + "px";
        sp.style.top = ky + "px";
        sp.style.setProperty("--dx", Math.round(rand(-180, 180) / 4) * 4 + "px");
        sp.style.setProperty("--dy", Math.round(rand(-200, 160) / 4) * 4 + "px");
        sp.style.background = color;
        fx.appendChild(sp);
        setTimeout(() => sp.remove(), 1300);
      }
    }
  }

  // ---------- render ----------
  function render() {
    const g = S.game || { phase: "lobby" };
    const names = S.names || {};
    const total = g.total || cfg.promptsPerGame;
    const nm = (p) => names[p] || (p === "p1" ? "Player 1" : "Player 2");
    const res = (p, i) => S.res && S.res[p] && S.res[p]["q" + i];
    const active = g.phase === "prompt" || g.phase === "reveal";
    const pc = (p) => `<b class="${p}">${esc(nm(p))}</b>`;

    // splash for lobby / final
    if (g.phase === "lobby") {
      $("splash").classList.remove("hidden");
      setHtml("splashBody", `<div class="eyebrow">KSS Winter Sendoff</div><h1>${esc(cfg.title)}</h1>
        <div class="vs">${pc("p1")} <span>vs</span> ${pc("p2")}</div>
        <p>${total} prompts · ${cfg.secondsPerPrompt} seconds each · rarer answers dive deeper</p>`);
    } else if (g.phase === "final") {
      const t1 = KSSUI.total(S.res && S.res.p1, total), t2 = KSSUI.total(S.res && S.res.p2, total);
      const m = (t) => fmt(t * cfg.metersPerPoint);
      const winner = t1 === t2 ? "It’s a tie!" : `${pc(t1 > t2 ? "p1" : "p2")} dives deepest!`;
      $("splash").classList.remove("hidden");
      setHtml("splashBody", `<div class="eyebrow">Final depth</div><h1 class="win">🏆 ${winner}</h1>
        <div class="vs small">${pc("p1")} ${m(t1)} · ${t1} pts</div>
        <div class="vs small">${pc("p2")} ${m(t2)} · ${t2} pts</div>`);
    } else $("splash").classList.add("hidden");

    // Depth counts finished prompts, plus this prompt's answer as soon as the audience may
    // see it: the moment it locks in (live answers on) or at time's up (live answers off).
    const upto = g.phase === "final" ? total : !active ? 0 : g.index;
    const depth = {}, newKey = {}, visible = {};
    for (const p of PLAYERS) {
      let pts = KSSUI.total(S.res && S.res[p], upto);
      const r = active ? res(p, g.index) : null;
      visible[p] = !!(r && (g.phase === "reveal" || g.live));
      if (visible[p]) pts += r.points || 0;
      depth[p] = pts * cfg.metersPerPoint;
      newKey[p] = visible[p] ? `${g.index}:${r.tier}:${r.points}` : null;
    }

    PLAYERS.forEach((p, k) => {
      const n = k + 1, r = active ? res(p, g.index) : null;
      setHtml("name" + n, esc(nm(p)));

      // progress pips: answered prompts take their tier's colour
      let pips = "";
      for (let i = 0; i < total; i++) {
        const ri = res(p, i);
        const shown = i < upto || (active && i === g.index && visible[p]);
        if (shown) {
          const c = ri && ri.tier ? KSSUI.tier(ri.tier).color : "#5b6b85";
          pips += `<i style="background:${c};border-color:${c}"></i>`;
        } else pips += `<i class="${active && i === g.index ? "now" : ""}"></i>`;
      }
      setHtml("pips" + n, pips);

      // prompt
      const promptText = active ? g.prompt
        : g.phase === "final" ? `Dive over. Reached ${fmt(depth[p])} with ${KSSUI.total(S.res && S.res[p], total)} points.`
        : "Waiting for the host to start…";
      setHtml("prompt" + n, esc(promptText));

      // answer box: live typing, then the locked-in answer
      let box = "";
      if (active) {
        const showAns = g.phase === "reveal" || g.live;
        const ty = S.typing && S.typing[p];
        const typed = g.phase === "prompt" && g.live && ty && ty.q === g.index ? ty.text : "";
        if (!r && typed) box = `${esc(typed)}<i class="caret"></i>`;
        else if (!r && g.phase === "reveal") box = `<span class="ph">No answer</span>`;
        else if (!r) box = `<span class="ph dots">Thinking</span>`;
        else if (!showAns) box = `🔒 Locked in`;
        else if (r.tier) box = esc(r.answer);
        else box = r.raw ? `<s>${esc(r.raw)}</s>` : `<span class="ph">No answer</span>`;
      } else box = `<span class="ph">${g.phase === "final" ? "" : "Get ready"}</span>`;
      setHtml("box" + n, box);
      setHtml("btn" + n, g.phase === "final" ? "Done" : r ? "Locked" : "Dive");
      $("btn" + n).classList.toggle("down", !!r || g.phase === "final");

      // tier card above the krill
      const tb = $("tier" + n);
      tb.classList.toggle("hidden", !visible[p]);
      if (visible[p]) {
        const t = r.tier ? KSSUI.tier(r.tier) : null;
        const html = t
          ? `<div class="tier-name" style="background:${t.color}">${esc(t.name)}</div>
             <div class="tier-gain">+${r.points} points, ${(r.points * cfg.metersPerPoint).toLocaleString("en-US")}m deeper</div>`
          : `<div class="tier-name" style="background:#94a3b8">${r.raw ? "No match" : "No answer"}</div><div class="tier-gain">+0 points</div>`;
        setHtml("tier" + n, html);
      }

      // jump straight there on page load / new game; otherwise dive smoothly
      if (firstRender || depth[p] < anim[p].to) setTarget(p, depth[p], true);
      else if (depth[p] !== anim[p].to) setTarget(p, depth[p], false);
    });

    PLAYERS.forEach((p) => {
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
    for (const n of [1, 2]) {
      setIf("tm" + n, $("time" + n), "text", on ? String(secs) : g && g.phase === "reveal" ? "0" : "--");
      $("time" + n).classList.toggle("low", !!on && secs <= 10);
    }
  }
  setInterval(tick, 250);
  db.on("", (root) => { S = root || {}; render(); });
};
