// AUDIENCE HOST — runs on your computer (or anything you can put on the projector).
// Shows the join link and QR code, how many audience players are connected, a live
// leaderboard, and the winner reveal. Audience phones score their own answers and report
// their total after every answer.
window.KSSViews.audhost = async function () {
  const cfg = KSS_CONFIG, { esc } = KSSUI;
  const $ = (id) => document.getElementById(id);
  const N = Math.min(cfg.promptsPerGame, (window.KSS_QUESTIONS || []).length || cfg.promptsPerGame);
  const KEY = "kss-aud-host:" + cfg.peerRoom + (KSS_SYNC === "local" ? ":local" : "");
  const ONLINE_MS = 12000;
  const newEpoch = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.epoch) S = { epoch: newEpoch(), players: {}, reveal: null, removed: [] };
  const seen = {};   // id -> last message time (not saved: everyone starts offline)
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  $("audMode").textContent = KSS_SYNC === "local" ? "· local test mode" : "· PeerJS";

  // ---------- join link + QR code ----------
  const params = new URLSearchParams(location.search);
  const link = new URL(location.pathname, location.href);
  link.searchParams.set("role", "audience");
  if (params.get("room")) link.searchParams.set("room", params.get("room"));
  if (KSS_SYNC === "local") link.searchParams.set("local", "");
  const linkStr = link.toString().replace(/=(&|$)/, "$1");
  $("joinLink").textContent = linkStr;
  $("joinLink").href = linkStr;
  $("copyLink").onclick = async () => {
    try { await navigator.clipboard.writeText(linkStr); $("copyLink").textContent = "Copied ✓"; }
    catch (e) { $("copyLink").textContent = "Select the link to copy it"; }
    setTimeout(() => ($("copyLink").textContent = "Copy link"), 2000);
  };
  (async () => {
    for (const src of ["https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js",
                       "https://unpkg.com/qrcode-generator@1.4.4/qrcode.js"]) {
      try { await kssLoadScript(src); break; } catch (e) {}
    }
    if (!window.qrcode) { $("qr").innerHTML = '<span class="muted">QR code unavailable: share the link instead.</span>'; return; }
    const q = qrcode(0, "M");
    q.addData(linkStr);
    q.make();
    $("qr").innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  })();

  // ---------- ranking ----------
  function ranked() {
    return Object.entries(S.players).map(([id, p]) => ({ id, ...p })).sort((a, b) =>
      (b.score - a.score) || ((b.done ? 1 : 0) - (a.done ? 1 : 0)) ||
      ((a.finishedAt || Infinity) - (b.finishedAt || Infinity)) || (b.answered - a.answered) ||
      String(a.name).localeCompare(String(b.name)));
  }
  const online = (id) => Date.now() - (seen[id] || 0) < ONLINE_MS;

  // what each phone is told: the game's id, whether it was removed, and its result once revealed
  function stateFor(id) {
    const m = { t: "state", epoch: S.epoch, removed: S.removed.includes(id), reveal: null };
    if (S.reveal && S.players[id]) {
      const list = ranked(), rank = list.findIndex((p) => p.id === id) + 1;
      m.reveal = { win: id === S.reveal.id, rank, of: list.length, winner: S.reveal.name, winnerScore: S.reveal.score };
    }
    return m;
  }
  const tellAll = () => Object.keys(seen).forEach((id) => link_.send(id, stateFor(id)));

  // ---------- messages from phones ----------
  function onMsg(id, m) {
    if (m.t === "bye") { delete seen[id]; render(); return; }
    seen[id] = Date.now();
    if (m.t === "me" && !S.removed.includes(id) && (!m.epoch || m.epoch === S.epoch)) {
      const name = String(m.name || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 20);
      if (name) {
        const total = Math.max(0, Math.min(N * 100, Math.round(+m.score || 0)));
        S.players[id] = {
          name, score: total, answered: Math.max(0, Math.min(N, +m.answered || 0)), done: !!m.done,
          finishedAt: m.done ? (S.players[id] && S.players[id].finishedAt) || Date.now() : null,
          pips: Array.isArray(m.pips) ? m.pips.slice(0, N).map((t) => (t === null ? null : String(t))) : [],
        };
        save();
      }
    }
    link_.send(id, stateFor(id));
    render();
  }

  let link_;
  link_ = await KSSAud.host(onMsg, (state, msg) => {
    $("audDot").classList.toggle("on", state === "online");
    $("audMsg").textContent = msg;
  });

  // ---------- buttons ----------
  $("reveal").onclick = () => {
    const top = ranked()[0];
    if (!top) return;
    S.reveal = { id: top.id, name: top.name, score: top.score, at: Date.now() };
    save(); tellAll(); render();
  };
  $("unreveal").onclick = () => { S.reveal = null; save(); tellAll(); render(); };
  $("closeWin").onclick = () => { dismissed = winShown; if (winEl) { winEl.remove(); winEl = null; } $("closeWin").classList.add("hidden"); };
  $("audReset").onclick = () => {
    if (!confirm("Reset the audience game? The leaderboard is cleared and every phone starts again.")) return;
    S = { epoch: newEpoch(), players: {}, reveal: null, removed: [] };
    save(); tellAll(); render();
  };
  $("board").onclick = (e) => {
    const id = e.target.dataset && e.target.dataset.remove;
    if (!id || !S.players[id]) return;
    if (!confirm(`Remove “${S.players[id].name}” from the leaderboard? Their phone stops sending scores.`)) return;
    delete S.players[id];
    if (!S.removed.includes(id)) S.removed.push(id);
    if (S.reveal && S.reveal.id === id) S.reveal = null;
    save(); link_.send(id, stateFor(id)); render();
  };

  // ---------- render ----------
  let winEl = null, winShown = null, dismissed = null;
  function render() {
    const list = ranked();
    const now = Object.keys(seen).filter(online).length;
    $("statOnline").textContent = now;
    $("statJoined").textContent = list.length;
    $("statDone").textContent = list.filter((p) => p.done).length;
    $("reveal").disabled = !list.length;
    $("reveal").textContent = S.reveal ? "🏆 Reveal again (updates the winner)" : "🏆 Reveal winner";
    $("unreveal").classList.toggle("hidden", !S.reveal);

    $("board").innerHTML = list.length ? list.map((p, i) => {
      let pips = "";
      for (let k = 0; k < N; k++) {
        const t = p.pips ? p.pips[k] : undefined;
        pips += KSSUI.pip(t === undefined || t === null ? null : { tier: t || null }, false);
      }
      const win = S.reveal && S.reveal.id === p.id;
      return `<tr class="${win ? "win" : ""}${i < 3 ? " top" : ""}">
        <td class="rk">${i + 1}</td>
        <td class="nm"><span class="dot${online(p.id) ? " on" : ""}"></span>${esc(p.name)}${win ? " 🏆" : ""}</td>
        <td class="pt">${p.score}</td>
        <td class="dp">${(p.score * cfg.metersPerPoint).toLocaleString()}m</td>
        <td><span class="pips aud-pips">${pips}</span></td>
        <td class="st">${p.done ? "Finished" : p.answered ? `Prompt ${Math.min(N, p.answered + 1)}` : "Starting"}</td>
        <td><button class="rm" data-remove="${esc(p.id)}" title="Remove from the leaderboard">✕</button></td>
      </tr>`;
    }).join("") : `<tr><td colspan="7" class="muted empty">No one has joined yet. Share the link or QR code.</td></tr>`;

    // the winner celebration (this page can go on the projector)
    let key = S.reveal ? S.reveal.id + ":" + S.reveal.at : null;
    if (key && key === dismissed) key = "closed:" + key;
    if (key !== winShown) {
      if (winEl) { winEl.remove(); winEl = null; }
      winShown = key;
      if (S.reveal && !key.startsWith("closed:")) {
        winEl = KSSAudFx.win(document.body, `<div class="eyebrow">Audience champion</div>
          <h1>${esc(S.reveal.name)}</h1>
          <p>${S.reveal.score} points · ${(S.reveal.score * cfg.metersPerPoint).toLocaleString()}m deep</p>`);
      }
      $("closeWin").classList.toggle("hidden", !winEl);
    }
  }
  render();
  setInterval(render, 3000);   // online dots go grey when a phone stops checking in
};
