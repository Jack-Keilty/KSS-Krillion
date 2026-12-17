// Player view: what a contestant sees on their Chromebook.
// Never loads questions.js: contestants never receive the answer list. They do see their OWN
// results (tier, points, depth) once the audience does, never the other player's.
window.KSSViews.player = async function (P) {
  const cfg = KSS_CONFIG, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  KSSUI.fitStage($("stage"), 1280, 720);
  $("stage").classList.add(P);
  const lane = KSSLane.create($("lane"), { side: P === "p1" ? "left" : "right", krill: `assets/krill-${P}.png` });
  (function loop(now) { lane.frame(now); requestAnimationFrame(loop); })(performance.now());
  let db;
  try { db = await kssConnect(P); }
  catch (e) {
    $("status").innerHTML = '<span class="big">⚠️</span>Couldn’t load the game’s connection code.<br>Check this Chromebook is online.';
    return;
  }
  let connState = db.onStatus ? "connecting" : "connected";

  let game = null, names = {}, fb = null, locks = {}, myRes = null;
  // For a moment after (re)connecting, jump straight to the current depth instead of replaying
  // a dive the player already saw (the game state and results can arrive a beat apart).
  let settleUntil = performance.now() + 1500, shownKey = null;
  const OPP = P === "p1" ? "p2" : "p1";
  const oppName = () => names[OPP] || (OPP === "p1" ? "Player 1" : "Player 2");
  const oppLocked = () => game && locks && locks[OPP] === game.index;
  let pending = null;          // id of an attempt awaiting the host's reply
  let pendingTimer = null;
  let lastSentText = "";
  let seenFb = null;
  let lastIndex = null, lastPhase = null;


  const locked = () => game && fb && fb.q === game.index && fb.status === "locked";
  const canAnswer = () => game && game.phase === "prompt" && !locked() && KSSUI.secondsLeft(game, db) > 0;

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!canAnswer() || pending) return;
    const text = $("input").value.trim();
    if (!text) { showFb('<span class="fb bad">Type an answer first</span>'); return; }
    pending = Math.random().toString(36).slice(2, 10);
    lastSentText = text;
    db.set("sub/" + P, { id: pending, q: game.index, text, at: db.now() });
    showFb('<span class="fb wait"><span class="dots">Diving</span></span>');   // instant response
    render();
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => {
      if (pending) { pending = null; showFb('<span class="fb bad">No reply from the host — try again</span>'); render(); }
    }, 5000);
  });

  // splash when an answer locks in: card dips, bubbles burst from the Dive button
  function splash() {
    $("card").classList.remove("dive"); void $("card").offsetWidth; $("card").classList.add("dive");
    const r = $("dive").getBoundingClientRect();
    for (let i = 0; i < 14; i++) {
      const b = document.createElement("span");
      b.className = "burst";
      const size = 6 + Math.random() * 12;
      b.style.width = b.style.height = Math.round(size / 4) * 4 + "px";
      b.style.left = r.left + r.width / 2 + "px";
      b.style.top = r.top + r.height / 2 + "px";
      b.style.setProperty("--dx", (Math.random() - 0.5) * 220 + "px");
      b.style.setProperty("--dy", -60 - Math.random() * 180 + "px");
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 1100);
    }
    setTimeout(() => { const f = $("feedback").querySelector(".fb.ok"); if (f) f.classList.add("pop"); }, 0);
  }
  function showFb(html) { if ($("feedback").innerHTML !== html) $("feedback").innerHTML = html; }

  // live typing for the projector (throttled so the network isn't flooded)
  let typingT = null, typingSent = null;
  function sendTyping() {
    if (typingT) return;
    typingT = setTimeout(() => {
      typingT = null;
      if (!game || game.phase !== "prompt") return;
      const text = locked() ? "" : $("input").value.slice(0, 60);
      const key = game.index + ":" + text;
      if (key === typingSent) return;
      typingSent = key;
      db.set("typing/" + P, { q: game.index, text });
    }, 120);
  }
  $("input").addEventListener("input", sendTyping);

  function onFeedback() {
    if (!fb || !game || fb.q !== game.index) return;
    if (fb.id === seenFb) return;   // the host re-sends its state; handle each reply once
    seenFb = fb.id;
    if (pending && fb.id === pending) { pending = null; clearTimeout(pendingTimer); }
    else if (fb.status !== "locked" && fb.status !== "timeout" && fb.status !== "reopen") return; // stale reply
    if (fb.status === "locked") splash();
    if (fb.status === "suggest") {
      showFb(`<span class="fb suggest"><span class="from">“${esc(lastSentText)}”</span> → <span class="to">“${esc(fb.text)}”</span>
              <small>Press Enter or Dive again to confirm · or edit</small></span>`);
      $("input").value = fb.text;
      sendTyping();
      $("input").focus();
      $("input").select();
    } else if (fb.status === "ambiguous") {
      showFb('<span class="fb bad">That fits more than one. Be more specific (e.g. add a first name)</span>');
      $("input").select();
    } else if (fb.status === "nomatch") {
      showFb('<span class="fb bad">No match — try again</span>');
      $("input").select();
    } else if (fb.status === "empty") {
      showFb('<span class="fb bad">Type an answer first</span>');
    } else if (fb.status === "reopen") {
      showFb('<span class="fb bad">The host reopened your answer. Try again!</span>');
      setTimeout(() => $("input").focus(), 50);
    } else if (fb.status === "closed") {
      showFb('<span class="fb bad">Time’s up!</span>');
    }
  }

  let playedIntro = null;
  function render() {
    const name = names[P] || (P === "p1" ? "Player 1" : "Player 2");
    $("who").innerHTML = `${esc(name)}<small>${P === "p1" ? "Player 1" : "Player 2"}</small>`;
    const phase = game ? game.phase : "lobby";

    // new prompt -> reset the input
    if (game && (game.index !== lastIndex || phase !== lastPhase)) {
      if (phase === "prompt" && (game.index !== lastIndex || lastPhase !== "prompt")) {
        $("input").value = ""; showFb(""); pending = null;
        setTimeout(() => $("input").focus(), 50);
      }
      lastIndex = game.index; lastPhase = phase;
    }

    // My results, shown when the audience sees them: as each answer locks in (live answers on)
    // or at time's up (off). Progress squares fill with the tier colour; the krill dives.
    const total = (game && game.total) || cfg.promptsPerGame;
    const active = phase === "prompt" || phase === "reveal";
    const res = (i) => myRes && myRes["q" + i];
    const upto = phase === "final" ? total : active ? game.index : 0;
    const cur = active ? res(game.index) : null;
    const visible = !!(cur && (phase === "reveal" || (game.live && !game.hold)));
    let pips = "";
    for (let i = 0; i < total; i++) {
      const shown = i < upto || (active && i === game.index && visible);
      pips += KSSUI.pip(shown ? res(i) || {} : null, active && i === game.index);
    }
    if ($("progress").innerHTML !== pips) $("progress").innerHTML = pips;
    const depth = (KSSUI.total(myRes, upto) + (visible ? cur.points || 0 : 0)) * cfg.metersPerPoint;
    const settling = performance.now() < settleUntil;
    if (settling || depth < lane.target) lane.setTarget(depth, true);
    else if (depth !== lane.target) lane.setTarget(depth, false);
    lane.showResult(visible ? cur : null);
    const key = visible ? `${game.index}:${cur.tier}:${cur.points}` : null;
    if (key && key !== shownKey && !settling) lane.celebrate(cur);
    shownKey = key;

    const showCard = connState === "connected" && (phase === "prompt" || phase === "reveal");
    $("card").classList.toggle("hidden", !showCard);
    $("status").classList.toggle("hidden", showCard);
    if (showCard) {
      $("count").textContent = `Prompt ${game.index + 1} of ${total}`;
      $("prompt").textContent = game.prompt;
    } else if (connState === "kicked") {
      $("status").innerHTML = `<span class="big">🚫</span>The host removed this device from the game.`;
      showFb("");
    } else if (connState !== "connected") {
      $("status").innerHTML = `<span class="big">📡</span><span class="dots">Connecting to the host</span>`;
    } else if (phase === "final") {
      $("status").innerHTML = '<span class="big">🏁</span>That’s the last prompt!<br>Look up at the big screen.';
      showFb("");
    } else if (game && game.intro) {
      $("status").innerHTML = `<span class="big">🤿</span>Get ready, ${esc(name)}!<br><span class="dots">The first prompt is coming up</span>`;
    } else {
      $("status").innerHTML = `<span class="big">🤿</span><span class="dots">Waiting for the host to start</span>`;
    }

    // the intro, when the host plays it (skipped by a Chromebook that connects later)
    const intro = game && phase === "lobby" ? game.intro || null : null;
    if (phase !== "lobby") KSSUI.introStop();
    else if (intro && intro !== playedIntro && connState === "connected" && db.now() - intro < 2000)
      KSSUI.intro({ eyebrow: "KSS Winter Sendoff", title: cfg.title, p1: names.p1 || "Player 1", p2: names.p2 || "Player 2",
        total, secs: cfg.secondsPerPrompt, me: P });
    if (connState === "connected" || !intro) playedIntro = intro;

    if (connState === "kicked") showFb("");
    else if (phase === "prompt" && locked())
      showFb(`<span class="fb ok">🔒 Locked in! <span class="dots">Waiting for ${esc(oppName())}</span></span>`);
    else if (phase === "reveal" && locked()) showFb('<span class="fb ok">🔒 Both answers are in. Wait for the next prompt</span>');
    else if (phase === "reveal") showFb('<span class="fb bad">Time’s up! Wait for the next prompt</span>');

    const can = canAnswer() && connState === "connected";
    $("input").disabled = !can;
    $("dive").disabled = !can || !!pending;
    $("dive").textContent = pending ? "…" : "Dive";
    tick();
  }

  function tick() {
    const secs = KSSUI.secondsLeft(game, db);
    const active = game && game.phase === "prompt" && !locked();
    $("secs").textContent = active ? secs : "--";
    $("timer").classList.toggle("low", active && secs <= 10);
    if (game && game.phase === "prompt" && secs === 0 && !$("input").disabled) render();
  }
  setInterval(tick, 250);

  let beatT = null;
  if (db.onStatus) db.onStatus((s) => { if (connState === "kicked") return; if (s === "connected" && connState !== "connected") settleUntil = performance.now() + 1500; connState = s; render(); });
  db.on("game", (g) => { game = g; render(); });
  db.on("names", (n) => { names = n || {}; render(); });
  db.on("locks", (l) => { locks = l || {}; render(); });
  db.on("fb/" + P, (f) => { fb = f; onFeedback(); render(); });
  db.on("res/" + P, (r) => { myRes = r || null; render(); });

  if (db.mode === "firebase") {
    const openedAt = db.now() + 3000;   // ignore a kick from before this page opened
    db.on("kicked/" + P, (t) => { if (t && t > openedAt && connState !== "kicked") { connState = "kicked"; clearInterval(beatT); render(); } });
  }
  // heartbeat so the host can see we're connected
  const beat = () => { if (connState !== "kicked") db.set("presence/" + P, db.now()); };
  beat(); beatT = setInterval(beat, 4000);
};
