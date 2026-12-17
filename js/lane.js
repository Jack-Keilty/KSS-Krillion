// One player's lane of ocean: the krill, the scrolling sea, the depth gauge, tier lines and effects.
// The projector shows two of these; each Chromebook shows its own player's one.
//
// The sea is built once from assets/ocean.png. That art only covers 0–7,000 m at 0.4 px per metre,
// which made dives look tiny, so it is stretched to PX_PER_M by repeating its rows (keeping the
// dither pattern), then specks and sea creatures from the art are sprinkled back in.
window.KSSSea = (function () {
  const PX_PER_M = 2;            // screen px per metre (the original art was 0.4)
  const K = PX_PER_M / 4;        // art px per metre (the art is drawn at 4x)
  const W = 110, SURF = 68;      // art width; surface row (the krill line sits 68 art px down a lane)
  const OK = 0.1;                // the original art's art px per metre
  const FLOOR = 780;             // the seabed starts on this row of the original art
  let worldP = null;

  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function build(img) {
    const H0 = img.naturalHeight;
    const c0 = document.createElement("canvas");
    c0.width = W; c0.height = H0;
    const x0 = c0.getContext("2d");
    x0.drawImage(img, 0, 0);
    const src = x0.getImageData(0, 0, W, H0).data;
    const at = (x, y) => (y * W + x) * 4;
    const key = (x, y) => { const i = at(x, y); return (src[i] << 16) | (src[i + 1] << 8) | src[i + 2]; };

    // "detail" pixels: rare colours (creatures) and lone specks (all 8 neighbours differ)
    const count = new Map();
    for (let y = 0; y < H0; y++) for (let x = 0; x < W; x++) { const k = key(x, y); count.set(k, (count.get(k) || 0) + 1); }
    const TOP = SURF + 4;
    const detail = new Uint8Array(W * H0);
    for (let y = TOP; y < FLOOR; y++) for (let x = 0; x < W; x++) {
      const k = key(x, y);
      let lone = true;
      for (let dy = -1; dy <= 1 && lone; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < W && ny >= 0 && ny < H0 && key(nx, ny) === k) { lone = false; break; }
      }
      if (lone || count.get(k) < 100) detail[y * W + x] = 1;
    }
    // a clean copy of the water: details replaced by the same dither phase two rows away
    const clean = new Uint8ClampedArray(src);
    for (let y = TOP; y < FLOOR; y++) for (let x = 0; x < W; x++) {
      if (!detail[y * W + x]) continue;
      let from = null;
      for (const d of [2, -2, 4, -4, 6, -6, 8, -8]) {
        const yy = y + d;
        if (yy >= TOP && yy < FLOOR && !detail[yy * W + x]) { from = at(x, yy); break; }
      }
      const i = at(x, y);
      if (from === null) from = at(x > 0 ? x - 1 : x + 1, y);
      for (let c = 0; c < 4; c++) clean[i + c] = src[from + c];
    }
    // the details themselves: lone specks, and creatures (groups of touching detail pixels)
    const seen = new Uint8Array(W * H0), specks = [], sprites = [];
    for (let y = TOP; y < FLOOR; y++) for (let x = 0; x < W; x++) {
      if (!detail[y * W + x] || seen[y * W + x]) continue;
      const stack = [[x, y]], px = [];
      seen[y * W + x] = 1;
      while (stack.length) {
        const [cx, cy] = stack.pop();
        px.push([cx, cy]);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && nx < W && ny >= TOP && ny < FLOOR && detail[ny * W + nx] && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; stack.push([nx, ny]); }
        }
      }
      if (px.length <= 2) { px.forEach(([sx, sy]) => specks.push({ y: sy, i: at(sx, sy) })); continue; }
      const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]);
      const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx + 1, bh = Math.max(...ys) - by + 1;
      if (bw > 32 || bh > 32) continue;
      sprites.push({ x: bx, y: by, w: bw, h: bh, px: px.map(([sx, sy]) => ({ dx: sx - bx, dy: sy - by, i: at(sx, sy) })) });
    }

    // the world: sky as drawn, water stretched, seabed as drawn
    const floorM = (FLOOR - TOP) / OK;
    const floorAt = Math.round(TOP + floorM * K);
    const HW = floorAt + (H0 - FLOOR);
    const out = new ImageData(W, HW), o = out.data;
    const copyRow = (from, fy, ty) => { for (let x = 0; x < W; x++) { const a = at(x, fy), b = (ty * W + x) * 4; for (let c = 0; c < 4; c++) o[b + c] = from[a + c]; } };
    for (let y = 0; y < TOP; y++) copyRow(src, y, y);
    for (let y = TOP; y < floorAt; y++) {
      const oy = TOP + (y - TOP) / K * OK;
      copyRow(clean, Math.min(FLOOR - 2 + (y & 1), 2 * Math.floor(oy / 2) + (y & 1)), y);
    }
    for (let y = FLOOR; y < H0; y++) copyRow(src, y, floorAt + (y - FLOOR));
    const mapY = (sy) => TOP + (sy - TOP) / OK * K;
    const put = (x, y, i) => { if (x < 0 || x >= W || y < TOP || y >= floorAt) return; const b = (y * W + x) * 4; for (let c = 0; c < 4; c++) o[b + c] = src[i + c]; };
    const r = rng(20261216);
    const stretch = K / OK;   // how many times taller the water is now
    // specks: keep the art's density by scattering extra copies of each one nearby
    for (const s of specks) for (let j = 0; j < stretch; j++)
      put(Math.floor(r() * W), Math.round(mapY(s.y) + (r() - 0.5) * 60), s.i);
    // creatures: each at its own depth, plus a few copies at similar depths
    for (const sp of sprites) for (let j = 0; j < Math.ceil(stretch) - 1; j++) {
      const y0 = Math.round(mapY(sp.y) + (j ? (r() - 0.5) * 360 : 0));
      const x0 = j ? 18 + Math.floor(r() * (W - 36 - sp.w)) : sp.x;
      if (y0 < TOP + 8 || y0 + sp.h >= floorAt - 4) continue;
      for (const p of sp.px) put(x0 + p.dx, y0 + p.dy, p.i);
    }
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = HW;
    cv.getContext("2d").putImageData(out, 0, 0);
    return { canvas: cv, maxM: (HW - SURF - (704 - 272) / 4) / K };
  }

  function world() {
    if (!worldP) worldP = new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(build(img));
      img.onerror = rej;
      img.src = "assets/ocean.png";
    });
    return worldP;
  }
  return { PX_PER_M, K, SURF, W, world };
})();

window.KSSLane = {
  // el: an empty .lane box (440×704). side "left" = gauge on the left (player 1), "right" = mirrored (player 2)
  create(el, { side = "left", krill = "assets/krill-p1.png" } = {}) {
    const cfg = KSS_CONFIG, PX = KSSSea.PX_PER_M, KRILL_Y = 272, LANE_H = 704, LANE_W = 440;
    const right = side === "right";
    const kx = right ? 176 : 264;   // krill centre in the lane
    el.classList.add("lane", right ? "right" : "left");
    el.innerHTML = `
      <canvas class="sea-cv" width="${KSSSea.W}" height="${LANE_H / 4}"></canvas>
      <div class="rays"></div>
      <div class="glow" style="left:${kx}px"></div>
      <div class="lines"></div>
      <div class="krill" style="left:${kx - 60}px"><div class="flip"><div class="pose"><img src="${krill}" alt=""></div></div></div>
      <div class="lane-vig"></div>
      <div class="rail"><div class="rail-in"></div></div>
      <output class="dtag"></output>
      <div class="tierbox hidden"></div>
      <div class="fx"></div>`;
    const q = (c) => el.querySelector(c);
    const cv = q(".sea-cv"), ctx = cv.getContext("2d"), railIn = q(".rail-in"), tag = q(".dtag");
    const linesEl = q(".lines"), fx = q(".fx"), krillEl = q(".krill"), pose = q(".pose"), rays = q(".rays"), tierbox = q(".tierbox");
    let world = null, maxM = 7000;
    KSSSea.world().then((w) => { world = w.canvas; maxM = w.maxM; last.top = null; }).catch(() => {});

    // ---------- dive animation ----------
    let anim = { from: 0, to: 0, t0: 0, dur: 1 };
    const depth = (now) => {
      const t = Math.min(1, Math.max(0, (now - anim.t0) / anim.dur));
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // ease in-out
      return anim.from + (anim.to - anim.from) * e;
    };
    function setTarget(to, instant) {
      const now = performance.now(), from = instant ? to : depth(now);
      if (instant && to < anim.to) clearLines();   // new game
      anim = { from, to, t0: now, dur: instant ? 1 : Math.min(4200, 1400 + Math.abs(to - from) * 2.2) };
    }

    // ---------- tier lines: the borders between rarity tiers this dive passes ----------
    let lines = [];
    function clearLines() { lines = []; linesEl.innerHTML = ""; }
    function addLines(from, r) {
      clearLines();
      const pts = r.points || 0;
      KSS_TIER_ORDER.map((k) => [k, KSSUI.tier(k)])
        .filter(([, t]) => t.line !== false && t.points > 0 && t.points <= pts)
        .sort((a, b) => a[1].points - b[1].points)
        .forEach(([, t]) => {
          const m = from + t.points * cfg.metersPerPoint;
          const div = document.createElement("div");
          div.className = "tline";
          div.style.setProperty("--tc", t.color);
          div.innerHTML = `<span>${KSSUI.esc(t.name)}</span>`;
          linesEl.appendChild(div);
          lines.push({ m, el: div, hit: false });
        });
      // the krill comes to rest on the last line, so its label fades once reached (the tier card names it)
      if (lines.length) lines[lines.length - 1].el.classList.add("end");
    }

    // ---------- depth gauge ----------
    const ticks = [];
    function drawRail(d) {
      const top = d - KRILL_Y / PX, bot = top + LANE_H / PX, step = 25;
      const want = [];
      for (let m = Math.max(0, Math.floor(top / step) * step); m <= bot + step; m += step) want.push(m);
      while (ticks.length < want.length) {
        const t = document.createElement("div");
        t.className = "tk";
        t.innerHTML = "<i></i><span></span>";
        railIn.appendChild(t);
        ticks.push({ el: t, m: null });
      }
      ticks.forEach((t, i) => {
        const m = want[i];
        if (m === undefined) { if (t.m !== -1) { t.el.style.display = "none"; t.m = -1; } return; }
        if (t.m !== m) {
          t.m = m;
          t.el.style.display = "";
          const major = m % 100 === 0;
          t.el.classList.toggle("major", major);
          t.el.lastChild.textContent = major ? m.toLocaleString("en-US") : "";
        }
        t.el.style.transform = `translateY(${Math.round(KRILL_Y + (m - d) * PX)}px)`;
      });
    }

    const last = {};
    function frame(now) {
      const d = Math.max(0, depth(now)), dc = Math.min(d, maxM);
      const top = Math.round(dc * KSSSea.K);
      if (world && last.top !== top) {
        last.top = top;
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(world, 0, top, cv.width, cv.height, 0, 0, cv.width, cv.height);
      }
      const label = (Math.round(d / 10) * 10).toLocaleString("en-US") + "m";
      if (last.label !== label) { last.label = label; tag.textContent = label; }
      const ro = Math.max(0, 1 - d / 400).toFixed(2);
      if (last.ro !== ro) { last.ro = ro; rays.style.opacity = ro; rays.style.transform = `translateY(${Math.round(-d * PX)}px)`; }
      else if (+ro > 0) rays.style.transform = `translateY(${Math.round(-d * PX)}px)`;
      drawRail(d);
      for (const l of lines) {
        l.el.style.transform = `translateY(${Math.round(KRILL_Y + (l.m - d) * PX)}px)`;
        if (!l.hit && d >= l.m - 0.5) { l.hit = true; l.el.classList.add("hit"); burst(5); }
      }
      const diving = now < anim.t0 + anim.dur && anim.to > anim.from;
      if (last.diving !== diving) { last.diving = diving; pose.classList.toggle("diving", diving); }
    }

    // ---------- tier card and effects ----------
    function showResult(r) {
      tierbox.classList.toggle("hidden", !r);
      if (!r) return;
      const t = r.tier ? KSSUI.tier(r.tier) : null;
      const html = t
        ? `<div class="tier-name" style="background:${t.color}">${KSSUI.esc(t.name)}</div>
           <div class="tier-gain">+${r.points} points, ${(r.points * cfg.metersPerPoint).toLocaleString("en-US")}m deeper</div>`
        : `<div class="tier-name" style="background:#94a3b8">${r.raw ? "No match" : "No answer"}</div><div class="tier-gain">+0 points</div>`;
      if (last.card !== html) { last.card = html; tierbox.innerHTML = html; }
    }
    const rand = (a, b) => a + Math.random() * (b - a);
    const snap = (v) => Math.round(v / 4) * 4;
    function burst(n) {
      for (let i = 0; i < n; i++) {
        const b = document.createElement("span");
        b.className = "fx-bub";
        b.style.width = b.style.height = [8, 12, 16][Math.floor(Math.random() * 3)] + "px";
        b.style.left = snap(kx + rand(-50, 40)) + "px";
        b.style.top = snap(KRILL_Y + rand(-10, 30)) + "px";
        b.style.setProperty("--dx", snap(rand(-24, 24)) + "px");
        b.style.animationDuration = rand(1.2, 2) + "s";
        fx.appendChild(b);
        setTimeout(() => b.remove(), 2100);
      }
    }
    function celebrate(r) {
      tierbox.classList.remove("pop"); void tierbox.offsetWidth; tierbox.classList.add("pop");
      const pts = r ? r.points || 0 : 0;
      if (!pts) return;
      addLines(anim.from, r);
      const t = KSSUI.tier(r.tier), color = t.color;
      let n = 0;
      const iv = setInterval(() => { burst(3); if (++n > Math.max(12, anim.dur / 130)) clearInterval(iv); }, 130);

      // big banner + flash for the rarer half of the tiers; sparkles for the rarest
      const rank = KSS_TIER_ORDER.indexOf(r.tier);
      const top = r.tier === KSS_TIER_ORDER[KSS_TIER_ORDER.length - 1];
      if (rank >= Math.floor(KSS_TIER_ORDER.length / 2)) {
        const banner = document.createElement("div");
        banner.className = "fx-banner" + (top ? " top" : "");
        banner.style.left = kx + "px";
        banner.style.color = color;
        banner.textContent = t.name.toUpperCase() + "!";
        banner.style.fontSize = Math.min(top ? 76 : 64, Math.floor(700 / (t.name.length + 1))) + "px";
        fx.appendChild(banner);
        setTimeout(() => banner.remove(), 2600);
        const flash = document.createElement("div");
        flash.className = "fx-flash";
        flash.style.background = `radial-gradient(circle at ${kx}px ${KRILL_Y}px, ${color}, transparent 70%)`;
        fx.appendChild(flash);
        setTimeout(() => flash.remove(), 1400);
      }
      if (top) {
        krillEl.classList.remove("shake"); void krillEl.offsetWidth; krillEl.classList.add("shake");
        for (let i = 0; i < 20; i++) {
          const sp = document.createElement("span");
          sp.className = "fx-spark";
          sp.style.left = kx + "px";
          sp.style.top = KRILL_Y + "px";
          sp.style.setProperty("--dx", snap(rand(-180, 180)) + "px");
          sp.style.setProperty("--dy", snap(rand(-200, 160)) + "px");
          sp.style.background = color;
          fx.appendChild(sp);
          setTimeout(() => sp.remove(), 1300);
        }
      }
    }
    return { setTarget, depth, frame, showResult, celebrate, get target() { return anim.to; }, get anim() { return anim; } };
  },
};
