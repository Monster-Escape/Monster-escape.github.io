# Monster Escape

A three-lane railway runner built with vanilla JavaScript, Three.js and Vite. Characters use animated 3D meshes and an original texture atlas embedded in the build. The material prompt is in Texture-notes.md. Scenery uses geometry, vertex colors and procedural Canvas textures. A 52-second cycle moves from rainy night through dawn, clear daylight and dusk. It continues across restarts and stops during pause. Directional lighting casts real-time shadows over the track. Web Audio synthesizes each effect. No backend, network assets or account required.

## Play

Open the root **index.html** in a modern browser with WebGL 2. For reliable saved progress, serve the game over HTTP or HTTPS. Browsers differ in how they handle localStorage for files opened directly.

| Action | Desktop | Touch |
| --- | --- | --- |
| Start or restart | Enter, Space or button | Play or Restart |
| Change lane | Left / Right or A / D | Swipe left or right (fires at 9 pixels) |
| Jump | Up or W | Swipe up |
| Slide or dive | Down or S | Swipe down |
| Pause or resume | P, Esc, Space or button | Pause or Resume |
| Fullscreen | Corner icon beside sound | Tap the corner icon to enter or exit fullscreen where supported |
| Toggle sound | Speaker button | Speaker button |

Every run starts in the city. After 50 seconds of running you cross a suspension bridge above the clouds for about 60 seconds. Next comes a transparent ocean tunnel for about 70 seconds, then the city for about 80 seconds. The same order repeats at roughly 90 seconds per section. Transitions line up with track joints. Pauses do not count. Active powers and their countdowns appear beneath the score.

Follow the arrows on the striped barriers. Jump the low boards, slide beneath hanging boards and take blue ramps onto train roofs. Red trains move toward you. Each group has a clear lane. Speed rises from 22 to 30 units per second.

A lane change begins on input and eases into place over 96 ms. The camera follows independently. On touch screens you can reverse a swipe or turn it into a jump or slide without lifting your finger. Each run opens with a front view of the chase. Any movement immediately switches to the rear camera. Stay in the center lane for the first magnet, then jump the striped barrier. A side clip brings the monster back for seven seconds. Another hit during the chase ends the run after a brief recovery window. A direct collision ends it immediately unless shielded.

- **Magnet** pulls coins in a visible arc across all lanes for 10 seconds. Red rings indicate the active magnet. Coins score on arrival.
- **Shield** outlines the runner with a faint cyan rim and absorbs one collision within 15 seconds.
- **2× score** shows a violet timer and doubles distance and coin points for 12 seconds.
- **Super jump** lights your shoes green and lets you leap onto train roofs for 10 seconds.

The menu shows your best score and lifetime coins. The in-run counters show the current run. Progress is stored under `monsterEscape` in localStorage for the current browser and origin. Clearing site data resets it.

## Develop and test

Use Node.js 22.12 or newer and npm. Run the following from the repository root.

```sh
cd game
npm ci
npm run dev
```

Open the local address printed by Vite. To test on a phone connected to the same trusted network, run `npm run dev -- --host` and use the network address.

```sh
npm test
npm run build
npm run preview
```

The tests exercise movement, obstacle spacing, collisions, chase behavior, pickups and roof landings. The build writes the static site to `dist/` and creates the self-contained **Monster Escape.html** alongside it. Preview serves the production site locally.

## Static deployment

GitHub Pages can serve the committed index.html from the root of main. After rebuilding, copy the generated Monster Escape.html from game/ to the repository root as index.html and commit it with your source changes.

For other hosts, set the working directory to game/ and run `npm ci && npm run build` and publish **dist**. For manual uploads, copy the contents of dist with index.html at the site root and keep the assets directory intact. Relative paths support subdirectories. No server routes or environment variables are required.

## Code guide

- `main.js` runs the simulation with physics steps of at most 1/120 second, camera, scoring and persistence.
- `player.js` and `obstacles.js` manage movement, damage and procedural lane patterns.
- `track.js` recycles five sections and reuses obstacle meshes. `art.js` merges static geometry and `runner.js` animates the articulated runner. The four-legged monster is built in `beast.js`. Both use procedural geometry and joint animation in `sculpt.js`. The face and fur are generated in `portrait.js` and `coat.js`. `environment.js` provides sky, lights and shadows. `street.js` builds the railway and brick facades.
- `coins.js` batches coins with instancing. `powers.js` handles pickup models and activation.
- `ui.js`, `style.css` and `audio.js` handle controls, screens and synthesized sound.

The renderer adapts resolution under load and caps pixel density and drawing-buffer size to target 60 FPS. Actual frame rate depends on the device and browser.
