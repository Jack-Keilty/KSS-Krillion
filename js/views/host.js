// Host view: runs the game. Only ever loaded on your computer.
window.KSSViews.host = async function () {
  const cfg = KSS_CONFIG, TIERS = KSS_TIERS, ORDER = KSS_TIER_ORDER, Q = KSS_QUESTIONS, { esc } = KSSUI;
  const N = Math.min(cfg.promptsPerGame, Q.length);
  const PLAYERS = ["p1", "p2"];
  const $ = (id) => document.getElementById(id);

  // Check that config.js and questions.js agree on the tier keys, so a typo shows up
  // here before the show and not as a crash mid-game.
  const problems = [];
  for (const k of ORDER) if (!TIERS[k]) problems.push(`KSS_TIER_ORDER lists "${k}", but KSS_TIERS has no tier called that.`);
  for (const k of Object.keys(TIERS)) {
    if (!ORDER.includes(k)) problems.push(`Tier "${k}" is in KSS_TIERS but missing from KSS_TIER_ORDER.`);
    const t = TIERS[k];
    if (!t || typeof t.name !== "string") problems.push(`Tier "${k}" needs a name.`);
    if (!t || typeof t.points !== "number") problems.push(`Tier "${k}" needs points (a number).`);
    if (!t || typeof t.color !== "string") problems.push(`Tier "${k}" needs a color, like "#3b82f6".`);
  }
  Q.forEach((q, i) => (q.answers || []).forEach((a) => {
    if (!TIERS[a.tier]) problems.push(`questions.js, prompt ${i + 1} ("${q.prompt}"): "${a.answer}" uses tier "${a.tier}", which isn't in config.js.`);
  }));
  if (problems.length) {
    const box = document.createElement("div");
    box.className = "config-problems";
    box.innerHTML = `<b>⚠️ Fix these before the show</b> (in <code>js/config.js</code> / <code>js/questions.js</code>):<ul>${
      problems.slice(0, 20).map((m) => `<li>${esc(m)}</li>`).join("")}${problems.length > 20 ? `<li>…and ${problems.length - 20} more</li>` : ""}</ul>`;
    document.querySelector(".host").prepend(box);
  }

  const db = await kssConnect("host");
  KSSAudPanel(db).catch((e) => { $("audMsg").textContent = "Audience game couldn't start: " + e.message; });
  $("mode").textContent = db.mode === "firebase" ? "· online (Firebase)"
    : KSS_SYNC === "peerjs" ? "· PeerJS (Chromebooks connect to this computer)"
    : "· local test mode (one computer only)";
  let hub = null, devices = { p1: 0, p2: 0 };
  // Firebase: kicking writes a time; a device that opened before it shows "removed" (reloading rejoins)
  if (db.mode === "firebase") hub = { kick: (p) => { db.set("kicked/" + p, db.now()); db.set("presence/" + p, null); } };
  if (KSS_SYNC === "peerjs") {
    $("hubRow").classList.remove("hidden");
    const hubStatus = (state, msg) => { $("hubDot").className = "dot" + (state === "online" ? " on" : ""); $("hubMsg").textContent = msg; };
    const onDevices = (count) => { devices = count; if (S.game) render(); };
    kssLoadPeerJS().then(() => { hub = KSSHub.start(db, hubStatus, onDevices); })
      .catch(() => hubStatus("error", "Couldn't load PeerJS. Is this computer online, or is the site blocked?"));
  }

  let S = {};                      // whole shared state
  const attempts = { p1: [], p2: [] }; // raw attempts this prompt (host memory)
  let attemptsFor = null;

  const res = (p, i) => S.res && S.res[p] && S.res[p]["q" + i];

  // ---------- answer processing ----------
  const handled = new Set();
  function handleSub(p, sub) {
    if (!sub) return;
    if (S.fb && S.fb[p] && S.fb[p].id === sub.id) return;   // already answered this attempt
    if (handled.has(sub.id)) return;                         // (e.g. after the host reopened it)
    handled.add(sub.id);
    const g = S.game;
    const reply = (status, extra) => db.set("fb/" + p, Object.assign({ id: sub.id, q: sub.q, status }, extra || {}));
    if (!g || g.phase !== "prompt" || sub.q !== g.index || db.now() > g.endsAt + 1500) return reply("closed");
    if (res(p, g.index)) return reply("locked");

    const r = KSSMatch.find(sub.text, Q[g.index].answers);
    if (attemptsFor !== g.index) { attempts.p1 = []; attempts.p2 = []; attemptsFor = g.index; }
    attempts[p].push({ text: sub.text, status: r.status });

    if (r.status === "match") lock(p, g.index, r.answer.answer, r.answer.tier, sub.text, sub.id, true);
    else if (r.status === "suggest") reply("suggest", { text: r.answer.answer });
    else reply(r.status);
  }

  const other = (p) => (p === "p1" ? "p2" : "p1");
  const totalBefore = (p, i) => KSSUI.total(S.res && S.res[p], i);
  function lock(p, i, answer, tier, raw, id, auto) {
    // rubber banding: an automatic match on a middle prompt can move up or down the tiers
    const natural = tier || null;
    if (auto && S.rubber && tier) tier = KSSRubber.step(i, N, totalBefore(p, i) - totalBefore(other(p), i), tier);
    const points = tier ? KSSUI.tier(tier).points : 0;
    db.update("", {
      [`res/${p}/q${i}`]: { answer: answer || null, tier: tier || null, points, raw: raw || "", at: db.now(),
                            natural: auto && natural !== (tier || null) ? natural : null },
      [`fb/${p}`]: { id: id || "host-" + Date.now(), q: i, status: "locked" },
      [`locks/${p}`]: i,   // public "has answered" flag, so the other player can be told
    });
  }

  // ---------- flow ----------
  function startPrompt(i) {
    attempts.p1 = []; attempts.p2 = []; attemptsFor = i;
    db.update("", {
      game: { phase: "prompt", index: i, total: N, prompt: Q[i].prompt,
              endsAt: db.now() + cfg.secondsPerPrompt * 1000, live: S.game.live,
              hold: !!S.rubber && i === N - 1 },   // rubber banding: the last answers show together at time's up
      typing: null,
      locks: null,
    });
  }
  let endedIndex = null;
  function endPrompt() {
    const g = S.game; if (!g || g.phase !== "prompt") return;
    if (endedIndex === g.index + ":" + g.endsAt) return;   // already sent
    endedIndex = g.index + ":" + g.endsAt;
    const upd = { "game/phase": "reveal" };
    const fin = {};
    for (const p of PLAYERS) {
      fin[p] = res(p, g.index);
      if (!fin[p]) {
        const last = attempts[p][attempts[p].length - 1];
        fin[p] = { answer: null, tier: null, points: 0, raw: last ? last.text : "" };
        upd[`res/${p}/q${g.index}`] = fin[p];
        upd[`fb/${p}`] = { id: "end" + g.index, q: g.index, status: "timeout" };
      }
    }
    // rubber banding, last prompt: the rarer answer gets One in a Krillion, the other the most that still loses
    if (g.hold && S.rubber && g.index === N - 1) {
      const side = (p) => ({ tier: fin[p].natural || fin[p].tier, total: totalBefore(p, g.index), at: fin[p].at });
      const out = KSSRubber.last(side("p1"), side("p2"));
      for (const p of PLAYERS) {
        const t = out[p === "p1" ? "a" : "b"], nat = fin[p].natural || fin[p].tier || null;
        upd[`res/${p}/q${g.index}`] = Object.assign({}, fin[p], { tier: t, points: t ? KSSUI.tier(t).points : 0,
          natural: t !== nat ? nat : null });
      }
      upd["game/rbNote"] = out.note;
    }
    db.update("", upd);
  }
  function next() {
    const g = S.game;
    if (g.index + 1 < N) startPrompt(g.index + 1);
    else db.set("game/phase", "final");
  }
  function resetGame() {
    if (!confirm("Reset the game? All answers and scores will be cleared.")) return;
    db.set("", { names: S.names || {}, rubber: !!S.rubber, game: { phase: "lobby", total: N, live: S.game ? S.game.live : cfg.liveAnswersOnScreen } });
  }

  // host override: set a player's tier for prompt i ("zero" = no points)
  function setTier(p, i, tier) {
    const cur = res(p, i) || {};
    const last = attempts[p][attempts[p].length - 1];
    const raw = cur.raw || (last ? last.text : "");
    if (tier === "zero") {
      const open = S.game.phase === "prompt";
      const keep = open ? null : { answer: cur.answer || null, tier: null, points: 0, raw };
      const upd = { [`res/${p}/q${i}`]: keep };
      if (open) {   // reopen the prompt for this player so they can answer again
        upd[`locks/${p}`] = null;
        upd[`fb/${p}`] = { id: "host-reopen-" + Date.now(), q: i, status: "reopen" };
      }
      db.update("", upd);
      return;
    }
    const answer = cur.answer || raw || "(host decision)";
    if (S.game.phase === "prompt") lock(p, i, answer, tier, raw);
    else db.update("", { [`res/${p}/q${i}`]: { answer, tier, points: KSSUI.tier(tier).points, raw } });
  }

  // ---------- UI ----------
  // same link as this page (keeps &room= / &local), but as the projector
  $("openScreen").onclick = () => {
    const q = new URLSearchParams(location.search);
    q.set("role", "projector");
    window.open("index.html?" + q.toString(), "kss-projector");
  };
  $("saveNames").onclick = () => db.set("names", { p1: $("n1").value.trim() || "Player 1", p2: $("n2").value.trim() || "Player 2" });
  $("live").onchange = () => db.set("game/live", $("live").checked);
  $("rubber").onchange = () => db.set("rubber", $("rubber").checked);
  $("reset").onclick = resetGame;
  document.querySelector(".host").addEventListener("click", (e) => {
    const p = e.target.dataset && e.target.dataset.kick;
    if (!p || !hub) return;
    const name = (S.names && S.names[p]) || (p === "p1" ? "Player 1" : "Player 2");
    if (confirm(`Kick ${name}'s device? Their answers so far are kept. The device can rejoin by reloading the page.`)) hub.kick(p);
  });
  let namesFilled = false;

  let lastSig = "";
  const connHtml = {};
  function render() {
    const g = S.game, names = S.names || {};
    if (!namesFilled && S.names) { $("n1").value = names.p1 || ""; $("n2").value = names.p2 || ""; namesFilled = true; }
    $("live").checked = !!g.live;
    $("rubber").checked = !!S.rubber;
    for (const [i, p] of PLAYERS.entries()) {
      const seen = S.presence && S.presence[p];
      const on = seen && db.now() - seen < 12000;
      const n = devices[p] || 0;
      if (hub && KSS_SYNC === "peerjs") $("projStat").textContent = devices.projector ? " · 📽️ projector connected" : " · 📽️ projector not connected";
      const label = !on ? "not connected" : n > 1 ? `connected · ⚠️ ${n} devices` : "connected";
      const html = `<span class="dot ${on ? "on" : ""}"></span>${label}` +
        (hub && (on || n) ? ` <button class="act alt" data-kick="${p}" style="padding:4px 10px;margin-left:6px">Kick</button>` : "");
      if (connHtml[p] !== html) { $("c" + (i + 1)).innerHTML = html; connHtml[p] = html; }
    }

    const sig = JSON.stringify([g, S.res, S.fb, names, attempts, S.rubber]);
    if (sig === lastSig) { tick(); return; }
    lastSig = sig;

    const labels = { lobby: g.intro ? "Lobby · intro played" : "Lobby", prompt: `Prompt ${g.index + 1} of ${N} · live`, reveal: `Prompt ${g.index + 1} of ${N} · time's up`, final: "Final results" };
    $("phaseLbl").textContent = labels[g.phase];
    $("promptLbl").textContent = g.phase === "lobby" ? "Waiting to start" : g.phase === "final" ? "Game over" : g.prompt;

    const B = [];
    if (g.phase === "lobby") B.push(`<button class="act alt" data-a="intro">🎬 ${g.intro ? "Replay intro" : "Play intro"}</button>`,
                                    `<button class="act" data-a="start">▶ Start prompt 1</button>`);
    if (g.phase === "prompt") B.push(`<button class="act alt" data-a="end">⏹ End prompt now</button>`);
    if (g.phase === "reveal") B.push(g.index + 1 < N ? `<button class="act" data-a="next">▶ Start prompt ${g.index + 2}</button>`
                                                     : `<button class="act" data-a="next">🏁 Show final results</button>`);
    if (g.phase === "final") B.push(`<button class="act" data-a="restart">↺ New game</button>`);
    if (g.rbNote && g.phase !== "prompt") B.push(`<span class="rb-note">🪢 Rubber banding on the last prompt: ${esc(g.rbNote)}</span>`);
    $("buttons").innerHTML = B.join("");

    // player panels
    const active = g.phase === "prompt" || g.phase === "reveal";
    $("players").innerHTML = PLAYERS.map((p, k) => {
      const name = esc(names[p] || "Player " + (k + 1));
      const upto = g.phase === "final" ? N : g.phase === "lobby" ? 0 : g.index + (g.phase === "prompt" ? 0 : 1);
      const total = KSSUI.total(S.res && S.res[p], N);
      let body = "";
      if (active) {
        const r = res(p, g.index);
        const at = attemptsFor === g.index ? attempts[p] : [];
        body += `<div class="attempts">Attempts: ${at.length ? at.map((a) => `“${esc(a.text)}” <i>(${a.status})</i>`).join(", ") : "none yet"}</div>`;
        body += r ? (r.tier
            ? `<div style="font-size:1.4rem;font-weight:800">${esc(r.answer)} <span class="badge" style="background:${KSSUI.tier(r.tier).color}">${esc(KSSUI.tier(r.tier).name)} +${r.points}</span></div>`
            : `<div style="font-size:1.2rem;font-weight:800">No points ${r.raw ? `(last try: “${esc(r.raw)}”)` : ""}</div>`)
          : `<div class="muted">Thinking…</div>`;
        if (r && r.natural) body += `<div class="rb-note">🪢 Rubber banding: really ${esc(KSSUI.tier(r.natural).name)} (${KSSUI.tier(r.natural).points})</div>`;
        if (g.hold && g.phase === "prompt" && r) body += `<div class="rb-note">🪢 Last prompt: held until both answers are in</div>`;
        const curTier = r ? r.tier || "zero" : "";
        body += `<div class="row" style="margin-top:10px">Override:
          <select data-p="${p}">
            <option value="" ${!r ? "selected" : ""} disabled>${r ? "" : "accept last attempt as…"}</option>
            <option value="zero" ${curTier === "zero" ? "selected" : ""}>0 · no points</option>
            ${ORDER.map((t) => `<option value="${t}" ${curTier === t ? "selected" : ""}>${esc(KSSUI.tier(t).name)} · ${KSSUI.tier(t).points}</option>`).join("")}
          </select></div>`;
      }
      // history
      let hist = "";
      for (let i = 0; i < upto; i++) {
        const r = res(p, i);
        hist += `<div class="muted" style="font-size:0.9rem">${i + 1}. ${r && r.tier ? `${esc(r.answer)} — ${esc(KSSUI.tier(r.tier).name)} +${r.points}` : "no points"}${
          r && r.natural ? ` <span class="rb-tag">🪢 was ${esc(KSSUI.tier(r.natural).name)}</span>` : ""}</div>`;
      }
      return `<div class="card panel pcard ${p}">
        <div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">${name}</h2>
          <div style="font-weight:800">${total} pts · ${KSSUI.fmtDepth(total * cfg.metersPerPoint)}</div></div>
        ${body}${hist ? `<div style="margin-top:10px">${hist}</div>` : ""}</div>`;
    }).join("");

    // answer list
    $("listCard").classList.toggle("hidden", !active);
    if (active) {
      const hits = PLAYERS.map((p) => res(p, g.index)).filter(Boolean).map((r) => r.answer);
      $("list").innerHTML = ORDER.slice().reverse().flatMap((t) =>
        Q[g.index].answers.filter((a) => a.tier === t).map((a) =>
          `<div class="${hits.includes(a.answer) ? "hit" : ""}"><span class="badge" style="background:${KSSUI.tier(t).color}">${KSSUI.tier(t).points}</span> ${esc(a.answer)}</div>`)
      ).join("");
    }
    tick();
  }

  $("buttons").onclick = (e) => {
    const a = e.target.dataset.a;
    if (a === "intro" && S.game && S.game.phase === "lobby") db.set("game/intro", db.now());
    if (a === "start") startPrompt(0);
    if (a === "end") endPrompt();
    if (a === "next") next();
    if (a === "restart") resetGame();
  };
  $("players").onchange = (e) => {
    if (e.target.tagName === "SELECT" && e.target.value) setTier(e.target.dataset.p, S.game.index, e.target.value);
  };

  function tick() {
    const g = S.game; if (!g) return;
    if (g.phase === "prompt") {
      const secs = KSSUI.secondsLeft(g, db);
      $("timer").textContent = secs + "s";
      const bothLocked = PLAYERS.every((p) => res(p, g.index));
      if (secs <= 0 || bothLocked) endPrompt();
    } else $("timer").textContent = "";
  }
  db.on("", (root) => {
    S = root || {};
    if (!S.game) { db.set("game", { phase: "lobby", total: N, live: cfg.liveAnswersOnScreen }); return; }
    for (const p of PLAYERS) handleSub(p, S.sub && S.sub[p]);
    // end the prompt the moment both players have locked in (don't wait for the timer tick)
    if (S.game.phase === "prompt" && PLAYERS.every((p) => res(p, S.game.index))) endPrompt();
    render();
  });
  setInterval(() => { if (S.game) { render(); } }, 500);
};
