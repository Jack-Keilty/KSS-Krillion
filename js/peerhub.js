// Host side of PeerJS. Runs inside host.html on your computer.
// The Chromebooks connect here. Each one only receives what a contestant may see:
// the game state, the player names, its OWN answer feedback and its OWN results (so it can
// show its own dive). Never the answer list, or the other player's answers or score.
// The projector also connects here (from any device). It gets the audience view:
// answers, tiers, scores and live typing, but no answer list, and it can't change anything.
window.KSSHub = {
  start(db, onStatus, onDevices) {
    const cfg = window.KSS_CONFIG;
    const hostId = cfg.peerRoom + "-host";
    const conns = new Set();
    let last = {};
    let peer = null;
    const blocked = new Set();   // devices kicked this session (until they reload)

    function report() {
      if (!onDevices) return;
      const count = { p1: 0, p2: 0, projector: 0 };
      conns.forEach((c) => { if (c.open && c.kssP) count[c.kssP]++; });
      onDevices(count);
    }
    function boot(conn) {
      try { conn.send({ t: "kicked" }); } catch (e) {}
      setTimeout(() => { try { conn.close(); } catch (e) {} }, 400);
      conns.delete(conn);
    }

    // the only things a player is allowed to write
    const allowed = (p, path) => p !== "projector" && (path === "sub/" + p || path === "presence/" + p || path === "typing/" + p);

    function push(conn) {
      if (!conn.open || !conn.kssP) return;
      const p = conn.kssP;
      if (p === "projector") {
        conn.send({ t: "state", clock: Date.now(), data: {
          game: last.game || null, names: last.names || null, res: last.res || null,
          typing: last.typing || null, locks: last.locks || null, aud: last.aud || null } });
        return;
      }
      conn.send({
        t: "state",
        clock: Date.now(),
        data: { game: last.game || null, names: last.names || null, locks: last.locks || null,
                fb: { [p]: (last.fb && last.fb[p]) || null },
                res: { [p]: (last.res && last.res[p]) || null } },   // their own results only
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
          if (m.t === "hello") {
            if (blocked.has(conn.peer)) return boot(conn);
            conn.kssP = m.p === "p2" ? "p2" : m.p === "projector" ? "projector" : "p1";
            push(conn); report();
          }
          else if (m.t === "set" && conn.kssP && allowed(conn.kssP, m.path)) db.set(m.path, m.val);
        });
        conn.on("close", () => { conns.delete(conn); report(); });
        conn.on("error", () => { conns.delete(conn); report(); });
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

    return {
      // Disconnect every device using this player slot. The device shows
      // "removed by the host"; reloading the page lets it join again.
      kick(p) {
        conns.forEach((c) => { if (c.kssP === p) { blocked.add(c.peer); boot(c); } });
        db.set("presence/" + p, null);
        report();
      },
    };
  },
};
