// AUDIENCE PANEL — part of the host page. Runs the audience game: the join link and QR code,
// how many phones are playing, the QR code on the projector, and the winner reveal.
// Audience phones score their own answers and report their total after every answer.
// The projector reads "aud" from the main game's data: { qr, link, online, max, reveal }.
window.KSSAudPanel = async function (db) {
  const cfg = KSS_CONFIG;
  const $ = (id) => document.getElementById(id);
  const N = Math.min(cfg.promptsPerGame, (window.KSS_QUESTIONS || []).length || cfg.promptsPerGame);
  const MAX = cfg.audienceMax || 96;
  const KEY = "kss-aud-host:" + cfg.peerRoom + (KSS_SYNC === "local" ? ":local" : "");
  const ONLINE_MS = 12000;
  const newEpoch = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S || !S.epoch) S = { epoch: newEpoch(), players: {}, reveal: null, removed: [], qr: false };
  const seen = {};   // id -> last message time (not saved: everyone starts offline)
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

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
  KSSAudFx.qr($("qr"), linkStr);

  // ---------- ranking (for the winner) ----------
  function ranked() {
    return Object.entries(S.players).map(([id, p]) => ({ id, ...p })).sort((a, b) =>
      (b.score - a.score) || ((b.done ? 1 : 0) - (a.done ? 1 : 0)) ||
      ((a.finishedAt || Infinity) - (b.finishedAt || Infinity)) || (b.answered - a.answered) ||
      String(a.name).localeCompare(String(b.name)));
  }
  const online = (id) => Date.now() - (seen[id] || 0) < ONLINE_MS;

  // what each phone is told: the game's id, whether it was removed, and its result once revealed
  function stateFor(id) {
    const m = { t: "state", epoch: S.epoch, removed: S.removed.includes(id), reveal: null, open: stageOpen };
    if (S.reveal && S.players[id]) {
      const list = ranked(), rank = list.findIndex((p) => p.id === id) + 1;
      m.reveal = { win: id === S.reveal.id, rank, of: list.length, winner: S.reveal.name, winnerScore: S.reveal.score };
    }
    return m;
  }
  const tellAll = () => Object.keys(seen).forEach((id) => net.send(id, stateFor(id)));
  // phones can't start their own game until the stage game has started prompt 1
  let stageOpen = false;

  // ---------- messages from phones ----------
  function onMsg(id, m) {
    if (m.t === "bye") { delete seen[id]; soon(); return; }
    seen[id] = Date.now();
    if (m.t === "me" && !S.removed.includes(id) && (!m.epoch || m.epoch === S.epoch)) {
      const name = String(m.name || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 20);
      if (name) {
        const total = Math.max(0, Math.min(N * 100, Math.round(+m.score || 0)));
        S.players[id] = {
          name, score: total, answered: Math.max(0, Math.min(N, +m.answered || 0)), done: !!m.done,
          finishedAt: m.done ? (S.players[id] && S.players[id].finishedAt) || Date.now() : null,
        };
        save();
      }
    }
    net.send(id, stateFor(id));
    soon();
  }

  const net = await KSSAud.host(onMsg, (state, msg) => {
    $("audDot").classList.toggle("on", state === "online");
    $("audMsg").textContent = msg;
  });
  db.on("game", (g) => {
    const o = !!g && !!g.phase && g.phase !== "lobby";
    if (o !== stageOpen) { stageOpen = o; tellAll(); }
  });

  // ---------- buttons ----------
  $("audQrOn").checked = !!S.qr;
  $("audQrOn").onchange = () => { S.qr = $("audQrOn").checked; save(); render(); };
  $("reveal").onclick = () => {
    const top = ranked()[0];
    if (!top) return;
    S.reveal = { id: top.id, name: top.name, score: top.score, at: Date.now() };
    S.qr = false; $("audQrOn").checked = false;   // the winner takes over the projector
    save(); tellAll(); render();
  };
  $("unreveal").onclick = () => { S.reveal = null; save(); tellAll(); render(); };
  $("audReset").onclick = () => {
    if (!confirm("Reset the audience game? All audience scores are cleared and every phone starts again.")) return;
    S = { epoch: newEpoch(), players: {}, reveal: null, removed: [], qr: S.qr };
    save(); tellAll(); render();
  };

  // ---------- what the projector shows ----------
  let shown = null;
  db.on("aud", (v) => { shown = JSON.stringify(v || null); render(); });
  function publish(count) {
    const want = { qr: !!S.qr, link: linkStr, online: Math.min(count, MAX), max: MAX,
      reveal: S.reveal ? { name: S.reveal.name, score: S.reveal.score, at: S.reveal.at } : null };
    // only write when something changed (a main-game Reset clears it, so it's put back)
    if (JSON.stringify(want) !== shown) { shown = JSON.stringify(want); db.set("aud", want); }
  }

  // ---------- render (at most once a second, so a big crowd doesn't slow the host page) ----------
  let pendingT = null;
  function soon() { if (!pendingT) pendingT = setTimeout(() => { pendingT = null; render(); }, 1000); }
  function render() {
    const list = ranked();
    const now = Object.keys(seen).filter(online).length;
    $("statOnline").textContent = `${Math.min(now, MAX)} / ${MAX}`;
    $("statJoined").textContent = list.length;
    $("statDone").textContent = list.filter((p) => p.done).length;
    $("reveal").disabled = !list.length;
    $("reveal").textContent = S.reveal ? `🏆 Reveal again (now: ${list[0] ? list[0].name : "nobody"})` : "🏆 Reveal winner";
    $("unreveal").classList.toggle("hidden", !S.reveal);
    $("audWinner").textContent = S.reveal ? `Winner on the projector: ${S.reveal.name} · ${S.reveal.score} points` : "";
    publish(now);
  }
  render();
  setInterval(render, 3000);   // phones that stop checking in drop out of the count
};
