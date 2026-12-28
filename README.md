# Kinetic Bolometer

A 2D HTML5 Canvas puzzle-platformer set in an underground industrial facility. Aim your radiant sensor beam to detect hidden heat sources, spin up interconnected gear trains in sequence, harness dynamic wind gusts, align relay sensors, and power the final wind core.

## Levels
1. **Cobalt Intake** (`90s`) — Single-screen cobalt chamber with 4 hidden heat sources, a 3-gear drive/idler/turbine mechanism, and brushed metal catwalk platforms.
2. **The Twin Gear Chambers** (`120s`) — Two connected lanes (`LANE A // WEST` and `LANE B // EAST`) with upper/lower routes, moving platforms, 2 hidden heat targets (`T1`, `T2`), a required gear activation sequence (`SEQ 1` → `SEQ 2`), and a locked exit blast gate.
3. **Ultimate Wind Core** (`150s`) — Emerald/teal reactor chamber with a pulsing **Central Energy Core**, an 8-gear interconnected network, 4 hidden heat sources (`W1`–`W4`), 3 sequenced relay sensors (`S1` → `S2` → `S3`) projecting animated beams into the core, moving platforms, and a final exit gate.

## Controls
| Key / Input | Action |
|---|---|
| `A` / `D` or `ArrowLeft` / `ArrowRight` | Move left / right |
| `Space` / `W` or `ArrowUp` | Jump |
| `Mouse` | Aim the radiant sensor |
| `Hold Left Click` | Fire beam to scan hidden heat sources, spin gears, and align relay sensors |
| `P` | Pause / Resume game |
| `R` | Instant restart of the current level |
| `Enter` | Start game (from title) / Advance to next level |
| `Esc` | Return to title screen |

## Features
- Smooth physics with ground/air acceleration, gravity, fall-speed cap, and swept one-way moving-platform collision (with horizontal carry)
- Radiant sensor ray-circle alignment, animated beams, and visual/audio feedback (`Web Audio API`)
- Dynamic wind cycle alternating between **CALM** periods and strong **GUST** surges with a live **WIND** energy meter
- Counter-rotating interconnected gears with inverse radius-ratio speed transfer and required activation sequences
- Live HUD displaying level, countdown timer + progress bar, activated gears, heat target pills, thermal readout, pause, and restart
- Defeat (timeout) screen, per-level completion summary, and Final Victory screen after completing all 3 levels

## Technologies
- **HTML5 Canvas** (2D rendering, DPR-aware scaling)
- **JavaScript (ES Modules)** — Modular architecture with zero external dependencies
- **CSS3** — Underground industrial UI, hazard stripes, HUD meters, and overlays
- **Web Audio API** — Synthesized sound effects for locks, errors, and level completion

## Project Structure
```text
├── index.html      # Canvas entry point, title/pause/completion overlays, and HUD
├── css/
│   └── style.css   # Industrial cobalt theme styling, meters, and overlays
├── js/
│   ├── config.js   # Game states, palettes, physics, levels, wind, and gear configs
│   ├── audio.js    # Synthesized Web Audio API sound effects
│   ├── renderer.js # Layered 2D Canvas renderer (chambers, gears, core, beams, HUD tags)
│   └── game.js     # Game loop, input, collision, sensors, wind, timers, and state machine
└── README.md       # Documentation and run instructions
```

## Running Locally
Because the game uses ES modules, serve the folder over HTTP:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve -l 8000 .
```

Then open `http://localhost:8000` in any modern browser (Chrome, Edge, Firefox, Safari).

## Repository
`https://github.com/abiramiiramesh08-hub/kinetic-bolometer-mock.git`
