// Answer matching + autocorrect. Runs on the HOST only, so the answer
// list is never sent to the contestants' Chromebooks.
//
// The autocorrect is deliberately very forgiving: it only ever SUGGESTS an
// answer, and the player has to press Dive/Enter again to accept it.
window.KSSMatch = (function () {
  const TITLES = /^(mr|mrs|ms|miss|mx|dr|mme|madame|mlle|sir|coach|prof)\s+/;

  function norm(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(the|a|an)\s+/, "")
      .replace(TITLES, "");
  }

  const squash = (s) => s.replace(/ /g, "");

  // Rough "sounds like" spelling, so ph/f, c/k/s, z/s, y/i, doubled letters
  // and a plural s don't count as typos: "jupitor" ~ "jupiter", "hocky" ~ "hockey".
  function skel(s) {
    return squash(s)
      .replace(/^kn/, "n").replace(/^wr/, "r").replace(/wh/g, "w").replace(/rh/g, "r")
      .replace(/ph/g, "f").replace(/ck/g, "k").replace(/q/g, "k")
      .replace(/c(?=[eiy])/g, "s").replace(/c/g, "k")
      .replace(/z/g, "s").replace(/y/g, "i")
      .replace(/(.)\1+/g, "$1")
      .replace(/(.)s$/, "$1");
  }

  // Edit distance where swapping two neighbouring letters ("mras") costs 1, not 2.
  function dist(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let pp = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1);
        cur[j] = v;
      }
      pp = prev; prev = cur;
    }
    return prev[n];
  }

  const keysOf = (ans) => [ans.answer, ...(ans.also || [])].map(norm).filter(Boolean);

  // How many typos a word of this length may have: about 40% of it.
  const allowedTypos = (len) => (len <= 2 ? 0 : len <= 4 ? 1 : len <= 6 ? 2 : Math.max(3, Math.round(len * 0.4)));

  // Cheapest way to read input n as key k, or Infinity if it's too far off.
  // Lower is closer; anything finite is good enough to suggest.
  function cost(n, k) {
    let best = Infinity;
    const try_ = (d, allowed, extra) => { if (d <= allowed) best = Math.min(best, d + extra); };
    const ns = squash(n), ks = squash(k);

    // course codes ("SPH4U") are not words: only a slip of one key, and only if a digit was typed
    if (/\d/.test(ks)) return /\d/.test(ns) && dist(ns, ks) <= 1 ? 1 : Infinity;

    const lim = allowedTypos(ks.length);
    const sn = skel(n), sk = skel(k);

    try_(dist(n, k), lim, 0);                     // plain typos: "jupitr"
    try_(dist(ns, ks), lim, 0);                   // spaces: "figureskating", "ice  hockey"
    try_(dist(sn, sk), allowedTypos(Math.min(sn.length, sk.length)), 0.5); // sound-alike: "jupitor", "saskachewan"

    // the start of the answer, typos allowed: "saskat", "jupi", "britsh col"
    if (ns.length >= 4 && ns.length < ks.length) {
      const head = ks.slice(0, ns.length);
      try_(dist(ns, head), allowedTypos(ns.length) - 1, 1);
    }

    // word by word, so part of a name counts: "smith" -> "John Smith", and with
    // typos too: "mr bonsal". Each typed word that isn't in the answer costs extra.
    const nt = n.split(" "), kt = k.split(" ");
    if (nt.some((t) => t.length >= 3) && (nt.length < kt.length || nt.length > 1)) {
      let sum = 0;
      for (const t of nt) {
        if (kt.includes(t)) continue;
        if (t.length < 3) { sum += 1; continue; }
        let tb = Infinity;
        for (const u of kt) {
          if (/\d/.test(u)) continue;
          const d = dist(t, u), st = skel(t), su = skel(u), sd = dist(st, su);
          if (d <= allowedTypos(u.length)) tb = Math.min(tb, d);
          if (sd <= allowedTypos(Math.min(st.length, su.length))) tb = Math.min(tb, sd + 0.5);
          if (t.length >= 4 && t.length < u.length && dist(t, u.slice(0, t.length)) <= allowedTypos(t.length) - 1)
            tb = Math.min(tb, dist(t, u.slice(0, t.length)) + 1);
        }
        sum += tb;
      }
      try_(sum, Infinity, sum === 0 ? 0.25 : 0.5);
    }
    // all of the answer plus extra words: "mr john smith jr" -> "John Smith"
    if (nt.length > kt.length && kt.every((u) => nt.includes(u))) try_(nt.length - kt.length, Infinity, 0.5);
    return best;
  }

  const sharedStart = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };

  // -> {status:"empty"} | {status:"match", answer} | {status:"suggest", answer}
  //    | {status:"ambiguous"} (fits several answers, e.g. a last name two staff share) | {status:"nomatch"}
  function find(input, answers) {
    const n = norm(input);
    if (!n) return { status: "empty" };

    // an exact name or alias wins; if the same alias belongs to two answers, ask for more
    const exact = answers.filter((ans) => keysOf(ans).includes(n));
    if (exact.length === 1) return { status: "match", answer: exact[0] };
    if (exact.length > 1) return { status: "ambiguous" };

    // Otherwise the closest answer is suggested. On a tie, the one whose spelling
    // starts most like the input wins. Still tied (a last name two staff share,
    // "skating") -> ask for more instead of guessing.
    const ns = squash(n);
    let top = [], topC = Infinity, topS = -1;
    for (const ans of answers) {
      let c = Infinity, s = 0;
      for (const k of keysOf(ans)) {
        const kc = cost(n, k);
        const ksS = sharedStart(ns, squash(k));
        if (kc < c || (kc === c && ksS > s)) { c = kc; s = ksS; }
      }
      if (c === Infinity) continue;
      if (c < topC || (c === topC && s > topS)) { top = [ans]; topC = c; topS = s; }
      else if (c === topC && s === topS) top.push(ans);
    }
    if (top.length === 1) return { status: "suggest", answer: top[0] };
    if (top.length > 1) return { status: "ambiguous" };
    return { status: "nomatch" };
  }

  return { norm, find };
})();
