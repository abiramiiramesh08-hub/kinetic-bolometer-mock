# Kinetic Bolometer

A 2D HTML5 Canvas game set in an underground industrial facility.

## Phase 1
- Clean modular project structure (`index.html`, `css/style.css`, `js/config.js`, `js/renderer.js`, `js/game.js`)
- Underground industrial theme with steel pillars, riveted pipes, hazard stripes, flickering amber lamps, and ambient dust/steam particles
- Title screen overlay with a **Start Game** button and keyboard shortcuts (`Enter` to start, `Esc` to return to title)
- Controllable bolometer unit (`WASD` / Arrow keys) with live thermal readout HUD

## Running Locally
Because the game uses ES modules, serve the folder over HTTP (for example with Python):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
