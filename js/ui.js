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
    const fit = () => { el.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / w, innerHeight / h)})`; };
    fit();
    addEventListener("resize", fit);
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
};
