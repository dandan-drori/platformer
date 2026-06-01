# Platformer — CLAUDE.md

## Architecture

Browser-based 2D tile platformer. No framework — vanilla JS ES modules, HTML5 Canvas.

### Entry point
`main.js` — asset loading, input registration, game loop via `requestAnimationFrame`.

### Game loop (`main.js:140-170`)
1. Delta time accumulation (fixed ~16.6ms steps)
2. **Update** — all entities updated with `deltaTime` + entity list for collision
3. **Render** — clear canvas, camera shake offset, draw entities in Z-order, draw UI
4. **State routing** — `HOME | LEVEL_SELECT | PLAYING` via `GameManager.currentState`

## Class Hierarchy

```
ImageRenderer (game-entities/image-renderer.js:3)
├── Scene  (game-entities/scene.js)
│   └── MovingPlatform  (game-entities/moving-platform.js)
├── AnimatedActor  (base-classes/animated-actor.js:5)  ← physics + sprite state machine
│   ├── Player  (game-entities/player.js)
│   ├── Goomba  (game-entities/goomba.js)
│   ├── Box  (game-entities/box.js)
│   └── Checkpoint  (game-entities/checkpoint.js)
└── Animatable  (game-entities/animatable.js)  ← frame cycling only, no physics
    ├── Collectable  (game-entities/collectable.js)
    └── Trap  (game-entities/trap.js)

Door  (game-entities/door.js)  ← standalone
Particle  (base-classes/particle.js)  ← standalone
```

## Services (all static singletons)

| Service | File | Purpose |
|---|---|---|
| GameManager | `services/game-manager.js:1` | entity collections + game state |
| LevelManager | `services/level-manager.js:1` | level loading, tile parsing |
| ImageManager | `services/image-manager.js:1` | sprite/image cache |
| AudioManager | `services/audio-manager.js:1` | sfx + music playback |
| InputManager | `services/input-manager.js:1` | keyboard/mouse events |
| UIManager | `services/ui-manager.js:1` | HUD + menus |
| MenuManager | `services/menu-manager.js:1` | home/level-select screens |
| HintManager | `services/hint-manager.js:1` | tutorial hints |
| ProgressManager | `services/progress-manager.js:1` | unlock tracking |

## Tile System

Tile chars defined: `constants/tile-types.constants.js:1`
Each char maps to `init()` + `build()` in: `constants/tile-registry.constants.js:12`
Level grids (2D char arrays) + hints live in: `config/level*.config.js`
Parsing loop: `services/level-manager.js:27`

## Adding Things

### New game entity
1. Create class extending `AnimatedActor` (physics) or `Animatable` (no physics) or `ImageRenderer` (static)
2. Add tile char to `constants/tile-types.constants.js`
3. Add `init` + `build` entry to `constants/tile-registry.constants.js`
4. Add getter/setter to `services/game-manager.js`
5. Wire update + render into `main.js` `playGame()` / render block

### New sound effect
1. Add key to `constants/sounds-effects.constants.js`
2. Add asset entry to `constants/asset-manifest.constants.js` sfx block (line ~17)
3. Drop `.mp3` in `assets/0 Audio/`
4. Play via `AudioManager.play('sfx', SoundsEffects.KEY, { volume })`

### New background music
1. Add key to `constants/background-music.constants.js`
2. Add to `constants/asset-manifest.constants.js` music block
3. Play via `AudioManager.play('music', key, { loop: true })`

### New asset / sprite
- Static image: add to `asset-manifest.constants.js` as `image_group`
- Animation spritesheet: add to `asset-manifest.constants.js` as `animation_group` with `frames` count
- Access via `ImageManager.<namespace>.<key>.img` / `.frameWidth` / `.frameHeight`

### New level
1. Create `config/levelN.config.js` with `grid` (char rows, must be same width) + `hints`
2. Export from `config/index.js`
3. Register in `services/level-manager.js` levels array
4. Add unlock logic in `services/progress-manager.js` if needed

### New tile type
Same as "new game entity" above — tile char + registry entry is enough to spawn it.

## Key Patterns

- **Physics**: velocity * (deltaTime / 1000); gravity in `player.js:47`, `goomba.js`, `box.js`
- **Collision**: AABB; platform collision in `base-classes/animated-actor.js:93`
- **Deletion**: set `entity.markedForDeletion = true`; filtered out in `main.js` update block
- **Screen shake**: `GameManager.triggerScreenShake(duration, magnitude)` — `main.js` render block applies ctx translate
- **Level transition**: fade overlay in `main.js` render block; `startTransition()` / `onFadeComplete`
- **Invincibility**: `player.setInvincibilityFor(ms)` — `player.js`
- **Hints**: triggered by `HintTriggerTypes` (INPUT, PROXIMITY, DOOR, COLLECT, WALL, GOOMBA) — `constants/hint-trigger-types.js`

## Important Constants

- Frame duration: `constants/frame-duration.constants.js:1` (16.66ms)
- Game states: `constants/game-states.constants.js`
- Player animation states: `constants/player-state.constants.js`
- Tile size: 16px — `services/level-manager.js` (tileSize property)
