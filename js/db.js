// Tiny sync layer. Same API whether we use Firebase (across devices)
// or localStorage + BroadcastChannel (all tabs on one computer, for testing).
//   db.set(path, value)      db.update(path, {"a/b": v, ...})
//   db.on(path, callback)    db.now()  -> shared clock in ms
(function () {
  const cfg = window.KSS_CONFIG;
  const clone = (v) => (v === undefined || v === null ? null : JSON.parse(JSON.stringify(v)));
  const split = (p) => (p || "").split("/").filter(Boolean);

  function getAt(obj, parts) {
    for (const k of parts) {
      if (obj === null || typeof obj !== "object") return null;
      obj = obj[k];
    }
    return obj === undefined ? null : obj;
  }
  function setAt(root, parts, val) {
    if (!parts.length) return val === null || val === undefined ? {} : val;
    if (root === null || typeof root !== "object") root = {};
    let cur = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] === null || typeof cur[parts[i]] !== "object") cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    const last = parts[parts.length - 1];
    if (val === null || val === undefined) delete cur[last];
    else cur[last] = val;
    return root;
  }
  const join = (a, b) => [a, b].filter(Boolean).join("/");

  function LocalDB() {
    const KEY = "kss-dive-db";
    const channel = new BroadcastChannel("kss-dive");
    const listeners = new Set();
    const load = () => {
      try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
    };
    // If a listener writes while we're notifying (the host does: it reads an answer and
    // writes the reply), start over with fresh data so nobody is handed an old snapshot last.
    let notifying = false, again = false;
    const notify = () => {
      if (notifying) { again = true; return; }
      notifying = true;
      try {
        do {
          again = false;
          const root = load();
          for (const l of listeners) {
            l.cb(clone(getAt(root, l.parts)));
            if (again) break;
          }
        } while (again);
      } finally { notifying = false; }
    };
    channel.onmessage = notify;
    function write(fn) {
      localStorage.setItem(KEY, JSON.stringify(fn(load()) || {}));
      channel.postMessage(1);
      notify();
    }
    return {
      mode: "local",
      set(path, val) {
        write((r) => setAt(r, split(path), clone(val)));
        return Promise.resolve();
      },
      update(path, obj) {
        write((r) => {
          for (const k in obj) r = setAt(r, split(join(path, k)), clone(obj[k]));
          return r;
        });
        return Promise.resolve();
      },
      on(path, cb) {
        const l = { parts: split(path), cb };
        listeners.add(l);
        cb(clone(getAt(load(), l.parts)));
        return () => listeners.delete(l);
      },
      now: () => Date.now(),
    };
  }

  function FirebaseDB(conf) {
    if (!firebase.apps.length) firebase.initializeApp(conf);
    const db = firebase.database();
    let offset = 0, status = "connecting";
    const statusCbs = new Set();
    db.ref(".info/serverTimeOffset").on("value", (s) => (offset = s.val() || 0));
    db.ref(".info/connected").on("value", (s) => {
      status = s.val() ? "connected" : "connecting";
      statusCbs.forEach((cb) => cb(status));
    });
    // &room=practice keeps a practice game apart from the real one
    const root = "kssdive" + (window.KSS_ROOM_PARAM ? "-" + window.KSS_ROOM_PARAM : "");
    const ref = (p) => db.ref(join(root, p));
    return {
      mode: "firebase",
      set: (p, v) => ref(p).set(v === undefined ? null : v),
      update: (p, o) => ref(p).update(o),
      on(p, cb) {
        const r = ref(p);
        const h = (s) => cb(s.val());
        r.on("value", h);
        return () => r.off("value", h);
      },
      now: () => Date.now() + offset,
      status: () => status,
      onStatus(cb) { statusCbs.add(cb); cb(status); },
    };
  }

  // Player side of PeerJS: keeps a copy of what the host sends us, and forwards
  // our writes (answers, heartbeat) to the host. The host decides what we may change.
  function PeerClientDB(p) {
    const hostId = cfg.peerRoom + "-host";
    let mirror = {}, offset = 0, status = "connecting";
    let peer = null, conn = null, retryT = null, kicked = false;
    const listeners = new Set(), statusCbs = new Set();
    const setStatus = (s) => { if (s !== status) { status = s; statusCbs.forEach((cb) => cb(s)); } };
    const notify = () => listeners.forEach((l) => l.cb(clone(getAt(mirror, l.parts))));
    const retry = (ms = 2000) => { clearTimeout(retryT); if (!kicked) retryT = setTimeout(connect, ms); };

    function connect() {
      if (!peer || peer.destroyed) {
        peer = new Peer();
        peer.on("open", openConn);
        peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
        peer.on("error", () => { setStatus("connecting"); retry(); });
      } else if (peer.open) openConn();
      else if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} retry(); }
    }
    function openConn() {
      if (conn && conn.open) return;
      const c = peer.connect(hostId, { reliable: true });
      conn = c;
      c.on("open", () => { setStatus("connected"); c.send({ t: "hello", p }); });
      c.on("data", (m) => {
        if (m && m.t === "state") { offset = m.clock - Date.now(); mirror = m.data || {}; notify(); }
        if (m && m.t === "kicked") {
          kicked = true; clearTimeout(retryT); setStatus("kicked");
          setTimeout(() => { try { peer.destroy(); } catch (e) {} }, 200);
        }
      });
      const drop = () => { if (conn === c) conn = null; if (kicked) return; setStatus("connecting"); retry(); };
      c.on("close", drop);
      c.on("error", drop);
      setTimeout(() => { if (!c.open) { try { c.close(); } catch (e) {} drop(); } }, 7000);
    }
    const send = (m) => { if (conn && conn.open) conn.send(m); };
    connect();

    return {
      mode: "peerjs",
      set(path, val) { send({ t: "set", path, val: clone(val) }); return Promise.resolve(); },
      update(path, obj) { send({ t: "update", path, obj: clone(obj) }); return Promise.resolve(); },
      on(path, cb) {
        const l = { parts: split(path), cb };
        listeners.add(l);
        cb(clone(getAt(mirror, l.parts)));
        return () => listeners.delete(l);
      },
      now: () => Date.now() + offset,
      status: () => status,
      onStatus(cb) { statusCbs.add(cb); cb(status); },
    };
  }

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      // local files get the page's ?v= so the newest copy loads (see index.html)
      s.src = /^https?:/.test(src) || !window.KSS_V ? src : src + "?v=" + window.KSS_V;
      s.async = false;   // download alongside others, but still run in the order asked
      s.onload = res;
      s.onerror = () => { s.remove(); rej(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }
  // try each address in turn (in case the school filter blocks one)
  async function loadAny(srcs) {
    for (const src of srcs) { try { return await loadScript(src); } catch (e) {} }
    throw new Error("Could not load " + srcs[0]);
  }
  window.kssLoadPeerJS = () => window.Peer ? Promise.resolve() : loadAny([
    "js/vendor/peerjs.min.js",
    "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
    "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js",
  ]);

  const params = new URLSearchParams(location.search);
  const forceLocal = params.has("local") || cfg.sync === "local";
  // &room=something uses a separate PeerJS room (for practice runs that
  // shouldn't touch the real game). Every device must use the same room.
  if (/^[a-z0-9-]{4,40}$/i.test(params.get("room") || "")) { cfg.peerRoom = params.get("room"); window.KSS_ROOM_PARAM = params.get("room"); }
  // sync: "auto" uses Firebase once a config is pasted into config.js, PeerJS until then
  if (cfg.sync === "auto") cfg.sync = cfg.firebase ? "firebase" : "peerjs";
  if (cfg.sync === "firebase" && !cfg.firebase) cfg.sync = "peerjs";
  window.KSS_SYNC = forceLocal ? "local" : cfg.sync;
  window.kssLoadScript = loadScript;
  // Connect for one role: "host" | "projector" | "p1" | "p2"
  // both Firebase files download at once (they still run in order); asked twice, it loads once
  let fbLoading = null;
  window.kssLoadFirebase = () => {
    if (window.firebase && firebase.database) return Promise.resolve();
    const v = "10.12.2";
    return (fbLoading = fbLoading || Promise.all([
      loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-app-compat.js`),
      loadScript(`https://www.gstatic.com/firebasejs/${v}/firebase-database-compat.js`),
    ]).catch((e) => { fbLoading = null; throw e; }));
  };
  window.kssConnect = async (role) => {
    if (!forceLocal && cfg.sync === "firebase" && cfg.firebase) {
      await window.kssLoadFirebase();
      return FirebaseDB(cfg.firebase);
    }
    // PeerJS: players and the projector connect to the host page, from any device.
    if (!forceLocal && cfg.sync === "peerjs" && (role === "p1" || role === "p2" || role === "projector")) {
      await window.kssLoadPeerJS();
      return PeerClientDB(role);
    }
    return LocalDB();
  };
})();
