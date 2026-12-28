# Kinetic Bolometer

A 2D HTML5 Canvas game set in an underground cobalt industrial facility.

## Phase 1
- Clean modular project structure (`index.html`, `css/style.css`, `js/config.js`, `js/renderer.js`, `js/game.js`)
- Underground industrial theme with steel pillars, riveted pipes, hazard stripes, flickering amber lamps, and ambient dust/steam particles
- Title screen overlay with a **Start Game** button (`Enter` to start, `Esc` to return to title)

## Phase 2
- Playable industrial character with facing direction, glowing cyan visor, and run animation bob
- Left / Right movement (`A`/`D` or Arrow keys) with acceleration and friction
- Jumping (`Space`, `W`, or `ArrowUp`) with gravity, velocity clamping, and ground detection
- Industrial catwalk platforms with one-way landing collision and chamber wall boundaries

## Phase 3
- Underground cobalt chamber color palette and atmospheric cobalt lighting
- Single-screen layout with 4 reachable, safe-jumping brushed metal platforms
- Glowing cobalt reactor columns with containment rings
- Decorative rotating interlocking gears mounted in the background wall

## Phase 4
- Mouse-aimed rotating radiant sensor mechanism mounted on the player
- Visible calibration beam that energizes on left-click hold
- Calibration target node with ray-circle alignment detection, lock-on ring feedback, and live HUD status (`CHAMBER ACTIVE`, `ALIGNED - CLICK`, `BEAM ACTIVE`, `SENSOR LOCKED`)

## Phase 5
- 4 hidden heat sources placed throughout the first chamber
- Heat sources stay hidden until the player aims the sensor beam at them and holds left-click to reveal them
- Glowing amber/red thermal bloom effects and a live `HEAT X/4` counter in the HUD (`ALL SOURCES FOUND` when complete)

## Running Locally
Because the game uses ES modules, serve the folder over HTTP:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
