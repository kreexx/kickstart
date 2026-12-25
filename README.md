# ORBIT HOP — KREEXX PLAY LAB

An original, lightweight browser arcade prototype built with HTML, CSS and Canvas 2D.

## Files
- `index.html` — landing page, world browser, settings and game shell
- `style.css` — responsive visual system
- `game.js` — game loop, worlds, synthesized sound, local progression

## Run locally
Open `index.html` in a modern browser, or serve the folder with any static web server.

## Publish with GitHub Pages
1. Upload all three files to the root of your `kreexx/kickstart` repository.
2. Commit the changes to `main`.
3. In Settings → Pages, select `Deploy from a branch`, `main`, `/ (root)`.
4. Wait for the Pages workflow to finish.

## Controls
- Tap/click or press Space, Arrow Up, or W to hop.
- Escape pauses the run.
- Settings include sound, volume, difficulty, reduced effects and fullscreen.

## Progress
Settings and progression are saved in browser `localStorage` on the current device/browser. They do not sync across devices and can be cleared with browser data.

## Audio
Sound effects are synthesized locally with the Web Audio API. No third-party audio files are downloaded or bundled. Browsers require a user gesture before audio can play.

## Performance
Rendering uses Canvas 2D, restrained particles and gradients. No game engine, external runtime or large media assets are required.


## Device and orientation support
The interface adapts to portrait and landscape phones, tablets, laptops and desktop browsers. The game canvas resizes when the viewport or device orientation changes, preserving the ball's relative vertical position. Keyboard, mouse and touch/pointer input are supported. Orientation is not forcibly locked.
