import { ctx, canvasDimensions } from './game-entities/canvas.js';
import { InputManager } from './services/input-manager.js';
import { LevelManager } from './services/level-manager.js';
import { GameManager } from './services/game-manager.js';
import { ImageManager } from './services/image-manager.js';
import { UIManager } from './services/ui-manager.js';
import { GameStates } from './constants/game-states.constants.js';
import { MenuManager } from './services/menu-manager.js';
import { deltaTimeCalculations } from './services/utils.service.js';
import { FRAME_DURATION } from './constants/frame-duration.constants.js';
import { ProgressManager } from './services/progress-manager.js';
import { AssetManifest } from './constants/asset-manifest.constants.js';
import { AudioManager } from './services/audio-manager.js';
import { GameEndStates } from './constants/game-end-states.constants.js';

let timeAccumulator = 0;
let animationId = null; // Tracks the existing animation loop to make sure there is only one
let lastTime = 0; // Tracks the timestamp of the last game loop

function onGameWin() {
    if (GameManager.gameEndState === GameEndStates.GAME_WON) return;
    ProgressManager.markLevelAsComplete(LevelManager.currentLevelNumber);
    GameManager.gameEndState = GameEndStates.GAME_WON;
}

function levelAdvancementCallback() {
    // --- This code runs exactly when the screen is pitch black ---
    const currentLevelNumber = LevelManager.currentLevelNumber;
    ProgressManager.markLevelAsComplete(currentLevelNumber);

    LevelManager.moveToNextLevel();

    ProgressManager.unlockLevel(currentLevelNumber + 1);

    const entities = LevelManager.loadCurrentLevel();
    GameManager.setGameEntities(entities);
}

function playGame() {
    if (GameManager.gameEndState === GameEndStates.NONE && !GameManager.isTransitioning) {
        // Update the world if we aren't transitioning or paused
        GameManager.getPlatforms().forEach(platform => platform.update(FRAME_DURATION));
        GameManager.getCoins().forEach(coin => coin.update(FRAME_DURATION));
        GameManager.getSpikes().forEach(spikes => spikes.update(FRAME_DURATION));
        GameManager.getDoor().update(FRAME_DURATION);
        GameManager.getCheckpoints().forEach(checkpoint => checkpoint.update(FRAME_DURATION));
        GameManager.particles.forEach(p => p.update(FRAME_DURATION));
        const entities = GameManager.getAllEntities();
        GameManager.getGoombas().forEach(goomba => goomba.update(FRAME_DURATION, entities));
        GameManager.getBoxes().forEach(box => box.update(FRAME_DURATION, entities));
        GameManager.getPlayer().update(FRAME_DURATION, entities);

        // Update the screen shake effect if it's active
        if (GameManager.shakeTimer > 0) {
            GameManager.shakeTimer -= FRAME_DURATION;
            GameManager.shakeMagnitude *= 0.9;
            if (GameManager.shakeTimer < 0) GameManager.shakeTimer = 0;
        }

        const doorRef = GameManager.getPlayer().checkDoorCollision(GameManager.getDoor());
        if (doorRef && !doorRef.isLocked && !doorRef.isAnimating) {
            if (LevelManager.isOnLastLevel) {
                onGameWin();
            } else {
                GameManager.startTransition(); // Freeze the player and start the fade
            }
        }

        // Garbage collection
        GameManager.setGoombas(GameManager.getGoombas().filter(goomba => !goomba.markedForDeletion));
        GameManager.setCoins(GameManager.getCoins().filter(coin => !coin.markedForDeletion));
        GameManager.particles = GameManager.particles.filter(p => p.life > 0);
    }
    // --- Drawing code runs every frame regardless of transition or pause state ---

    // SAVE THE CONTEXT (Before drawing the world)
    ctx.save();
    // APPLY THE SHAKE TRANSLATION
    if (GameManager.shakeTimer > 0) {
        const dx = Math.round((Math.random() - 0.5) * 2 * GameManager.shakeMagnitude);
        const dy = Math.round((Math.random() - 0.5) * 2 * GameManager.shakeMagnitude);
        ctx.translate(dx, dy);
    }

    LevelManager.drawTileBackground(ImageManager.backgrounds.main.img);
    // draw environment
    GameManager.getPlatforms().forEach(platform => platform.draw());
    GameManager.getLeftWalls().forEach(leftWall => leftWall.draw());
    GameManager.getRightWalls().forEach(rightWall => rightWall.draw());
    GameManager.getBoxes().forEach(box => box.draw());

    // draw door
    GameManager.getDoor().draw();

    // draw collectibles
    GameManager.getCoins().forEach(coin => coin.draw());

    // draw checkpoints
    GameManager.getCheckpoints().forEach(checkpoint => checkpoint.draw());

    // draw enemies
    GameManager.getSpikes().forEach(spikes => spikes.draw());
    GameManager.getGoombas().forEach(goomba => goomba.draw());

    // draw particles
    GameManager.particles.forEach(p => p.draw());


    if (GameManager.areAllObjectivesComplete()) {
        GameManager.getDoor().unlock();
    }

    GameManager.getPlayer().draw();

    // RESTORE THE CONTEXT (Before drawing the UI)
    ctx.restore();

    GameManager.getHints().forEach(hint => UIManager.drawHintBubble(hint, LevelManager.tileSize));
    UIManager.drawHealthBar(GameManager.getPlayer().health, GameManager.getPlayer().maxHealth);
    UIManager.drawHUD();

    // Handle the Transition (This does the drawing and calls the level swap when ready)
    GameManager.processTransition(FRAME_DURATION, levelAdvancementCallback);

    // --- Game Over ---
    if (GameManager.gameEndState === GameEndStates.GAME_OVER) {
        // const entities = LevelManager.restartLevel();
        // GameManager.setGameEntities(entities);
        GameManager.resurrectGameEntities();
        GameManager.gameEndState = GameEndStates.NONE;
        GameManager.respawnPlayer();
    }

    // --- Game Won ---
    if (GameManager.gameEndState === GameEndStates.GAME_WON) {
        UIManager.showOverlayPanel('You Won!', [UIManager.overlayPanelUI.buttons[1]]);
    }
}

function gameLoop(timestamp) {
    const timeElapsed = deltaTimeCalculations(timestamp, lastTime, timeAccumulator, FRAME_DURATION);
    lastTime = timeElapsed.lastTime;
    timeAccumulator = timeElapsed.timeAccumulator;

    // If we haven't reached 16.6ms yet, just request the next frame and stop right here.
    if (timeAccumulator < FRAME_DURATION) {
        animationId = requestAnimationFrame(gameLoop);
        return;
    }

    ctx.clearRect(0, 0, canvasDimensions.width, canvasDimensions.height);


    switch (GameManager.currentState) {
        case GameStates.HOME:
            MenuManager.drawHomeMenu();
            break;

        case GameStates.LEVEL_SELECT:
            MenuManager.drawLevelSelect();
            break;

        case GameStates.PLAYING:
            playGame();
            break;
    }

    timeAccumulator -= FRAME_DURATION;
    animationId = requestAnimationFrame(gameLoop);
}

async function main() {
    GameManager.showLoadingScreen(); // Show a loading screen while assets are loading
    await Promise.all([
        ImageManager.loadAll(AssetManifest), // Wait for all images to load before starting the game
        AudioManager.loadAll(AssetManifest), // Wait for all audio to load before starting the game
    ]);
    InputManager.registerMouseListener();
    InputManager.registerMouseMoveListener();
    InputManager.registerEventListener('keydown');
    InputManager.registerEventListener('keyup');
    InputManager.registerTabVisibilityChangeListener();

    if (animationId) cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
}

await main();