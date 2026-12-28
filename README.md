# Kinetic Bolometer

A 2D HTML5 Canvas game set in an underground industrial facility.

## Phase 1
- Clean modular project structure (`index.html`, `css/style.css`, `js/config.js`, `js/renderer.js`, `js/game.js`)
- Underground industrial theme with steel pillars, riveted pipes, hazard stripes, flickering amber lamps, and ambient dust/steam particles
- Title screen overlay with a **Start Game** button (`Enter` to start, `Esc` to return to title)

## Phase 2
- Playable industrial character with facing direction, glowing cyan visor, and run animation bob
- Left / Right movement (`A`/`D` or Arrow keys) with acceleration and friction
- Jumping (`Space`, `W`, or `ArrowUp`) with gravity, velocity clamping, and ground detection
- Industrial catwalk platforms with one-way landing collision and chamber wall boundaries

## Running Locally
Because the game uses ES modules, serve the folder over HTTP:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
