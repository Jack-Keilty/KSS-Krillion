// Small shared helpers
window.KSSUI = {
  // a tier's settings; a key that's missing from config.js (renamed mid-game, typo) shows grey
  // instead of crashing the page
  tier(key) {
    return (window.KSS_TIERS && KSS_TIERS[key]) || { name: String(key || "?"), points: 0, color: "#64748b" };
  },
  esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
  bubbles(n = 14) {
    const box = document.createElement("div");
    box.className = "bubbles";
    for (let i = 0; i < n; i++) {
      const b = document.createElement("span");
      const size = 4 + Math.random() * 12;
      b.style.left = Math.random() * 100 + "%";
      b.style.width = b.style.height = size + "px";
      b.style.animationDuration = 8 + Math.random() * 14 + "s";
      b.style.animationDelay = -Math.random() * 20 + "s";
      box.appendChild(b);
    }
    document.body.prepend(box);
  },
  // scale a fixed-size pixel-art stage to fit the window (letterboxed, centred)
  fitStage(el, w, h) {
    el.style.width = w + "px";
    el.style.height = h + "px";
    // On phones the on-screen keyboard sits over the page: a resize that only takes height
    // away while someone is typing is the keyboard, so keep the size the page had before it.
    let lastW = 0, lastH = 0;
    const typing = () => { const a = document.activeElement; return !!a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"); };
    const fit = () => {
      const W = innerWidth, H = innerHeight;
      const box = el.parentElement;
      if (lastH && W === lastW && H < lastH && typing()) { box.style.height = lastH + "px"; return; }   // hold still under the keyboard
      box.style.height = "";
      lastW = W; lastH = H;
      el.style.transform = `translate(-50%, -50%) scale(${Math.min(W / w, H / h)})`;
      if (scrollX || scrollY) scrollTo(0, 0);
    };
    fit();
    addEventListener("resize", fit);
    addEventListener("orientationchange", () => { lastH = 0; setTimeout(fit, 250); });
    document.addEventListener("focusout", () => setTimeout(() => { if (!typing()) fit(); }, 300));
    // keyboard open: mark the page so a layout can move things above it
    const kb = (on) => document.documentElement.classList.toggle("kb", on && matchMedia("(pointer: coarse)").matches);
    document.addEventListener("focusin", () => kb(typing()));
    document.addEventListener("focusout", () => setTimeout(() => kb(typing()), 50));
  },
  // one progress square: null = not answered yet (outlined in the player's colour),
  // otherwise filled with the answer's tier colour (grey for no points)
  pip(r, now) {
    if (!r) return `<i class="todo${now ? " now" : ""}"></i>`;
    const c = r.tier ? this.tier(r.tier).color : "#5b6b85";
    return `<i style="background:${c};border-color:${c}"></i>`;
  },
  // seconds left in the current prompt
  secondsLeft(game, db) {
    if (!game || game.phase !== "prompt") return 0;
    return Math.max(0, Math.ceil((game.endsAt - db.now()) / 1000));
  },
  // total points for a player, counting prompts < upTo (exclusive)
  total(resP, upTo) {
    let t = 0;
    for (let i = 0; i < upTo; i++) t += (resP && resP["q" + i] && resP["q" + i].points) || 0;
    return t;
  },
  fmtDepth(m) {
    return (m > 0 ? "-" : "") + Math.round(m).toLocaleString() + "m";
  },

  // The intro the host plays from the lobby: title, the matchup, the rules and the tiers, then
  // "get ready". About 8.5 seconds, then it fades out to show the game screen underneath.
  // o = { eyebrow, title, p1, p2, total, secs, me: "p1" | "p2" | undefined }
  // Bubble wipe: a wall of bubbles rises up the screen; fn runs at the moment the screen is
  // covered, so whatever it shows or hides swaps out of sight. Wipes that overlap share one.
  wipe(fn) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { fn && fn(); return; }
    const W = this._wipe;
    if (W && !W.covered) { if (fn) W.fns.push(fn); return; }
    const el = document.createElement("div");
    el.className = "bwipe";
    el.setAttribute("aria-hidden", "true");
    let html = '<div class="bw-foam"></div>';
    for (let i = 0; i < 70; i++) {
      const s = 14 + Math.random() ** 2 * 120;
      html += `<i style="left:${(Math.random() * 104 - 2).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;` +
        `--d:${(Math.random() * 0.5).toFixed(2)}s;--t:${(1 + Math.random() * 0.6).toFixed(2)}s;--x:${((Math.random() - 0.5) * 60).toFixed(0)}px"></i>`;
    }
    el.innerHTML = html;
    document.body.appendChild(el);
    const w = { fns: fn ? [fn] : [], covered: false };
    this._wipe = w;
    setTimeout(() => { w.covered = true; w.fns.forEach((f) => f()); }, 800);   // mid-hold of the cover
    setTimeout(() => { el.remove(); if (this._wipe === w) this._wipe = null; }, 1900);
  },
  // show an element behind a wipe, or take it away behind one
  wipeIn(el) { el.style.visibility = "hidden"; this.wipe(() => { el.style.visibility = ""; }); return el; },
  wipeOut(el) { if (el) this.wipe(() => el.remove()); },

  INTRO_MS: 8600,
  intro(o) {
    this.introStop(true);
    const esc = this.esc, cfg = window.KSS_CONFIG || {};
    const order = window.KSS_TIER_ORDER || Object.keys(window.KSS_TIERS || {});
    const tiers = order.map((k, i) => {
      const t = this.tier(k);
      return `<span class="in-tier" style="--tc:${t.color};--i:${i}"><b>${esc(t.name)}</b><small>+${t.points} · ${(t.points * (cfg.metersPerPoint || 10)).toLocaleString()}m</small></span>`;
    }).join("");
    const who = (p) => `<span class="in-name ${p}${o.me === p ? " me" : ""}">${esc(o[p])}${o.me === p ? "<small>that’s you!</small>" : ""}</span>`;
    const el = document.createElement("div");
    el.className = "intro";
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `
      <div class="in-scene s1"><div class="in-eyebrow">${esc(o.eyebrow)}</div><div class="in-title">${esc(o.title)}</div></div>
      <div class="in-scene s2"><div class="in-vs">${who("p1")}<span class="in-x">VS</span>${who("p2")}</div></div>
      <div class="in-scene s3"><div class="in-rules">${o.total} prompts · ${o.secs} seconds each</div>
        <div class="in-sub">The rarer your answer, the deeper you dive</div><div class="in-tiers">${tiers}</div></div>
      <div class="in-scene s4"><div class="in-go">Get ready to dive!</div></div>`;
    for (let i = 0; i < 18; i++) {
      const b = document.createElement("i");
      const s = 6 + Math.random() * 22;
      b.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-delay:${(Math.random() * 6).toFixed(2)}s;animation-duration:${(4 + Math.random() * 4).toFixed(2)}s`;
      el.appendChild(b);
    }
    document.body.appendChild(el);
    this.wipeIn(el);
    this._intro = el;
    this._introT = setTimeout(() => this.introStop(), this.INTRO_MS - 500);
  },
  introStop(instant) {
    clearTimeout(this._introT);
    if (!this._intro) return;
    if (instant) this._intro.remove(); else this.wipeOut(this._intro);
    this._intro = null;
  },
};
