# Lantern Alley — a spot-the-difference game

[![bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kiko719/lantern-alley-kiko-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kiko719/lantern-alley-kiko-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Three paintings, each copied with a few quiet lies. A night-market alley
under paper lanterns, a fishing harbor at first light, and a tea garden
after rain — every scene is drawn procedurally on canvas (no images, no
fonts, no network), twice from the same code: the original, and the copy
with 7, 8, or 9 differences hiding in it.

Click a difference on **either** picture. Found differences get a green
ring and a tick on **both** panels, a toast names what changed ("The alley
cat curled its tail"), and the big red counter always says how many are
still hiding. Wrong clicks cost 5 seconds; three hints per scene circle a
hiding place for 75 points; finishing early banks a time bonus.

## Play

- Mouse: click a difference on either panel; Hint / Restart buttons below.
- Keyboard: arrow keys steer the brass crosshair (it hops between panels),
  Enter/Space marks, Tab switches panel, H hint, R restart, 1–3 scenes,
  M sound on/off. Chimes are synthesized with WebAudio — no sound files.
- Serve the folder statically and open `game/index.html`, e.g.
  `python3 -m http.server` then http://localhost:8000/game/

## Layout

- `game/index.html` — page shell; `game/src/main.js` — game loop, HUD,
  input, markers, screenshot presets (`?shot=1..4`)
- `game/src/art.js` — the three procedural paintings (original + copy)
- `game/src/levels.js` — difference table (position, radius, label)
- `game/src/audio.js` — synthesized chimes
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via
  `vendor/makefun-game.ts` (kit copy, unchanged)

## License

MIT — see [LICENSE](LICENSE).
