// AUDIENCE PLAYER — the single-player game on audience phones (reached only by the join link).
// Same prompts and answer lists as the main game, scored on the phone itself. The phone reports
// its name and total to the Audience Host page after every answer, and gets back the winner reveal.
// Progress is saved on the phone, so a reload or a sleeping screen carries on where it left off.
window.KSSViews.audience = async function () {
  const cfg = KSS_CONFIG, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  const Q = KSS_QUESTIONS.slice(0, cfg.promptsPerGame);
  const N = Q.length;
  const SECS = cfg.secondsPerPrompt;
  const params = new URLSearchParams(location.search);
  // &pid= lets several test players share one browser
  const KEY = "kss-aud-me:" + cfg.peerRoom + (KSS_SYNC === "local" ? ":local" : "") + (params.get("pid") ? ":" + params.get("pid") : "");

  // The stage is 480 wide and as tall as the phone's shape allows, so the ocean fills the screen
  // edge to edge; the prompt, answer box and messages float over it.
  const STAGE_H = Math.round(Math.min(1100, Math.max(800, 480 * innerHeight / Math.max(1, innerWidth))));
  KSSUI.fitStage($("stage"), 480, STAGE_H);
  document.querySelector(".aud-title").textContent = cfg.title;
  const lane = KSSLane.create($("lane"), { side: "left", krill: "assets/krill-p1.png",
    w: 480, h: STAGE_H, ky: Math.round(STAGE_H * 0.66), kx: 284 });
  (function loop(now) { lane.frame(now); requestAnimationFrame(loop); })(performance.now());

  const fresh = (name = "", epoch = null) => ({
    id: Math.random().toString(36).slice(2) + Date.now().toString(36),
    name, epoch, idx: 0, endsAt: 0, answers: [], done: false, started: false, removed: false,
  });
  let me;
  try { me = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!me || !me.id) me = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} };
  save();

  let reveal = null, conn = "connecting", pending = null, advanceT = null, lastSent = "";
  let open = false, waiting = false;   // open: the stage game has started; waiting: named, held until it does
  const total = () => me.answers.reduce((t, a) => t + ((a && a.points) || 0), 0);

  // ---------- talking to the Audience Host ----------
  function report(force) {
    if (!me.name || !net) return;
    const m = { t: "me", name: me.name, epoch: me.epoch, score: total(), answered: me.answers.filter(Boolean).length,
      done: me.done, pips: Array.from({ length: N }, (_, i) => (me.answers[i] ? me.answers[i].tier || "" : null)) };
    const sig = JSON.stringify(m);
    if (force || sig !== lastSent) { lastSent = sig; net.send(m); }
    else net.send({ t: "ping" });
  }
  let net = null;
  net = await KSSAud.client(me.id, {
    onOpen: () => report(true),
    onStatus: (s) => { if (s !== conn) { conn = s; renderConn(); } },
    onMsg: (m) => {
      if (!m || m.t !== "state") return;
      if (me.epoch && m.epoch && m.epoch !== me.epoch) {
        // the host reset the audience game: start again, keeping the name
        clearTimeout(advanceT);
        me = fresh(me.name, m.epoch); save(); reveal = null; pending = null;
        lane.setTarget(0, true); lane.showResult(null);
        render(); report(true); return;
      }
      if (!me.epoch && m.epoch) { me.epoch = m.epoch; save(); }
      if (m.removed !== me.removed) { me.removed = !!m.removed; save(); }
      const o = m.open !== false;
      if (o !== open) { open = o; if (open && waiting) countdown(); }
      const r = JSON.stringify(m.reveal || null);
      if (r !== JSON.stringify(reveal)) { reveal = m.reveal || null; render(); }
      else if (me.removed) render();
    },
  });
  setInterval(() => report(false), 5000);   // check-in, so the host can count who's here

  // Firebase's free plan takes about 100 devices at once. A phone past that can't connect
  // until someone leaves, so after a while say so instead of "Connecting" forever.
  const openedAt = Date.now();
  function renderConn() {
    const long = conn !== "connected" && Date.now() - openedAt > 10000;
    $("conn").innerHTML = conn === "connected"
      ? '<span class="dot on"></span>Connected to the game'
      : long ? '<span class="dot"></span>Can’t reach the game. The room may be full: keep this page open and you’ll join when a spot opens.'
      : '<span class="dot"></span><span class="dots">Connecting to the game</span>';
    $("conn").classList.toggle("warn", long);
  }
  setInterval(() => { if (conn !== "connected") renderConn(); }, 2000);

  // ---------- name ----------
  $("nameForm").onsubmit = (e) => {
    e.preventDefault();
    const name = $("nameIn").value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 20);
    if (!name) { $("nameIn").focus(); return; }
    me.name = name; save(); report(true);
    $("who").textContent = name;
    if (open) countdown(); else hold();
  };
  // named but the stage game hasn't started: wait on a "get ready" screen
  function hold() {
    waiting = true;
    if (document.activeElement) document.activeElement.blur();
    $("nameScreen").classList.add("hidden");
    const el = $("count3");
    el.classList.remove("hidden");
    el.innerHTML = `<div class="aud-hold px-panel"><div class="big">🌊</div><h1>You're in, ${esc(me.name)}!</h1>
      <p>Your dive starts when the contestants start prompt 1 on stage.</p><p class="muted dots">Waiting for the stage game</p></div>`;
  }
  if (me.name) $("nameIn").value = me.name;

  function countdown() {
    waiting = false;
    $("nameScreen").classList.add("hidden");
    const el = $("count3");
    el.classList.remove("hidden");
    let n = 3;
    const step = () => {
      if (n === 0) { el.classList.add("hidden"); startPrompt(0); return; }
      el.innerHTML = `<span>${n}</span>`;
      n--;
      setTimeout(step, 800);
    };
    step();
  }

  // ---------- playing ----------
  function startPrompt(i) {
    me.started = true; me.idx = i; me.endsAt = Date.now() + SECS * 1000; pending = null;
    save(); render();
    $("input").value = "";
    setTimeout(() => $("input").focus(), 60);
  }
  function lock(ans, raw) {
    const i = me.idx;
    if (me.answers[i]) return;
    const t = ans ? KSSUI.tier(ans.tier) : null;
    me.answers[i] = { raw: raw || "", answer: ans ? ans.answer : null, tier: ans ? ans.tier : null, points: t ? t.points : 0 };
    save(); report(true);
    if (document.activeElement === $("input")) $("input").blur();   // close the phone keyboard to show the dive
    const r = me.answers[i];
    lane.setTarget(total() * cfg.metersPerPoint, false);
    lane.showResult(r);
    lane.celebrate(r);
    $("card").classList.remove("dive"); void $("card").offsetWidth; $("card").classList.add("dive");
    render();
    clearTimeout(advanceT);
    advanceT = setTimeout(next, r.points ? 4200 : 2600);
  }
  function next() {
    if (me.idx + 1 < N) startPrompt(me.idx + 1);
    else { me.done = true; save(); report(true); render(); }
  }

  $("form").onsubmit = (e) => {
    e.preventDefault();
    const i = me.idx;
    if (!me.started || me.done || me.answers[i] || Date.now() > me.endsAt) return;
    const text = $("input").value.trim();
    if (!text) return showFb('<span class="fb bad">Type an answer first</span>');
    if (pending && pending.raw === text) return lock(pending.answer, text);   // Enter again = accept the suggestion
    const r = KSSMatch.find(text, Q[i].answers);
    pending = null;
    if (r.status === "match") lock(r.answer, text);
    else if (r.status === "suggest") {
      pending = { raw: text, answer: r.answer };
      showFb(`<span class="fb suggest"><span class="from">“${esc(text)}”</span> → <span class="to">“${esc(r.answer.answer)}”</span>
        <small>Press Enter or Dive again to confirm · or edit</small></span>`);
    } else if (r.status === "ambiguous") { showFb('<span class="fb bad">That fits more than one. Be more specific</span>'); $("input").select(); }
    else { showFb('<span class="fb bad">No match. Try again</span>'); $("input").select(); }
  };
  $("input").oninput = () => { if (pending && $("input").value.trim() !== pending.raw) { pending = null; showFb(""); } };

  function showFb(html) { if ($("feedback").innerHTML !== html) $("feedback").innerHTML = html; }

  // ---------- screens ----------
  function render() {
    $("who").textContent = me.name || "Audience";
    let pips = "";
    for (let i = 0; i < N; i++) pips += KSSUI.pip(me.answers[i] ? { tier: me.answers[i].tier } : null, me.started && !me.done && i === me.idx);
    $("progress").innerHTML = pips;

    const named = !!me.name && (me.started || me.done);
    $("nameScreen").classList.toggle("hidden", named || me.removed);
    $("removed").classList.toggle("hidden", !me.removed);

    // the reveal ends the game for everyone
    const showReveal = !!reveal && !!me.name && !me.removed;
    if (showReveal) showResultScreen(); else hideResultScreen();

    const cur = me.answers[me.idx];
    if (me.done) {
      $("count").textContent = "Dive complete";
      $("prompt").textContent = `You reached ${(total() * cfg.metersPerPoint).toLocaleString()}m with ${total()} points!`;
      showFb('<span class="fb wait">Watch the big screen for the winner<span class="dots"></span></span>');
    } else if (me.started) {
      $("count").textContent = `Prompt ${me.idx + 1} of ${N}`;
      $("prompt").textContent = Q[me.idx].prompt;
      if (cur) showFb(cur.answer
        ? `<span class="fb ok pop">🔒 ${esc(cur.answer)} · ${esc(KSSUI.tier(cur.tier).name)} +${cur.points}</span>`
        : `<span class="fb bad">${cur.raw ? "No match" : "Time’s up"} · +0 points</span>`);
      else if (!pending) showFb("");
    }
    const can = me.started && !me.done && !cur && Date.now() < me.endsAt;
    $("input").disabled = !can;
    $("dive").disabled = !can;
    $("form").classList.toggle("hidden", me.done);
    $("timer").classList.toggle("hidden", me.done);
    tick();
  }

  function tick() {
    if (!me.started || me.done) return;
    const left = Math.max(0, Math.ceil((me.endsAt - Date.now()) / 1000));
    const secs = me.answers[me.idx] ? "–" : String(left);
    if ($("secs").textContent !== secs) $("secs").textContent = secs;
    $("timer").classList.toggle("low", !me.answers[me.idx] && left <= 10);
    if (!me.answers[me.idx] && left === 0) lock(null, $("input").value.trim());   // time's up: 0 points
  }
  setInterval(tick, 250);

  let resultEl = null, resultKey = null;
  function showResultScreen() {
    const key = JSON.stringify(reveal);
    if (key === resultKey) return;
    hideResultScreen();
    resultKey = key;
    clearTimeout(advanceT);
    if (reveal.win) {
      resultEl = KSSAudFx.win(document.body, `<div class="eyebrow">Audience champion</div><h1>YOU WIN!</h1>
        <p>${esc(me.name)} · ${reveal.winnerScore} points · ${(reveal.winnerScore * cfg.metersPerPoint).toLocaleString()}m deep</p>`);
    } else {
      resultEl = document.createElement("div");
      resultEl.className = "aud-thanks";
      resultEl.innerHTML = `<div class="px-panel"><div class="big">🌊</div><h1>Thank you for playing!</h1>
        <p>You placed <b>#${reveal.rank}</b> of ${reveal.of} with ${total()} points.</p>
        <p class="muted">Winner: <b class="gold">${esc(reveal.winner)}</b> · ${reveal.winnerScore} points</p></div>`;
      document.body.appendChild(resultEl);
      KSSUI.wipeIn(resultEl);
    }
  }
  function hideResultScreen() {
    if (resultEl) { KSSUI.wipeOut(resultEl); resultEl = null; }
    resultKey = null;
  }

  // ---------- start ----------
  renderConn();
  if (me.answers.filter(Boolean).length) lane.setTarget(total() * cfg.metersPerPoint, true);
  if (me.started && !me.done) {
    if (me.answers[me.idx]) next();                     // reloaded while showing a result
    else if (Date.now() > me.endsAt) lock(null, "");    // reloaded after time ran out
  }
  render();
  if (!me.name) setTimeout(() => $("nameIn").focus(), 100);
};
