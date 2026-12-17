// The audience game's connection between audience phones and the Audience Host page.
// It is separate from the main game: its own PeerJS room (peerRoom + "-aud"), so audience
// players can never reach the contestants' game or the host.
//
// Messages are tiny (a name and a score), so phones report after every answer.
// With &local in the address everything runs between tabs of one browser (testing).
window.KSSAud = (function () {
  const cfg = window.KSS_CONFIG;
  const hostId = () => cfg.peerRoom + "-aud";
  const local = () => window.KSS_SYNC === "local";
  const useFirebase = () => window.KSS_SYNC === "firebase" && cfg.firebase;

  // Firebase: phones write their latest score to kssaud/<room>/in/<id> and mark themselves
  // online (removed automatically when they disconnect); the host writes each phone's reply
  // to kssaud/<room>/out/<id>. Only changes are sent, so it stays light with a big audience.
  async function fbBase() {
    await window.kssLoadFirebase();
    if (!firebase.apps.length) firebase.initializeApp(cfg.firebase);
    return firebase.database().ref("kssaud/" + cfg.peerRoom);
  }

  // ---------- Audience Host side ----------
  // onMsg(id, message) for every message from an audience phone.
  // Returns { send(id, message) }.
  async function host(onMsg, onStatus) {
    const routes = new Map();   // player id -> function that sends to that phone
    if (local()) {
      const bc = new BroadcastChannel("kss-aud-" + cfg.peerRoom);
      bc.onmessage = (e) => {
        const d = e.data;
        if (!d || d.to !== "host" || !d.from) return;
        routes.set(d.from, (m) => bc.postMessage({ to: d.from, m }));
        onMsg(d.from, d.m);
      };
      onStatus("online", "Local test mode (this browser only)");
      return { send: (id, m) => { const r = routes.get(id); if (r) r(m); } };
    }

    if (useFirebase()) {
      const B = await fbBase();
      firebase.database().ref(".info/connected").on("value", (snap) =>
        snap.val() ? onStatus("online", "Audience phones can join (Firebase)") : onStatus("connecting", "Connecting to Firebase…"));
      const fromPhone = (snap) => { const m = snap.val(); if (m && typeof m === "object") onMsg(snap.key, { ...m, id: snap.key }); };
      B.child("in").on("child_added", fromPhone);
      B.child("in").on("child_changed", fromPhone);
      const alive = new Set();
      B.child("online").on("child_added", (snap) => { alive.add(snap.key); onMsg(snap.key, { t: "ping", id: snap.key }); });
      B.child("online").on("child_removed", (snap) => { alive.delete(snap.key); onMsg(snap.key, { t: "bye", id: snap.key }); });
      setInterval(() => alive.forEach((id) => onMsg(id, { t: "ping", id })), 5000);   // keeps them counted as playing
      const last = {};
      return {
        send(id, m) {
          const j = JSON.stringify(m);
          if (last[id] === j) return;   // only write changes
          last[id] = j;
          B.child("out/" + id).set(m);
        },
      };
    }

    await window.kssLoadPeerJS();
    let peer = null;
    function open() {
      onStatus("connecting", "Connecting to the PeerJS server…");
      peer = new Peer(hostId());
      peer.on("open", () => onStatus("online", "Audience phones can join · room " + cfg.peerRoom));
      peer.on("connection", (conn) => {
        conn.on("data", (m) => {
          if (!m || typeof m.id !== "string" || m.id.length > 40) return;
          if (conn.kssId !== m.id) {
            conn.kssId = m.id;
            routes.set(m.id, (msg) => { if (conn.open) conn.send(msg); });
          }
          onMsg(m.id, m);
        });
        const drop = () => { if (conn.kssId) onMsg(conn.kssId, { t: "bye", id: conn.kssId }); };
        conn.on("close", drop);
        conn.on("error", drop);
      });
      peer.on("disconnected", () => {
        onStatus("connecting", "Lost the PeerJS server, reconnecting… (phones already connected keep working)");
        setTimeout(() => { if (!peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 1500);
      });
      peer.on("error", (e) => {
        if (e.type === "unavailable-id") {
          onStatus("error", "Audience room is busy: is the Audience Host page open somewhere else? Retrying in 5s…");
          peer.destroy();
          setTimeout(open, 5000);
        } else if (e.type !== "peer-unavailable") {
          onStatus("error", "PeerJS problem (" + e.type + "). Retrying…");
          if (peer.destroyed) setTimeout(open, 3000);
        }
      });
    }
    open();
    return { send: (id, m) => { const r = routes.get(id); if (r) r(m); } };
  }

  // ---------- Audience phone side ----------
  // hooks.onOpen() when a connection opens (send a hello), hooks.onMsg(message) for host messages,
  // hooks.onStatus("connecting" | "connected"). Returns { send(message) }.
  async function client(id, hooks) {
    if (local()) {
      const bc = new BroadcastChannel("kss-aud-" + cfg.peerRoom);
      bc.onmessage = (e) => { const d = e.data; if (d && d.to === id) { hooks.onStatus("connected"); hooks.onMsg(d.m); } };
      setTimeout(hooks.onOpen, 50);
      return { send: (m) => bc.postMessage({ to: "host", from: id, m: { ...m, id } }) };
    }

    if (useFirebase()) {
      const B = await fbBase();
      const me = B.child("online/" + id);
      firebase.database().ref(".info/connected").on("value", (snap) => {
        if (!snap.val()) { hooks.onStatus("connecting"); return; }
        me.onDisconnect().remove();
        me.set(true);
        hooks.onOpen();
      });
      B.child("out/" + id).on("value", (snap) => { const m = snap.val(); if (m) { hooks.onStatus("connected"); hooks.onMsg(m); } });
      return {
        send(m) {
          if (m.t === "ping") return;   // Firebase tracks who's online by itself
          B.child("in/" + id).set(JSON.parse(JSON.stringify({ ...m, id })));
        },
      };
    }

    await window.kssLoadPeerJS();
    let peer = null, conn = null, retryT = null;
    const retry = (ms = 2500) => { clearTimeout(retryT); retryT = setTimeout(connect, ms); };
    function connect() {
      if (!peer || peer.destroyed) {
        peer = new Peer();
        peer.on("open", openConn);
        peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
        peer.on("error", () => { hooks.onStatus("connecting"); retry(); });
      } else if (peer.open) openConn();
      else if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} retry(); }
    }
    function openConn() {
      if (conn && conn.open) return;
      const c = peer.connect(hostId(), { reliable: true });
      conn = c;
      c.on("open", () => hooks.onOpen());
      c.on("data", (m) => { hooks.onStatus("connected"); hooks.onMsg(m); });
      const drop = () => { if (conn === c) conn = null; hooks.onStatus("connecting"); retry(); };
      c.on("close", drop);
      c.on("error", drop);
      setTimeout(() => { if (!c.open) { try { c.close(); } catch (e) {} drop(); } }, 8000);
    }
    connect();
    return { send: (m) => { if (conn && conn.open) conn.send({ ...m, id }); } };
  }

  return { host, client };
})();

// The winner celebration: flashes the One in a Krillion colour, rains confetti in every tier
// colour and bounces a big krill. Used on the winner's phone and on the Audience Host page.
// Returns the element (remove it to stop).
window.KSSAudFx = {
  // draws a QR code for text into el (loads the small QR library the first time)
  async qr(el, text) {
    if (!window.qrcode) {
      for (const src of ["https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js",
                         "https://unpkg.com/qrcode-generator@1.4.4/qrcode.js"]) {
        try { await kssLoadScript(src); break; } catch (e) {}
      }
    }
    if (!window.qrcode) { el.innerHTML = '<span class="muted">QR code unavailable: share the link instead.</span>'; return; }
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  },
  win(parent, html) {
    const order = window.KSS_TIER_ORDER || Object.keys(window.KSS_TIERS || {});
    const top = KSSUI.tier(order[order.length - 1]).color;
    const colors = order.map((k) => KSSUI.tier(k).color);
    const el = document.createElement("div");
    el.className = "aud-win";
    el.style.setProperty("--win", top);
    el.innerHTML = `<div class="aud-win-flash"></div><div class="aud-win-rays"></div>
      <img class="aud-win-krill" src="assets/krill-p1.png" alt="">
      <div class="aud-win-body">${html}</div>`;
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i");
      c.className = "aud-confetti";
      const w = 6 + Math.random() * 10;
      c.style.cssText = `left:${Math.random() * 100}%;width:${w}px;height:${w * (0.4 + Math.random())}px;` +
        `background:${colors[i % colors.length]};animation-duration:${(2.2 + Math.random() * 2.8).toFixed(2)}s;` +
        `animation-delay:${(-Math.random() * 5).toFixed(2)}s;--spin:${Math.round(360 + Math.random() * 720)}deg;--drift:${Math.round((Math.random() - 0.5) * 160)}px`;
      el.appendChild(c);
    }
    parent.appendChild(el);
    return KSSUI.wipeIn(el);
  },
};
