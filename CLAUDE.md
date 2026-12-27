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

Specs (in Spanish): `AGENT_INSTRUCTIONS.md` (Level 1 tasks) and `Game Design Document - Witchers Training.md` (full game). UI text is Spanish.

Implemented: splash and story, 11 levels, victory screen. Each run shuffles the 10 worlds and ends on the rainbow one. Not implemented: audio, persistence, share card.

## Architecture (`witches/src/`)

- `App.vue` switches between `SplashScreen`, `LevelScreen` and `VictoryScreen` with a ref and holds the run; no router or store.
- `game/levels.js` lists the worlds and the difficulty stages (by position in the run, not by world).
- `vite.config.js` generates `sw.js` (offline PWA); `public/manifest.webmanifest` and `public/icons/` make it installable. Asset URLs are relative (`import.meta.env.BASE_URL`).
- `game/scenery.js` draws each world's animated effects on the canvas, with no assets.
- `LevelScreen.vue` owns the game state (floors, hearts, score, combo, timer, mood) and the DOM HUD. Hearts never cause a game over.
- `GameCanvas.vue` only draws, from the props `level`, `floors`, `goal` and `mood` (`idle`, `casting`, `cheering`, `hurt`).
- `game/sprites.js` holds every sheet crop as pixel boxes. The same boxes feed canvas `drawImage` and CSS backgrounds (`spriteStyle`). The sheets are already transparent.
- `game/questions.js` builds questions and repeats a failed one 3 questions later.

## Assets

The paths in the spec do not match the files on disk. Use the real ones, under `witches/public/assets/` (served from `/assets/`):

| Spec name | Actual file |
| --- | --- |
| `sprites_characters.png` (Hellen, Dawn, magic rabbit; 4x4 grid) | `sprites/characters_main.png` |
| `sprites_effects.png` (smoke, sparks, projectiles, extra poses) | `sprites/characters_extra_vfx.png` |
| `sprites_tiles.png` (tower blocks, mushrooms, props, portals) | `sprites/tiles_and_props.png` |
| `ui_pack.png` | `ui/ui_pack.png` |
| `bg_forest.png` | `backgrounds/bg_level1_forest.jpeg` |

The four PNG sheets are 1024x1024 with an alpha channel; the background is a 1344x756 JPEG.
