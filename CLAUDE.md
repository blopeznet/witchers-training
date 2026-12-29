# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

The app lives in `witches/`; run everything from there.

```sh
npm install
npm run dev       # Vite dev server, with Vite DevTools enabled (serve only)
npm run build     # output in dist/
npm run preview   # serve the built output
```

No test runner or linter is configured. The repository root is the parent of `witches/`.

## State of the project

UI is in Spanish and English: every visible string goes in `witches/src/game/i18n.js`, in both languages.

Implemented: splash and story, hub, three subjects with 8 games of 5 levels each: maths (`components/modes`, `components/activities`), English (`components/english`) and science (`components/science`, rounds in `game/science.js`, bilingual `{ es, en }`), chosen in `WorldSelect.vue`, each with its own intro story, sticker album, local profiles with a photo editor, result screen with share image, settings, progress in `localStorage`. Not implemented: audio (sound effects were removed: too heavy on phones).

## Architecture (`witches/src/`)

- `App.vue` switches screens with a ref (splash, worlds, hub, towers, play, result, settings); no router or store.
- `components/modes/*.vue` and `components/activities/*.vue` are the games. Each gets clock, score, combo and pausable timers from `composables/useSession.js` (use `after()`, not `setTimeout`, so the back-to-map confirmation pauses the game) and emits `clear` / `menu`. `GameHeader.vue` is their shared HUD.
- `game/levels.js` holds `SUBJECTS`, the 5 difficulty levels of each mode and the background worlds of each subject (with a fallback image if a file is missing). Worlds are dealt at random per visit and are independent of difficulty.
- English games share `composables/useQuiz.js` (random bags, failed-word review) and `components/english/EnglishShell.vue`; content is in `game/vocab.js` (UI strings stay in `i18n.js`). Instructions are always written: never rely on audio.
- `SceneLayer.vue` puts the world scenery and spark bursts over a minigame; `game/fly.js` flies an element to a target.
- `game/questions.js` generates all maths: tower deck (repeats a failed question 3 later), missing factor, potion, seal.
- `game/progress.js` and `game/settings.js` persist to `localStorage` through `game/storage.js`; loaded data is validated. Progress also holds `stickers`, `missedOps` and `dailyStamp`; setting `story` (default on) hides the clock in the activities.
- `game/profiles.js`: local profiles (name, photo), one progress key each (`p1` keeps `witchers-progress`). Photos never leave the device.
- `game/stickers.js`: sticker catalogue and unlock rules (`rewards`, called from `App.vue` before `record`).
- `HintBox.vue` is the shared multiplication hint.
- `game/backButton.js` maps the phone's back button to screen depth (`DEPTH` in `App.vue`): add new screens there. App version is in `game/version.js`.
- `game/share.js` draws the 9:16 result image.
- `vite.config.js` generates `sw.js` (offline PWA); `public/manifest.webmanifest` and `public/icons/` make it installable. Asset URLs are relative (`import.meta.env.BASE_URL`).
- `game/scenery.js` draws each world's animated effects on the canvas, with no assets.
- `GameCanvas.vue` only draws, from the props `level`, `floors`, `goal` and `mood` (`idle`, `casting`, `cheering`, `hurt`).
- `game/sprites.js` holds every sheet crop as pixel boxes. The same boxes feed canvas `drawImage` and CSS backgrounds (`spriteStyle`). The sheets are already transparent.
- UI is a book: use the shared classes in `style.css` (`.book` button, `.ribbon` navigation, `.note` text panel, `.title`) and the covers in `game/covers.js`; do not add new button styles.
- Shared animations are in `styles/arcade-fx.css`. Everything new is CSS, JS or SVG: no extra image assets.
- Hearts (towers only) never cause a game over.

## Assets

Assets are under `witches/public/assets/` (served from `/assets/`):

| Content | File |
| --- | --- |
| Characters (Hellen, Dawn, magic rabbit; 4x4 grid) | `sprites/characters_main.png` |
| Effects (smoke, sparks, projectiles, extra poses) | `sprites/characters_extra_vfx.png` |
| Tiles (tower blocks, mushrooms, props, portals) | `sprites/tiles_and_props.png` |
| Stickers (maths nature, English) | `sprites/sprites_stickers_nature.png`, `sprites/sprites_stickers_english.png` |
| UI | `ui/ui_pack.png` |
| Backgrounds, one per world | `backgrounds/bg_level*.jpeg` |

The PNG sheets are 1024x1024 with an alpha channel; the backgrounds are JPEG.
