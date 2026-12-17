// Player view: what a contestant sees on their Chromebook.
// Never loads questions.js: contestants never receive answers, tiers or scores.
window.KSSViews.player = async function (P) {
  const cfg = KSS_CONFIG, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  KSSUI.fitStage($("stage"), 1280, 720);
  $("stage").classList.add(P);
  $("krillImg").src = `assets/krill-${P}.png`;
  let db;
  try { db = await kssConnect(P); }
  catch (e) {
    $("status").innerHTML = '<span class="big">⚠️</span>Couldn’t load the game’s connection code.<br>Check this Chromebook is online.';
    return;
  }
  let connState = db.onStatus ? "connecting" : "connected";

  let game = null, names = {}, fb = null, locks = {};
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

  // splash when an answer locks in: card dips, the krill dives, bubbles burst from the Dive button.
  // The same every time, so it gives nothing away about the score.
  function splash() {
    $("card").classList.remove("dive"); void $("card").offsetWidth; $("card").classList.add("dive");
    $("krill").classList.remove("dive"); void $("krill").offsetWidth; $("krill").classList.add("dive");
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

    // progress pips
    const total = (game && game.total) || cfg.promptsPerGame;
    let pips = "";
    for (let i = 0; i < total; i++) {
      const cls = !game || phase === "lobby" ? "" : phase === "final" || i < game.index ? "done" : i === game.index ? "now" : "";
      pips += `<i class="${cls}"></i>`;
    }
    $("progress").innerHTML = pips;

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
    } else {
      $("status").innerHTML = `<span class="big">🤿</span><span class="dots">Waiting for the host to start</span>`;
    }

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

  if (db.onStatus) db.onStatus((s) => { connState = s; render(); });
  db.on("game", (g) => { game = g; render(); });
  db.on("names", (n) => { names = n || {}; render(); });
  db.on("locks", (l) => { locks = l || {}; render(); });
  db.on("fb/" + P, (f) => { fb = f; onFeedback(); render(); });

  // heartbeat so the host can see we're connected
  const beat = () => db.set("presence/" + P, db.now());
  beat(); setInterval(beat, 4000);
};
