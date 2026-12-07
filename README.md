# Pip and the Midnight Bell

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/exc-ana/point-and-click-game-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/exc-ana/point-and-click-game-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A tiny point-and-click adventure for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100, 50 places paid).

Pip, a young clockmaker's apprentice, must ring the Great Bell before midnight
or the Lantern Festival is cancelled. Explore four connected rooms, collect
and use items, solve three chained puzzles, meet two NPCs who remember what
you did, and find four secrets — all in about two minutes.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network, no build step, no libraries.

- **Click** a hotspot and Pip walks there, then acts at once.
- **Click** an inventory item, then a hotspot, to use it.
- **Hover** to see what answers back. Keys `1-4` select items, `L` opens
  Pip's notebook, `P` pauses, `R` restarts.

The chain: oil can → rusted tower door · brass gear → broken winch ·
dried fish → Milo the cat → winding key → the Great Clock → midnight.

## Files

- `main.ts` — the entrypoint: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `game/` — the game itself: `index.html` plus `src/` (one clear job per file:
  `config`, `random`, `world`, `state`, `dialogue`, `render`, `input`,
  `audio`, `shots`, `main`). All art is drawn in code; all sound is
  synthesized WebAudio. Nothing loads over the network.
- `screenshots/` — four real renders of the game's own code.
- `serve.ts` — a tiny static server for local playtesting.
- `shots.json` — the four screenshot definitions.

## License

MIT — see [LICENSE](LICENSE).
