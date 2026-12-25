# NINERIFT — KREEXX PLAY LAB

Nine worlds. One survivor. A lightweight browser arcade platform-survival game built with HTML, CSS and Canvas 2D.

## Publish on GitHub Pages
1. Extract this ZIP.
2. In your GitHub repository, open **Settings → General** and rename the repository to `ninerift` (if you want the new URL below).
3. Open the repository's **Code** tab → **Add file → Upload files**.
4. Upload the four files in this ZIP directly into the repository root: `index.html`, `style.css`, `game.js`, and `README.md`. Do not upload the containing folder.
5. Commit the changes to `main`.
6. Check **Settings → Pages** and ensure deployment is from `main` / root.
7. In the repository's **About** panel, set the Website field to `https://kreexx.github.io/ninerift/`.

Once GitHub Pages finishes deploying, the game should be available at: **https://kreexx.github.io/ninerift/**

## Controls
- Tap/click or press Space, W or ↑ to jump.
- Jump input is a single impulse; holding does not auto-jump.
- Esc or the pause button pauses the run.
- Avoid hazards, land on platforms, collect each world's relics and pick up temporary power-ups.

## Gameplay systems
- Nine themed worlds with individual palettes, layered scenery and environmental particles.
- Progressively increasing world speed.
- World-specific movement forces, platforming hazards, collectible combo scoring and power-ups (2× score, magnet, shield).
- Chill / Normal / Spicy difficulty changes jump physics, gap spacing and hazard frequency.
- Local progression, world unlocks, best score and collectible records are stored in browser localStorage.
- Responsive portrait, landscape and desktop layouts; progress is retained locally on the same browser/device.

## Notes
This is a playable prototype build, not a commercial release. It uses a compact procedural Canvas art style and should be play-tested on target phones and desktop browsers. Browser audio starts after the first user interaction. Progress is local to the browser and does not sync between devices.
