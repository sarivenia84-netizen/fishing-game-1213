# REELSHINE BAY

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/sarivenia84-netizen/fishing-game-1213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/sarivenia84-netizen/fishing-game-1213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)


A bright, original, offline 2D fishing game for Chrome. Spend 90-second days casting into a sunny cross-section bay, hook fish across three underwater zones, manage line tension, sell your catches, and build the perfect dockside setup. All art is drawn with Canvas 2D and every sound is synthesized with WebAudio—there are no libraries, asset downloads, or network requests.

## Run

Requires Node 22 and Chrome.

```sh
node --experimental-strip-types serve.ts
```

Open **http://localhost:8080**. No install or build step is needed.

## How to play

1. **Aim and cast:** Move the mouse to aim. Hold the left mouse button or **Space** to charge, then release to cast. A dotted arc previews the shot. Higher Rod Reach tiers cast farther.
2. **Choose a depth:** The hook sinks automatically through **A · Sunlit Shallows**, **B · Bluewater Midway**, and **C · Twilight Deep**. Hold mouse/Space to reel the lure upward; release to let it sink again. Rarer and more valuable species generally live deeper.
3. **Strike:** When the bobber dips and **! / STRIKE NOW!** appears, click or press Space within **1.2 seconds**. If you were already holding reel, release and press again to strike.
4. **Fight:** Hold mouse/Space to reel and release to ease tension. The red threshold moves and fish surge as they approach the surface. Keep the white tension marker out of the red; staying red too long snaps the line. Fill the catch progress to land the fish.
5. **Sell and upgrade:** Every landed fish is logged with its species, weight, and coin value. After dusk, review the ledger, then buy any of five tiers in four tracks: **Rod Reach**, **Reel Speed**, **Lure Rarity**, and **Line Strength**. Press **Enter** to begin the next day. Coins and gear persist for the current session; your best day is saved in localStorage.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Aim cast / operate shop |
| Hold + release left click or **Space** | Charge + cast |
| Hold left click or **Space** | Reel lure / reel during a fight |
| Click or **Space** on a bite | Strike and hook fish |
| **Enter** | Start / advance ledger / next day |
| **1–4** in shop | Buy Rod / Reel / Lure / Line upgrade |
| **← / →** in ledger | Change catch pages |
| **Esc** | Pause / resume |
| **M** | Mute / unmute synthesized audio |

## Hand-in

```sh
MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
```

This copies `game/` and available `screenshots/`, then writes `dossier.json` using the bundled Node 22 dossier builder.

## Source map

- `game/src/config.js` — dimensions, zones, rarity, upgrade prices, timing
- `game/src/water.js` — animated bay, dock, fisher, water, particles
- `game/src/fish.js` — 16 species, spawning, swimming, original fish rendering
- `game/src/line.js` — cast arc, bobber/hook, sinking, bite detection
- `game/src/fight.js` — tension minigame and catch arc
- `game/src/audio.js` — one-context WebAudio sound synthesis
- `game/src/hud.js` — title, HUD, prompts, pause
- `game/src/ledger.js` — complete catch log and species totals
- `game/src/shop.js` — four five-tier upgrade tracks
- `game/src/main.js` — input, game loop, state machine, persistence

MIT © 2026 sarivenia84-netizen
