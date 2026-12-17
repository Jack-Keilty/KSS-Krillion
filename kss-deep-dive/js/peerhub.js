// Host side of PeerJS. Runs inside host.html on your computer.
// The Chromebooks connect here. Each one only receives what a contestant may see:
// the game state, the player names, and its OWN answer feedback. Never answers,
// tiers, scores or the other player's attempts.
window.KSSHub = {
  start(db, onStatus) {
    const cfg = window.KSS_CONFIG;
    const hostId = cfg.peerRoom + "-host";
    const conns = new Set();
    let last = {};
    let peer = null;

    // the only things a player is allowed to write
    const allowed = (p, path) => path === "sub/" + p || path === "presence/" + p;

    function push(conn) {
      if (!conn.open || !conn.kssP) return;
      const p = conn.kssP;
      conn.send({
        t: "state",
        clock: Date.now(),
        data: { game: last.game || null, names: last.names || null, fb: { [p]: (last.fb && last.fb[p]) || null } },
      });
    }

    function open() {
      onStatus("connecting", "Connecting to the PeerJS server…");
      peer = new Peer(hostId);
      peer.on("open", () => onStatus("online", `Chromebooks can connect · room ${cfg.peerRoom}`));
      peer.on("connection", (conn) => {
        conns.add(conn);
        conn.on("data", (m) => {
          if (!m) return;
          if (m.t === "hello") { conn.kssP = m.p === "p2" ? "p2" : "p1"; push(conn); }
          else if (m.t === "set" && conn.kssP && allowed(conn.kssP, m.path)) db.set(m.path, m.val);
        });
        conn.on("close", () => conns.delete(conn));
        conn.on("error", () => conns.delete(conn));
      });
      peer.on("disconnected", () => {
        onStatus("connecting", "Lost the PeerJS server, reconnecting… (already-connected Chromebooks keep working)");
        setTimeout(() => { if (!peer.destroyed) try { peer.reconnect(); } catch (e) {} }, 1500);
      });
      peer.on("error", (e) => {
        if (e.type === "unavailable-id") {
          onStatus("error", "Room is busy: is the host page open in another tab or computer? Retrying in 5s…");
          peer.destroy();
          setTimeout(open, 5000);
        } else if (e.type === "peer-unavailable") {
          // ignore
        } else {
          onStatus("error", "PeerJS problem (" + e.type + "). Retrying…");
          if (peer.destroyed) setTimeout(open, 3000);
        }
      });
    }

    db.on("", (root) => { last = root || {}; conns.forEach(push); });
    setInterval(() => conns.forEach(push), 2000); // keeps the players' clocks in sync
    open();
  },
};
