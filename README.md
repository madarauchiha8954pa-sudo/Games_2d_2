# Chameleon Inclinometer

Chameleon Inclinometer is a 2D HTML5 Canvas puzzle-survival platformer. Move through a colourful jungle, transport cargo across switchbacks, adjust pigment-shift inclinometer nodes, avoid unstable tiles, and evade camouflage predators.

## Features

- Two playable levels
- Custom Canvas renderer and physics
- Player movement and jumping
- Physical cargo carrying, balance, and tipping
- Multi-node pigment-shift inclinometer
- Steep switchback platforms
- Level 2 unstable tiles with exact two-second collapse timers
- Camouflage predators with idle, watching, alert, hunting, and recovery states
- Checkpoints, failure, restart, and level progression
- Responsive UI, HUD, particles, Web Audio, and mute control

## Technology

- HTML5 Canvas
- Vanilla JavaScript modules
- CSS
- Custom game loop and collision detection
- No external game engine or runtime dependency

## Run

Serve the project directory over HTTP:

```powershell
python -m http.server 8080
```

Open `http://localhost:8080` in a browser.

## Controls

| Action | Controls |
|---|---|
| Move | A / D or Left / Right arrows |
| Jump | Space |
| Carry / release cargo | E |
| Switch inclinometer node | Left bracket / Right bracket |
| Shift pigment state | Up / Down arrows |
| Pause / resume | Escape |
| Restart / recover | R |
| Mute / unmute | M |
| Select menu level | 1 / 2 |
| Start | Enter |

## Levels

### Level 1: The First Shift

A guided route introduces movement, cargo, the inclinometer, stability, switchbacks, and the destination. It contains no predators or unstable tiles.

### Level 2: Eyes in the Vines

An advanced route combines four pigment nodes, unstable floor tiles, narrow elevations, predator detection, pursuit, and cargo balance. Level 2 unlocks after Level 1 is completed.

## Project Structure

- `index.html` - Game entry point
- `styles.css` - Responsive page and Canvas styling
- `src/main.js` - Main loop and system integration
- `src/environment.js` - Jungle rendering
- `src/player.js` - Player physics and rendering
- `src/cargo.js` - Cargo transportation and tipping
- `src/inclinometer.js` - Pigment nodes and balance network
- `src/unstableTiles.js` - Two-second tile countdown and collapse
- `src/predator.js` - Predator states and pursuit
- `src/checkpoints.js` - Checkpoint tracking
- `src/hud.js` - Gameplay information
- `src/audio.js` - Lightweight synthesized effects
- `src/menu.js`, `src/tutorial.js`, `src/levels.js` - Navigation and guidance

## Known Limitations

- Rendered physics use custom rectangle/point collision rather than a general engine.
- Predator pursuit is horizontal and height-adjusted rather than full pathfinding.
