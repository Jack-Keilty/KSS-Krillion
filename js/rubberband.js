// RUBBER BANDING — keeps the game close so either player can win on the last prompt.
// Only runs on the host computer, and only when the host ticks "Rubber banding".
//
// From prompt START + 1 on (counting from 1), a correct answer from the player who is
// behind moves up the tiers, and one from the player who is ahead moves down, by as many
// tiers as it takes to close most of the gap. A blank or wrong answer is never
// changed. On the last prompt, whoever gave the rarer answer gets One in a Krillion,
// and the other gets the highest tier that still leaves them just short. If both answers
// are the same tier, the player who was behind going into the last prompt wins.
window.KSSRubber = (function () {
  const START = 2;        // leave the first two prompts alone
  const BAND = 70;        // points gap allowed before it steps in
  const BAND_LAST = 40;   // tighter on the prompt before the last one

  // the scoring tiers, lowest points first
  const ladder = () => KSS_TIER_ORDER.slice().sort((a, b) => KSSUI.tier(a).points - KSSUI.tier(b).points);
  const pts = (t) => (t ? KSSUI.tier(t).points : 0);

  // One answer on a middle prompt. gap = my total minus the other player's, before this prompt.
  // -> the tier to award (the same tier when nothing changes)
  function step(i, N, gap, tier) {
    if (!tier || i < START || i >= N - 1) return tier;
    // how much this answer should close: most of what's over the band, and all of it on the
    // prompt before the last (the other player's answer may not help)
    const last2 = i === N - 2;
    const need = (Math.abs(gap) - (last2 ? BAND_LAST : BAND)) * (last2 ? 1 : 0.6);
    if (need <= 0) return tier;
    const L = ladder(), at = L.indexOf(tier), top = L.length - 1;
    if (at < 0) return tier;
    let k = at;
    if (gap > 0) {   // ahead: step down until enough is taken off (never below the lowest tier)
      while (k > 0 && pts(tier) - pts(L[k]) < need) k--;
    } else {         // behind: step up, but One in a Krillion stays special for the last prompt
      const cap = at === top ? top : top - 1;
      while (k < cap && pts(L[k]) - pts(tier) < need) k++;
    }
    return L[k];
  }

  // The last prompt, with both answers in.
  // a, b: { tier, total (before this prompt), at (lock time) } -> { a: tier, b: tier, note }
  function last(a, b) {
    const L = ladder(), TOP = L[L.length - 1];
    if (!a.tier && !b.tier) return { a: null, b: null, note: "Neither player scored, so nothing changed." };
    // the rarer answer wins; same tier -> the comeback: whoever was behind going into the last
    // prompt; level going in -> whoever answered first
    let aWins = pts(a.tier) !== pts(b.tier) ? pts(a.tier) > pts(b.tier)
      : a.total !== b.total ? a.total < b.total
      : (a.at || Infinity) <= (b.at || Infinity);
    const W = aWins ? a : b, Lo = aWins ? b : a;
    const wTier = TOP, wEnd = W.total + pts(TOP);
    let lTier = Lo.tier;
    let note;
    if (Lo.tier) {
      // highest tier that still finishes behind; if even the lowest tier wins, keep the lowest
      lTier = L[0];
      for (const t of L) if (Lo.total + pts(t) < wEnd) lTier = t;
    }
    const lEnd = Lo.total + pts(lTier);
    const tie = pts(a.tier) === pts(b.tier);
    note = lEnd >= wEnd ? "The other player was too far ahead to catch."
      : tie && a.total === b.total ? "Same tier and level scores, so the first to answer wins."
      : tie ? "Same tier, so the comeback wins the game." : "Rarer answer wins the game.";
    return aWins ? { a: wTier, b: lTier, note } : { a: lTier, b: wTier, note };
  }

  return { START, step, last };
})();
