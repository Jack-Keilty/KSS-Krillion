// Projector view: what the audience sees. Display only, no controls.
// Laid out like the concept art: a fixed 1280×960 pixel-art stage that is scaled to fit the screen.
// Each player has a lane of ocean that scrolls with their depth; the middle shows both divers on
// the depth map, tethered by a chain.
window.KSSViews.projector = async function () {
  const cfg = KSS_CONFIG, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  KSSUI.fitStage($("stage"), 1280, 960);
  $("title").textContent = cfg.title;

  const PLAYERS = ["p1", "p2"];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (m) => (Math.round(m / 10) * 10).toLocaleString("en-US") + "m";
  const lanes = {
    p1: KSSLane.create($("lane1"), { side: "left", krill: "assets/krill-p1.png" }),
    p2: KSSLane.create($("lane2"), { side: "right", krill: "assets/krill-p2.png" }),
  };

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
      const n = k + 1, L = lanes[p];
      L.frame(now);
      // the depth map's grabber arms cover 0–7,000 m
      const arm = Math.round(clamp(L.depth(now), 0, 7000) * 0.022) * 4;
      setIf("a" + n, $("arm" + n), "transform", `translateY(${arm}px)`);
      if (last["c" + n] !== arm) { last["c" + n] = arm; $("chain" + n).setAttribute("d", chain(arm, n === 2)); }
    });
  }
  (function loop(now) { frame(now); requestAnimationFrame(loop); })(performance.now());

  function celebrate(p, r) {
    const n = p === "p1" ? 1 : 2;
    const btn = $("btn" + n);
    btn.classList.remove("press"); void btn.offsetWidth; btn.classList.add("press");
    lanes[p].celebrate(r);
  }

  let playedIntro;   // undefined until the first render

  // ---------- render ----------
  function render() {
    const g = S.game || { phase: "lobby" };
    const names = S.names || {};
    const total = g.total || cfg.promptsPerGame;
    const nm = (p) => names[p] || (p === "p1" ? "Player 1" : "Player 2");
    const res = (p, i) => S.res && S.res[p] && S.res[p]["q" + i];
    const active = g.phase === "prompt" || g.phase === "reveal";
    const pc = (p) => `<b class="${p}">${esc(nm(p))}</b>`;

    // The intro: plays once when the host presses Play intro (a projector that opens later
    // skips it), then the lobby shows the game screen instead of the title.
    if (g.phase !== "lobby") KSSUI.introStop();
    else if (g.intro && g.intro !== playedIntro) {
      if (playedIntro !== undefined || db.now() - g.intro < 2000)
        KSSUI.intro({ eyebrow: "KSS Winter Sendoff", title: cfg.title, p1: nm("p1"), p2: nm("p2"), total, secs: cfg.secondsPerPrompt });
    }
    playedIntro = g.intro || null;

    // splash for lobby / final
    if (g.phase === "lobby" && !g.intro) {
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
      visible[p] = !!(r && (g.phase === "reveal" || (g.live && !g.hold)));
      if (visible[p]) pts += r.points || 0;
      depth[p] = pts * cfg.metersPerPoint;
      newKey[p] = visible[p] ? `${g.index}:${r.tier}:${r.points}` : null;
    }

    // the prompt, once across the top
    const promptText = active ? g.prompt : g.phase === "final" ? "Dive over!"
      : g.intro ? "Get ready! The first prompt is coming up…" : "Waiting for the host to start…";
    const qEl = $("prompt");
    if (qEl.textContent !== promptText) {
      qEl.textContent = promptText;
      qEl.classList.toggle("long", promptText.length > 60);
      const h = $("qhead"); h.classList.remove("qhead-in"); void h.offsetWidth; h.classList.add("qhead-in");
    }
    setHtml("qnum", active ? `PROMPT ${g.index + 1}/${total}` : "");

    PLAYERS.forEach((p, k) => {
      const n = k + 1, r = active ? res(p, g.index) : null;
      setHtml("name" + n, esc(nm(p)));

      // progress pips: answered prompts take their tier's colour
      let pips = "";
      for (let i = 0; i < total; i++) {
        const ri = res(p, i);
        const shown = i < upto || (active && i === g.index && visible[p]);
        pips += KSSUI.pip(shown ? ri || {} : null, active && i === g.index);
      }
      setHtml("pips" + n, pips);


      // answer box: live typing, then the locked-in answer
      let box = "";
      if (active) {
        const showAns = g.phase === "reveal" || (g.live && !g.hold);
        const ty = S.typing && S.typing[p];
        const typed = g.phase === "prompt" && g.live && !g.hold && ty && ty.q === g.index ? ty.text : "";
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
      lanes[p].showResult(visible[p] ? r : null);

      // jump straight there on page load / new game; otherwise dive smoothly
      const L = lanes[p];
      if (firstRender || depth[p] < L.target) L.setTarget(depth[p], true);
      else if (depth[p] !== L.target) L.setTarget(depth[p], false);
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
  // ---------- audience game: QR code screen with a player counter, and the winner ----------
  let qrEl = null, qrLink = "", winEl = null, winKey = null;
  function renderAud(a) {
    a = a || {};
    const showQr = !!a.qr && !a.reveal;
    if (showQr && !qrEl) {
      qrEl = document.createElement("div");
      qrEl.className = "aud-qr";
      qrEl.innerHTML = `<div class="px-panel">
        <div class="eyebrow">Audience challenge</div>
        <h1>Play along on your phone!</h1>
        <div class="aud-qr-row">
          <div class="qr" id="projQr"></div>
          <div class="aud-qr-side">
            <p>Scan the code, type your name, and dive. Deepest diver wins!</p>
            <div class="aqr-num"><b id="audOn">0</b><span>/ <i id="audMax">96</i></span></div>
            <div class="aqr-lbl" id="audLbl">divers in the water</div>
            <div class="aud-meter"><i id="audBar"></i></div>
          </div>
        </div>
        <div class="aud-qr-link" id="audLink"></div>
      </div>`;
      $("stage").appendChild(qrEl);
      KSSUI.wipeIn(qrEl);
      qrLink = "";
    }
    if (!showQr && qrEl) { KSSUI.wipeOut(qrEl); qrEl = null; }
    if (qrEl) {
      if (a.link && a.link !== qrLink) { qrLink = a.link; KSSAudFx.qr($("projQr"), a.link); $("audLink").textContent = a.link.replace(/^https?:\/\//, ""); }
      const max = a.max || 96, on = Math.min(a.online || 0, max);
      $("audOn").textContent = on;
      $("audMax").textContent = max;
      $("audLbl").textContent = on >= max ? "The room is full!" : on === 1 ? "diver in the water" : "divers in the water";
      $("audBar").style.width = (100 * on / max) + "%";
      qrEl.classList.toggle("full", on >= max);
    }
    const key = a.reveal ? a.reveal.name + ":" + a.reveal.at : null;
    if (key !== winKey) {
      winKey = key;
      if (winEl) { KSSUI.wipeOut(winEl); winEl = null; }
      if (a.reveal) winEl = KSSAudFx.win(document.body, `<div class="eyebrow">Audience champion</div>
        <h1>${KSSUI.esc(a.reveal.name)}</h1>
        <p>${a.reveal.score} points · ${(a.reveal.score * cfg.metersPerPoint).toLocaleString()}m deep</p>`);
    }
  }
  db.on("", (root) => { S = root || {}; render(); renderAud(S.aud); });
};
