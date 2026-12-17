// One player's lane of ocean: the krill, the sea, the depth gauge, tier lines and effects.
// The projector shows two of these; each Chromebook shows its own player's one.
//
// The sea is painted in code in a soft style: a smooth gradient that darkens with depth, dark
// silhouettes of rock, kelp and coral along the trench walls, and drifting specks. Only the sky and
// ship at the surface come from the pixel art (assets/ocean.png).
window.KSSSea = (function () {
  const PX_PER_M = 2;            // screen px per metre
  const KRILL_Y = 272;           // the krill's line in a lane
  // water colour by depth [metres, r, g, b]
  const WATER = [[0, 59, 147, 184], [150, 42, 118, 170], [600, 30, 92, 145], [1500, 20, 64, 108],
                 [3000, 12, 40, 72], [5000, 7, 22, 42], [7000, 3, 10, 20], [9000, 2, 6, 12]];
  function water(m, a = 1) {
    let i = 0;
    while (i < WATER.length - 2 && m > WATER[i + 1][0]) i++;
    const A = WATER[i], B = WATER[i + 1], t = Math.max(0, Math.min(1, (m - A[0]) / (B[0] - A[0])));
    const c = [1, 2, 3].map((k) => Math.round(A[k] + (B[k] - A[k]) * t));
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }
  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- silhouettes (drawn once, in black; drawn faded over the water so they take its colour) ----------
  function kelp(ctx, x, y, h, r) {
    const sway = (r() - 0.5) * 50, steps = Math.floor(h / 15);
    ctx.lineCap = "round";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - h / 2, x + sway * 0.4, y - h); ctx.stroke();
    for (let k = 1; k < steps; k++) {
      const t = k / steps, px = x + sway * 2 * t * (1 - t) + sway * 0.4 * t * t, py = y - h * t;
      const len = 16 * (1 - t * 0.55);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px - len, py + len * 0.55); ctx.lineTo(px, py); ctx.lineTo(px + len, py + len * 0.55);
      ctx.stroke();
    }
  }
  function coral(ctx, x, y, len, ang, w, depth, r) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    ctx.lineCap = "round"; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    if (depth <= 0) return;
    const n = 2 + (r() < 0.35 ? 1 : 0);
    for (let k = 0; k < n; k++)
      coral(ctx, x2, y2, len * (0.62 + r() * 0.2), ang + (k - (n - 1) / 2) * (0.5 + r() * 0.3), Math.max(2, w * 0.68), depth - 1, r);
  }
  function rock(ctx, w, y, h, r) {
    // a ledge sticking out of the left wall, flat against it
    ctx.beginPath(); ctx.moveTo(0, y - h);
    const n = 9;
    for (let k = 0; k <= n; k++) {
      const t = k / n, a = -Math.PI / 2 + t * Math.PI;
      const rr = 0.75 + r() * 0.35;
      ctx.lineTo(Math.cos(a) * w * rr, y - h / 2 + Math.sin(a) * h / 2 * rr);
    }
    ctx.lineTo(0, y); ctx.closePath(); ctx.fill();
  }
  const CL_W = 230, CL_H = 520;
  let clusters = null;
  function makeClusters() {
    clusters = [];
    for (let n = 0; n < 10; n++) {
      const r = rng(9001 + n * 77);
      const c = document.createElement("canvas");
      c.width = CL_W; c.height = CL_H;
      const g = c.getContext("2d");
      g.fillStyle = g.strokeStyle = "#000";
      const base = CL_H - 10 - r() * 40, rw = 60 + r() * 70, rh = 50 + r() * 70;
      rock(g, rw, base, rh, r);
      if (r() < 0.6) rock(g, rw * 0.6, base - rh * 0.7, rh * 0.6, r);
      const top = base - rh * 0.9;
      const plants = 1 + Math.floor(r() * 3);
      for (let k = 0; k < plants; k++) {
        const px = 14 + r() * (rw * 0.85);
        if (r() < 0.55) kelp(g, px, top + r() * 20, 160 + r() * (CL_H - 260), r);
        else coral(g, px, top + 10, 28 + r() * 22, -Math.PI / 2 + (r() - 0.5) * 0.6, 7, 4, r);
      }
      clusters.push(c);
    }
  }

  // ---------- painting one lane view ----------
  let sky = null;
  const api = { PX_PER_M, paint, ver: 0 };   // ver changes when the sky art arrives, so lanes repaint
  const skyImg = new Image();
  skyImg.onload = () => { sky = skyImg; api.ver++; };
  skyImg.src = "assets/ocean.png";
  function wallX(m, side) {
    // jagged trench wall: grows wider with depth
    const base = 14 + Math.min(70, Math.max(0, m - 30) / 60);
    const n = (k) => { const r = rng(Math.floor(k) * 131 + side * 7); return r(); };
    const f = m / 22, t = f - Math.floor(f), a = n(f), b = n(f + 1);
    return base + (a + (b - a) * t) * 26;
  }
  function paint(ctx, W, H, d, ky = KRILL_Y) {
    if (!clusters) makeClusters();
    const topM = d - ky / PX_PER_M, botM = topM + H / PX_PER_M;
    const yOf = (m) => ky + (m - d) * PX_PER_M;
    const surfY = yOf(0);
    // water: smooth gradient for exactly the depths on screen
    const g = ctx.createLinearGradient(0, 0, 0, H);
    for (let k = 0; k <= 4; k++) { const m = topM + (botM - topM) * k / 4; g.addColorStop(k / 4, water(Math.max(0, m))); }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // a soft lighter column down the middle, like light from above
    const glow = ctx.createLinearGradient(0, 0, W, 0);
    glow.addColorStop(0, "rgba(120,190,240,0)"); glow.addColorStop(0.5, `rgba(120,190,240,${Math.max(0.04, 0.16 - d / 20000)})`); glow.addColorStop(1, "rgba(120,190,240,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, Math.max(0, surfY), W, H);

    // far layer of silhouettes (fainter, smaller), then near layer (darker)
    const BAND = 110;   // metres between clusters on each wall
    for (const [layer, alpha, scale, inset] of [[1, 0.2, 0.7, 50], [0, 0.5, 1, 0]]) {
      const b0 = Math.floor((topM - 40) / BAND), b1 = Math.ceil((botM + CL_H / PX_PER_M) / BAND);
      for (let b = Math.max(1, b0); b <= b1; b++) for (const side of [0, 1]) {
        const r = rng(b * 977 + side * 31 + layer * 5);
        if (r() < (layer ? 0.45 : 0.25)) continue;
        const m = b * BAND + r() * BAND * 0.6;
        const c = clusters[Math.floor(r() * clusters.length)];
        const w = CL_W * scale, h = CL_H * scale, y = yOf(m) - h;
        if (y > H || y + h < 0) continue;
        ctx.globalAlpha = alpha * Math.min(1, m / 120);
        if (side === 0) ctx.drawImage(c, inset, y, w, h);
        else { ctx.save(); ctx.translate(W - inset, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, w, h); ctx.restore(); }
      }
    }
    ctx.globalAlpha = 1;

    // trench walls
    for (const side of [0, 1]) {
      for (const [alpha, extra] of [[0.28, 18], [0.6, 0]]) {
        ctx.fillStyle = `rgba(2,6,14,${alpha})`;
        ctx.beginPath();
        const x0 = side ? W : 0;
        ctx.moveTo(x0, Math.max(surfY, 0));
        for (let y = Math.max(surfY, 0); y <= H + 16; y += 16) {
          const m = topM + y / PX_PER_M, x = wallX(m, side) + extra;
          ctx.lineTo(side ? W - x : x, y);
        }
        ctx.lineTo(x0, H + 16); ctx.closePath(); ctx.fill();
      }
    }

    // drifting specks (fixed in the water, so they stream past as the krill dives)
    const SB = 25;
    for (let b = Math.max(0, Math.floor(topM / SB)); b <= Math.ceil(botM / SB); b++) {
      const r = rng(b * 4099 + 3);
      for (let k = 0; k < 5; k++) {
        const m = b * SB + r() * SB, x = 30 + r() * (W - 60), rad = 0.8 + r() * 1.8, a = 0.15 + r() * 0.4;
        const y = yOf(m);
        if (m < 2 || y < -4 || y > H + 4) continue;
        ctx.fillStyle = `rgba(190,230,255,${a})`;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
        if (r() < 0.12) { ctx.strokeStyle = `rgba(190,230,255,${a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 14, y - 10, rad * 3, 0, 7); ctx.stroke(); }
      }
    }

    // sky and ship (pixel art) above the surface
    if (sky && surfY > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sky, 0, 0, 110, 72, 0, surfY - 68 * 4, 440, 288);
      ctx.imageSmoothingEnabled = true;
    }
  }
  return api;
})();

window.KSSLane = {
  // el: an empty .lane box (440×704). side "left" = gauge on the left (player 1), "right" = mirrored (player 2)
  // w, h: the lane's size; ky: the krill's line; kx: the krill's centre (defaults fit the projector)
  create(el, { side = "left", krill = "assets/krill-p1.png", w = 440, h = 704, ky = 272, kx: kxOpt } = {}) {
    const cfg = KSS_CONFIG, PX = KSSSea.PX_PER_M, KRILL_Y = ky, LANE_H = h, LANE_W = w;
    const right = side === "right";
    // canvas resolution: sharper on big or high-density screens, capped for slow Chromebooks
    const RES = Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * innerHeight / 900));
    const kx = kxOpt != null ? kxOpt : right ? w - 264 : 264;   // krill centre in the lane
    el.classList.add("lane", right ? "right" : "left");
    el.style.setProperty("--lw", w + "px"); el.style.setProperty("--lh", h + "px"); el.style.setProperty("--ky", ky + "px");
    el.innerHTML = `
      <canvas class="sea-cv" width="${LANE_W * RES}" height="${LANE_H * RES}"></canvas>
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
    ctx.scale(RES, RES);

    // ---------- dive animation ----------
    // Three parts: a short wind-up (a little rise), the dive itself (slow start, fast middle,
    // slow end), then it sinks a bit past the target and springs back to settle on it.
    let anim = { from: 0, to: 0, t0: 0, a: 0, m: 0, s: 0, dur: 1, up: 0, os: 0, peak: 1 };
    const quint = (u) => (u < 0.5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2);
    const depth = (now) => {
      const el = now - anim.t0, dist = anim.to - anim.from;
      if (el >= anim.dur || !dist) return anim.to;
      if (el < anim.a) return anim.from - anim.up * Math.sin(Math.PI * (el / anim.a));           // wind-up
      if (el < anim.a + anim.m) return anim.from + (dist + anim.os) * quint((el - anim.a) / anim.m);  // dive, past the mark
      const v = (el - anim.a - anim.m) / anim.s;                                                 // drift back up and settle
      return anim.to + anim.os * (1 + Math.cos(Math.PI * v)) / 2;
    };
    function setTarget(to, instant) {
      const now = performance.now(), from = instant ? to : depth(now);
      if (instant && to < anim.to) clearLines();   // new game
      const dist = to - from, ad = Math.abs(dist), sg = Math.sign(dist);
      const m = Math.min(4200, 1400 + ad * 2.2);
      anim = instant || !dist ? { from: to, to, t0: now, a: 0, m: 0, s: 0, dur: 1, up: 0, os: 0, peak: 1 }
        : { from, to, t0: now, a: 320, m, s: 900, dur: 320 + m + 900,
            up: sg * Math.min(6, 0.04 * ad), os: sg * Math.min(16, 4 + 0.012 * ad),
            peak: Math.max(40, (ad * 1.9) / (m / 1000)) };   // roughly the top speed, m/s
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
      const d = Math.max(0, depth(now));
      const key = Math.round(d * PX * 2) + ":" + KSSSea.ver;   // repaint only when the view has moved
      if (last.paint !== key) { last.paint = key; KSSSea.paint(ctx, LANE_W, LANE_H, d, KRILL_Y); }
      // the number skips the wind-up and the overshoot: it counts up during the dive and then holds
      const lo = Math.min(anim.from, anim.to), hi = Math.max(anim.from, anim.to);
      const shown = now >= anim.t0 + anim.a + anim.m ? anim.to : Math.min(hi, Math.max(lo, d));
      const label = (Math.round(shown / 10) * 10).toLocaleString("en-US") + "m";
      if (last.label !== label) { last.label = label; tag.textContent = label; }
      // light rays: start at the surface, then stay in view, fading as the krill goes deeper
      const ro = Math.max(0.18, 1 - d / 2500).toFixed(2), ry = Math.max(0, Math.round(KRILL_Y - d * PX));
      if (last.ro !== ro) { last.ro = ro; rays.style.opacity = ro; }
      if (last.ry !== ry) { last.ry = ry; rays.style.transform = `translateY(${ry - KRILL_Y}px)`; }
      drawRail(d);
      for (const l of lines) {
        l.el.style.transform = `translateY(${Math.round(KRILL_Y + (l.m - d) * PX)}px)`;
        if (!l.hit && d >= l.m - 0.5) { l.hit = true; l.el.classList.add("hit"); burst(5); }
      }
      const diving = now < anim.t0 + anim.a + anim.m && anim.to > anim.from;
      if (!anim.landed && anim.to > anim.from && now >= anim.t0 + anim.a + anim.m) { anim.landed = true; land(); }
      body(now, d);
      swim(now, diving);
    }

    // The krill's body follows the dive on springs, so it lags, overshoots and settles:
    // it tips nose-up in the wind-up, leans into the dive and stretches with speed, trails
    // a little behind the camera, then swings past level and wobbles to rest when it stops.
    const B = { t: 0, d: 0, rot: 0, rotV: 0, st: 0, stV: 0, y: 0, yV: 0 };
    const spring = (x, v, target, k, c, dt) => { v += (k * (target - x) - c * v) * dt; return [x + v * dt, v]; };
    function body(now, d) {
      const dt = Math.min(0.05, Math.max(0.001, (now - (B.t || now - 16)) / 1000));
      const vel = (d - B.d) / dt;
      B.t = now; B.d = d;
      const s = Math.max(-1, Math.min(1, vel / anim.peak));
      const el = now - anim.t0, windup = el >= 0 && el < anim.a && anim.to !== anim.from;
      [B.rot, B.rotV] = spring(B.rot, B.rotV, windup ? -18 * Math.sign(anim.to - anim.from) : 24 * s, 90, 12, dt);
      [B.st, B.stV] = spring(B.st, B.stV, 0.07 * Math.abs(s), 160, 20, dt);
      [B.y, B.yV] = spring(B.y, B.yV, -14 * s, 70, 11, dt);
      pose.style.transform = `translateY(${B.y.toFixed(2)}px) rotate(${B.rot.toFixed(2)}deg) scale(${(1 + B.st).toFixed(3)}, ${(1 - B.st * 0.6).toFixed(3)})`;
    }

    // touchdown at the bottom of the dive: a squash, a ring, a puff of silt and a pop on the depth tag
    function land() {
      B.stV -= 0.7; B.yV += 22;
      const color = anim.color || "#bfe9ff";
      const ring = document.createElement("span");
      ring.className = "fx-ring";
      ring.style.left = kx + "px"; ring.style.top = KRILL_Y + "px";
      ring.style.borderColor = color;
      fx.appendChild(ring);
      setTimeout(() => ring.remove(), 900);
      for (let i = 0; i < 14; i++) {
        const p = document.createElement("span");
        p.className = "fx-silt";
        p.style.left = kx + rand(-20, 20) + "px"; p.style.top = KRILL_Y + rand(4, 22) + "px";
        p.style.setProperty("--dx", rand(-110, 110).toFixed(0) + "px");
        p.style.setProperty("--dy", rand(-36, 10).toFixed(0) + "px");
        p.style.width = p.style.height = rand(6, 14).toFixed(0) + "px";
        p.style.animationDuration = rand(0.8, 1.4).toFixed(2) + "s";
        fx.appendChild(p);
        setTimeout(() => p.remove(), 1500);
      }
      tag.classList.remove("land"); void tag.offsetWidth; tag.classList.add("land");
    }

    // Idle swimming: a smooth eased bob between two heights, a little side-to-side drift, and a
    // small wandering tilt made of out-of-step waves, so it never looks like a loop.
    const krillImg = q(".krill img");
    const ph = Array.from({ length: 5 }, () => Math.random() * Math.PI * 2);
    const sp = 0.85 + Math.random() * 0.3;   // each krill swims at a slightly different pace
    let calm = 1;
    function swim(now, diving) {
      const t = (now / 1000) * sp;
      calm += ((diving ? 0.2 : 1) - calm) * 0.06;   // settle down while diving, ease back after
      const beat = t * 2.4 + ph[0];
      const y = -7 * (1 - Math.cos(beat)) * calm;                          // 0 → -14 px and back, eased at both ends
      const x = (4 * Math.sin(t * 0.7 + ph[1]) + 2 * Math.sin(t * 1.9 + ph[2])) * calm;
      // tilts up as it rises and down as it sinks, plus a slow wander
      const r = (5 * Math.sin(beat) + 3 * Math.sin(t * 1.1 + ph[3]) + 1.5 * Math.sin(t * 2.7 + ph[4])) * calm;
      // a small stretch on each upward stroke, squash at the bottom
      const sq = 0.04 * Math.sin(beat + 0.6) * calm;
      krillImg.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${(1 + sq).toFixed(3)}, ${(1 - sq).toFixed(3)})`;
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
      anim.color = color;
      let n = 0;
      const iv = setInterval(() => { burst(3); if (++n > Math.max(12, (anim.a + anim.m) / 130)) clearInterval(iv); }, 130);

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
