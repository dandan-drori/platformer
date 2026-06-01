import { ctx, canvasDimensions } from '../game-entities/canvas.js';
import { GameStates } from '../constants/game-states.constants.js';
import { AudioManager } from './audio-manager.js';
import { SoundsEffects } from '../constants/sounds-effects.constants.js';
import { GameEndStates } from '../constants/game-end-states.constants.js';
import { HintManager } from './hint-manager.js';
import { HintTriggerTypes } from '../constants/hint-trigger-types.js';
import { CheckpointStates } from '../constants/checkpoint_states.constants.js';
import { Particle } from '../base-classes/particle.js';

export class GameManager {
    static currentState = GameStates.HOME;
    static gameEndState = GameEndStates.NONE;
    static player = null;
    static platforms = [];
    static door = null;
    static coins = [];
    static spikes = [];
    static leftWalls = [];
    static rightWalls = [];
    static hints = [];
    static goombas = [];
    static checkpoints = [];
    static boxes = [];
    static particles = [];
    static collectedCoinsCount = 0;
    static graveyard = {
        goombas: [],
        coins: [],
    };

    // level-transition
    static isTransitioning = false;
    static fadeAlpha = 0;
    static transitionSpeed = 0.002;

    // Camera Shake
    static shakeTimer = 0;      // How much longer to shake (in milliseconds)
    static shakeMagnitude = 0;  // How violent the shake is (in pixels)

    static getPlayer() {
        return this.player;
    }

    static getPlatforms() {
        return this.platforms;
    }

    static getDoor() {
        return this.door;
    }

    static getCoins() {
        return this.coins;
    }

    static getSpikes() {
        return this.spikes;
    }

    static getLeftWalls() {
        return this.leftWalls;
    }

    static getRightWalls() {
        return this.rightWalls;
    }

    static getHints() {
        return this.hints;
    }

    static getGoombas() {
        return this.goombas;
    }

    static getCheckpoints() {
        return this.checkpoints;
    }

    static getBoxes() {
        return this.boxes;
    }

    static setDoor(door) {
        this.door = door;
    }

    static setPlayer(player) {
        this.player = player;
    }

    static setPlatforms(platforms) {
        this.platforms = platforms;
    }

    static setCoins(coins) {
        this.coins = coins;
    }

    static setSpikes(spikes) {
        this.spikes = spikes;
    }

    static setLeftWalls(walls) {
        this.leftWalls = walls;
    }

    static setRightWalls(walls) {
        this.rightWalls = walls;
    }

    static setHints(hints) {
        this.hints = hints;
    }

    static setGoombas(goombas) {
        this.goombas = goombas;
    }

    static setCheckpoints(checkpoints) {
        this.checkpoints = checkpoints;
    }

    static setBoxes(boxes) {
        this.boxes = boxes;
    }

    static setGameEntities({ player, platforms, leftWalls, rightWalls, door, coins, spikes, hints, goombas, checkpoints, boxes }) {
        this.setPlayer(player);
        this.setPlatforms(platforms);
        this.setLeftWalls(leftWalls);
        this.setRightWalls(rightWalls);
        this.setDoor(door);
        this.setCoins(coins);
        this.totalLevelCoins = coins.length;
        this.collectedCoinsCount = 0;
        this.setSpikes(spikes);
        this.setHints(hints);
        this.setGoombas(goombas);
        this.setCheckpoints(checkpoints);
        this.setBoxes(boxes);
    }


    static areAllObjectivesComplete() {
        return this.coins.length === 0;
    }

    static startTransition() {
        this.isTransitioning = true;
        this.fadeAlpha = 0;
        AudioManager.play('sfx', SoundsEffects.LEVEL_COMPLETE);
        this.hints?.forEach(hint => {
            if (!hint.isActive || hint.triggerType !== HintTriggerTypes.DOOR) return;
            hint.isActive = false;
            HintManager.markAsSeen(hint.id);
        });
    }

    static processTransition(deltaTime, onFadeComplete) {
        if (!this.isTransitioning) return;

        // 1. Math: Increase the black overlay opacity
        this.fadeAlpha += deltaTime * this.transitionSpeed;

        // 2. Draw: Render the black overlay
        ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeAlpha})`;
        ctx.fillRect(0, 0, canvasDimensions.width, canvasDimensions.height);

        // 3. Logic: If fully black, trigger the level swap and reset
        if (this.fadeAlpha >= 1) {
            this.isTransitioning = false;
            this.fadeAlpha = 0;

            // Execute the callback function passed from main.js!
            if (onFadeComplete) onFadeComplete();
        }
    }

    static incrementCollectedCoinsBy(count, coinRef) {
        this.collectedCoinsCount += count;
        this.setCoins(this.getCoins().filter((coin) => coin !== coinRef));
        this.graveyard.coins.push(coinRef);
        AudioManager.play('sfx', SoundsEffects.COIN_COLLECT);
        this.hints.forEach(hint => {
            if (!hint.isActive || hint.triggerType !== HintTriggerTypes.COLLECT) return;
            hint.isActive = false;
            HintManager.markAsSeen(hint.id);
        });
    }

    static showLoadingScreen() {
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Loading Level...', canvasDimensions.width / 2, canvasDimensions.height / 2);
    }

    static reducePlayerHealthBy(healthAmount, damageSource) {
        const player = this.getPlayer();
        if (player.isInvincible) return; // Don't reduce health if the player is currently invincible
        player.getHit(healthAmount, damageSource);
        this.triggerScreenShake(250, 6);

        if (player.health <= 0) {
            player.die();
            this.gameEndState = GameEndStates.GAME_OVER;
            AudioManager.play('sfx', SoundsEffects.GAME_OVER);
            return;
        }
        const hitSound = damageSource?.getHitSound();
        AudioManager.play('sfx', hitSound);
    }

    static dismissHint(triggerType) {
        this.getHints()?.forEach(hint => {
            if (!hint.isActive || hint.triggerType !== triggerType) return;
            hint.isActive = false;
            HintManager.markAsSeen(hint.id);
        });
    }

    static getAllEntities() {
        return {
            platforms: this.getPlatforms() ?? [],
            coins: this.getCoins() ?? [],
            spikes: this.getSpikes() ?? [],
            leftWalls: this.getLeftWalls() ?? [],
            rightWalls: this.getRightWalls() ?? [],
            hints: this.getHints() ?? [],
            goombas: this.getGoombas() ?? [],
            checkpoints: this.getCheckpoints() ?? [],
            boxes: this.getBoxes() ?? [],
        }
    }

    static respawnPlayer() {
        const player = this.getPlayer();
        player.isDead = false;
        player.health = player.maxHealth;
        player.x = player.spawnX;
        player.y = player.spawnY;
        player.vx = 0;
        player.vy = 0;
        player.isInvincible = true; // Brief invincibility after respawn to prevent immediate death from nearby hazards
    }

    static addGoombaToGraveyard(goomba) {
        this.graveyard.goombas.push(goomba);
    }

    static resurrectGameEntities() {
        if (this.checkpoints.some(checkpoint => checkpoint.currentState === CheckpointStates.IDLE)) return;
        this.graveyard.coins.forEach((coin) => coin.markedForDeletion = false);
        this.graveyard.goombas.forEach((goomba) => {
            goomba.markedForDeletion = false
            goomba.isDead = false;
            goomba.x = goomba.deathX;
            goomba.y = goomba.deathY;
            goomba.vx = -50;
            goomba.vy = 0;
            goomba.currentState = 'run';
        });
        this.setCoins([...this.getCoins(), ...this.graveyard.coins]);
        this.setGoombas([...this.getGoombas(), ...this.graveyard.goombas]);

        this.graveyard = {
            goombas: [],
            coins: [],
        }
    }

    static triggerScreenShake(duration = 200, magnitude = 5) {
        this.shakeTimer = duration;
        this.shakeMagnitude = magnitude;
    }

    static spawnParticle(x, y, vx, vy, life, color) {
        this.particles.push(new Particle(x, y, vx, vy, life, color));
    }

    // Don't forget to clear this array when loading a new level or respawning!
    static clearParticles() {
        this.particles = [];
    }
}