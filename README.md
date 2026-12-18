# KSS Krillion

A 1v1 "rarest answer wins" game for the KSS Winter Sendoff. Two contestants answer the
same 7 prompts on school Chromebooks. The projector shows their answers, rarity tiers and
dive depth live. Each contestant's Chromebook shows the prompt, their timer and their own dive
(tier, depth and progress squares), but never the other player's answer or score, and never the
answer list.

## The pages

Live site: **https://jack-keilty.github.io/KSS-Krillion/**

Everything is one page. Open the site and pick who the device is:

| Role | Open it on | What it shows | Direct link |
|---|---|---|---|
| **Player 1** | Chromebook 1 | Prompt, timer and answer box only | [`?role=player1`](https://jack-keilty.github.io/KSS-Krillion/?role=player1) |
| **Player 2** | Chromebook 2 | Prompt, timer and answer box only | [`?role=player2`](https://jack-keilty.github.io/KSS-Krillion/?role=player2) |
| **Host** | Your computer | Controls: start prompts, override scores, reset | [`?role=host`](https://jack-keilty.github.io/KSS-Krillion/?role=host) |
| **Projector** | Your computer, on the projector (F11 = full screen) | What the audience sees. Display only, no controls | [`?role=projector`](https://jack-keilty.github.io/KSS-Krillion/?role=projector) |

The direct links skip the picker, which makes them handy to bookmark on each device. The host page has a
"change role" link to get back to the picker. Old links like `player.html?p=1` still work and redirect.

The player page never loads `questions.js`. The answer list stays on your computer, and
answers are checked there.

## How a game runs

1. Open the host page, type both names and click **Save names**. The green dots show the Chromebooks are connected.
2. Click **Start prompt 1**. Both players get 30 seconds.
3. A player types an answer and presses **Dive** or Enter:
   - On the list: locked in.
   - Close spelling ("rudolf"): the box shows **"rudolf" → "Rudolph"**. Dive or Enter again confirms, or they can edit it.
     The autocorrect is very forgiving: a few typos or swapped letters ("satrun"), sound-alike spellings ("jupitor"),
     missing spaces ("figureskating"), just the start of a word ("sask") or part of a name ("bonsal") all get a suggestion.
     If it fits two answers equally well (a last name two staff share, "skating"), the player is asked to be more specific.
   - Not on the list: "No match — try again" (they can keep trying until time runs out).
   - Locked in: "🔒 Locked in! Waiting for [other player]".
4. The prompt ends the moment both players have locked in, or when the timer runs out. No answer = 0.
5. The projector shows both answers and the divers sink. Click **Start prompt 2**, and so on.
6. After prompt 7, click **Show final results**.

**Host override:** if a player types a real answer that isn't on your list, choose a tier from
the "Override" dropdown on the host page and it's accepted. You can also change any tier after
time's up.

**Kick:** next to each player's connection dot on the host page is a **Kick** button. It disconnects
every device using that player slot. Use it if the wrong Chromebook joined, or if two devices are on
the same slot (the host shows "⚠️ 2 devices"). The kicked device shows "The host removed this device",
and the player's answers so far are kept. Reloading the page on the right Chromebook lets it rejoin.

**Practice runs:** add `&room=` plus any name to every link (for example `?role=host&room=practice1`
and `?role=player1&room=practice1`). That uses a separate room, so a practice game never touches the real one.

**Live vs reveal:** the checkbox at the top decides whether the projector shows what players are
typing and their answers as they lock in, or hides both until time's up. When an answer is shown,
that player's krill sinks straight away: its tier card pops up, the Dive button presses, a bubble trail
follows it down and the depth tag counts up. The rarer half of the tiers get a big banner and a flash,
and the rarest tier adds sparkles. Dashed **tier lines** mark the border of every tier the dive passes
(Plankton, Schooler, Rare, …) and flash blue as the krill goes through them; set `line: false` on a tier
in `js/config.js` to leave it out (Too Clever is). Each Chromebook shows the same dive for its own
player, at the same moment the audience sees it.

**The look:** every screen uses the pixel-art concept. The projector is a fixed 1280×960 stage that
scales to fit the screen: each player's lane scrolls its ocean and depth gauge as their krill sinks
(2 px per metre, `PX_PER_M` in `js/lane.js`), and the depth map in the middle shows both krill on
grabber arms. The lane ocean is painted in code in a soft style (`KSSSea.paint` in `js/lane.js`): a
smooth gradient that darkens with depth, light rays, dark rock, kelp and coral silhouettes on the
trench walls, and drifting specks. Only the sky and ship at the surface come from `assets/ocean.png`. Behind everything is a soft deep-sea backdrop
with a vignette, and the frame is see-through. A subtle CRT effect (scanlines, RGB stripes and
curved-glass shading, strongest at the edges) sits over the whole page: `.crt` at the end of
`css/style.css`. The Chromebooks use a 1280×720 version of the same
style. The artwork is in `assets/` (scaled up 4× with crisp pixels), and the font is VT323 by Peter
Hull (SIL Open Font License) in `css/fonts/`.

**Intro:** in the lobby, the host's **🎬 Play intro** button plays a short intro (title, the matchup,
the rules and the tiers, then "Get ready to dive!") on the projector and both Chromebooks. Afterwards
they stay on the game screen until you start prompt 1. A device that connects after the intro has
started skips it, and **Replay intro** plays it again. **New game** brings the title screen back.

**Reopening an answer:** setting a player's Override to "0 · no points" while a prompt is still running
unlocks that player so they can answer again.

## Rubber banding (keeps it close)

Tick **🪢 Rubber banding** on the host page to keep the game close enough that either player can win on the last prompt. It stays on or off through a reset. Only the host page sees what it changes.

- **Prompts 1–2:** scored normally.
- **Prompts 3–6:** when one player is more than about 70 points ahead (40 on prompt 6), the leader's correct answers move down the tiers and the trailing player's move up, enough to close most of the gap. Blank or wrong answers are never changed, and One in a Krillion is saved for the last prompt.
- **Prompt 7:** both answers stay hidden until both are in or time runs out. Then the rarer answer gets One in a Krillion, and the other gets the highest tier that still finishes just behind. If both answers are the same tier, the player who was behind going into the last prompt wins (if scores were level, the first to answer wins). If the trailing player was simply too far behind, the leader still wins.
- **On the host page:** each changed answer shows its real tier ("🪢 was Plankton"), and a note after the last prompt says how the game was decided.
- The tuning numbers are at the top of `js/rubberband.js`.

## Audience game (single player)

People in the audience can play the same prompts on their own phones while the contestants play.
It's run from the **🏆 Audience game** panel at the bottom of the host page.

- **Join:** the panel shows the QR code and join link. Tick **Show the QR code on the projector** to
  put a big QR code on the projector with a live counter ("37 / 96 divers in the water"); untick it to
  go back to the game. The counter tops out at `audienceMax` in `js/config.js` (96: Firebase's free
  plan allows 100 devices at once and the main game uses 4). A phone that can't get a spot says the
  room may be full and joins when someone leaves.
- **The game** opens only from that link (`?role=audience`). Each player types a name, gets a 3-2-1,
  then plays the same prompts with the same timer, autocorrect and dive. Their phone scores each answer
  and sends the total to the host page straight away (a few bytes, so it's light on the network).
  Progress is saved on the phone, so a reload or a sleeping screen carries on.
- **🏆 Reveal winner**: most points wins; a tie goes to whoever finished first. The projector and the
  winner's phone flash in the One in a Krillion colour with confetti and a dancing krill. Everyone else
  sees "Thank you for playing" with their place. **Hide the winner** takes it off the projector.
- **Reset audience game** clears the audience scores and sends every phone back to the start.
  Resetting the main game doesn't touch the audience game.
- The audience phones load the answer list to score themselves, so the answers are visible to anyone
  who digs into the page (as they already are in this public repo).
- Testing on one computer: `?role=host&local` and `?role=projector&local`, then players at
  `?role=audience&local&pid=a`, `&pid=b`… (each `pid` is a separate test player).

## Editing questions

Open `js/questions.js`. Each prompt looks like this:

```js
{
  prompt: "Name one of Santa's reindeer",
  answers: [
    { answer: "Rudolph", tier: "plankton" },
    { answer: "Donner",  tier: "deep_cut", also: ["Donder", "Dunder"] },
  ],
},
```

`tier` is one of the keys on the left of `KSS_TIERS` in `js/config.js`: `plankton` 10 · `too_clever` 15 ·
`schooler` 30 · `rare` 60 · `deep_cut` 85 · `one_in_a_krillion` 100. The keys are internal labels only. To rename
a tier or change its colour, edit just its `name` and `color` there and everything on screen follows.
If you rename a key, change it in `KSS_TIER_ORDER` and in `questions.js` too. The host page shows a red
box listing any answer whose tier key doesn't exist.
Capitals, punctuation, accents, "the/a/an" and titles (Mr/Mrs/Ms/Dr/Coach) are ignored when matching.
For staff, "Ms. Anderson" automatically also accepts "Anderson" and "Mrs Anderson".

Timer length, number of prompts, the title and tier names/colours are in `js/config.js`.
The player colours (`--p1`, `--p2`) and the rest of the palette are at the top of `css/style.css`.
The "K.S.S. KRILLION" plate is part of `assets/frame.png`.

## How the devices connect (PeerJS, no accounts)

The host page on your computer is the hub. The two Chromebooks and the projector connect straight
to it using PeerJS. A free public PeerJS server only helps them find each other. The projector can
be any device or browser: a window on your computer (use the host page's "Open projector screen"
button and drag it onto the projector), or a separate computer plugged into the projector.

- The host page shows a green dot with **"Chromebooks can connect"** when it's ready, a green
  "connected" next to each player, and "📽️ projector connected".
- Until the projector reaches the host, it shows "Connecting to the host…". If that doesn't go away,
  check that the host page is open, and that both use the same link (and the same `&room=`, if you used one).
- If a Chromebook or your computer drops out, it reconnects on its own and picks up the current prompt.
- Keep the host page open for the whole game. If it closes, the Chromebooks wait until it's back.
  Scores are saved in your browser, so reopening the host page continues the same game.
- `peerRoom` in `js/config.js` is your game's private room name. Leave it as it is.

**If a school network blocks it:** the player page says "Connecting to the host" and never
gets past it. Switch to Firebase (below).

## Switching to Firebase (for networks that block PeerJS)

Firebase only needs ordinary web traffic, so it works on most school networks. Its terms require an
adult to own the project, so ask a teacher to set it up (about 5 minutes, free):

1. On console.firebase.google.com: **Create project** (Analytics off).
2. **Build → Realtime Database → Create database**, nearest location, **Start in locked mode**.
3. In the database's **Rules** tab, paste this and click **Publish** (lets the game read and write
   only its own data, with no 30-day expiry like test mode):

   ```json
   {
     "rules": {
       "$game": {
         ".read": "$game.beginsWith('kssdive') || $game.beginsWith('kssaud')",
         ".write": "$game.beginsWith('kssdive') || $game.beginsWith('kssaud')"
       }
     }
   }
   ```
4. **Project settings → General → Your apps → Web (`</>`)**, register the app, and copy the
   `firebaseConfig` object. It must have a `databaseURL` line.
5. Paste it into `js/config.js`, replacing `firebase: null`. With `sync: "auto"` the whole game
   (contestants, projector and the audience game) uses Firebase from then on. Commit and Sync Changes.

With Firebase, the host page says "· online (Firebase)". Kick still works (a kicked device can rejoin
by reloading), `&room=` practice games are kept separate, and the audience leaderboard counts who's
online on its own. The answer checking for the contestants still happens only on the host computer.

**If the school filter blocks the PeerJS code itself** (cdn.jsdelivr.net and unpkg.com): download
`https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js` on a network where it works and save
it as `js/vendor/peerjs.min.js`. The game checks there first.

## Testing on one computer

Open the site four times in browser tabs and pick a different role in each.
The player tabs connect through PeerJS exactly like the Chromebooks will. To test with no
internet at all, add `?local` to every link (for example `?role=player1&local`).

## Putting it online (GitHub Pages)

The repo is `Jack-Keilty/KSS-Krillion`. To turn on the site, go to **Settings → Pages**, set Source to
**Deploy from a branch**, choose the branch `main` and the folder `/ (root)`, and save. After a minute or two it's live at
https://jack-keilty.github.io/KSS-Krillion/. Every push to `main` updates the site.

## Before show day

- Test **at school, on the school Wi-Fi**: your computer opens the host page, and each Chromebook opens its
  player link. Both should show green "connected" on the host page. This is the most important test.
- Play one full practice game.
- On show day, open the host page **once only**. A second host tab blocks the room ("Room is busy").

### Slow Wi-Fi (the gym)

Every device keeps a copy of the game after it opens it once (see `sw.js`). A reload then loads instantly
from that copy whenever the Wi-Fi takes longer than about 2.5 seconds to answer, and the live game still
connects through Firebase as normal.

- **Open the game once on every device on good Wi-Fi beforehand**: your computer, both Chromebooks, and the
  projector. After an update, open it once more on each so they keep the newest copy.
- If the Wi-Fi drops for a moment, leave the pages open: Firebase reconnects by itself and sends anything
  that was waiting.
- Audience phones only send something when their score changes, so a full gym stays light.
