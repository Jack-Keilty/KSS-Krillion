// Answer matching + autocorrect. Runs on the HOST only, so the answer
// list is never sent to the contestants' Chromebooks.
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

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  const keysOf = (ans) => [ans.answer, ...(ans.also || [])].map(norm).filter(Boolean);
  const allowedTypos = (len) => (len <= 3 ? 0 : len <= 5 ? 1 : len <= 9 ? 2 : 3);

  // -> {status:"empty"} | {status:"match", answer} | {status:"suggest", answer}
  //    | {status:"ambiguous"} (fits several answers, e.g. a last name two staff share) | {status:"nomatch"}
  function find(input, answers) {
    const n = norm(input);
    if (!n) return { status: "empty" };

    for (const ans of answers) if (keysOf(ans).includes(n)) return { status: "match", answer: ans };

    // partial name: "smith" -> "John Smith", or "mr john smith jr" -> "John Smith".
    // If the words fit several answers ("skating", a shared last name), ask for more: no guess.
    const it = n.split(" ").filter((t) => t.length >= 3);
    if (it.length) {
      const hits = answers.filter((ans) =>
        keysOf(ans).some((k) => {
          const kt = k.split(" ");
          return it.every((t) => kt.includes(t)) || kt.every((t) => n.split(" ").includes(t));
        })
      );
      if (hits.length === 1) return { status: "suggest", answer: hits[0] };
      if (hits.length > 1) return { status: "ambiguous" };
    }

    // close spelling
    let best = null, bestD = Infinity;
    for (const ans of answers) {
      for (const k of keysOf(ans)) {
        const d = lev(n, k);
        if (d <= allowedTypos(k.length) && d < bestD) { best = ans; bestD = d; }
      }
    }
    if (best) return { status: "suggest", answer: best };
    return { status: "nomatch" };
  }

  return { norm, find };
})();
