import { AnimatedActor } from '../base-classes/animated-actor.js';
import { ImageManager } from '../services/image-manager.js';
import { GameManager } from '../services/game-manager.js';
import { HintTriggerTypes } from '../constants/hint-trigger-types.js';
import { SoundsEffects } from '../constants/sounds-effects.constants.js';
import { AudioManager } from '../services/audio-manager.js';

export class Goomba extends AnimatedActor {
    static animations = {};

    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.animations = ImageManager.goombaAnimations;

        this.speed = 50;
        this.vx = -this.speed; // Start walking left
        this.facingLeft = false;
        this.currentState = 'run';
        this.isGrounded = false;
        this.frameInterval = 70;
        this.spriteNativelyFacesRight = true;

        this.nudgeY = -14;
    }

    static get animations() {
        return ImageManager.goombaAnimations;
    }

    update(deltaTime, { platforms, leftWalls, rightWalls, boxes }) {
        if (this.y > 1500) {
            this.markedForDeletion = true;
        }

        this.checkBoxCollisions(boxes);
        const hitWall = this.checkWallCollisions(leftWalls, rightWalls);
        const atLedge = this.checkLedge(platforms);
        // If they hit a wall or a ledge, turn around!
        if (hitWall || atLedge) {
            this.vx *= -1; // Reverse direction
            this.facingLeft = this.vx > 0;
        }

        // Apply gravity
        this.vy += 1500 * (deltaTime / 1000); // Gravity

        // Update position based on velocity
        this.x += this.vx * (deltaTime / 1000);
        this.y += this.vy * (deltaTime / 1000);

        if (this.vx < 0) {
            this.facingLeft = false;
        } else if (this.vx > 0) {
            this.facingLeft = true;
        }

        this.checkPlatformsCollisions(platforms);

        // Update animation frame based on current state
        this.processAnimationTiming(deltaTime, this.animations[this.currentState]);
    }

    die() {
        if (this.isDead) return;
        this.isDead = true;
        this.currentState = 'hit';
        this.currentFrame = 0;
        this.spriteTimer = 0;
        this.deathX = this.x; // Remember where we died for respawn
        this.deathY = this.y; // Remember where we died for respawn

        this.vy = -150; // Pop up slightly
        this.vx = 0;    // Stop walking forward
        GameManager.dismissHint(HintTriggerTypes.GOOMBA);
        GameManager.addGoombaToGraveyard(this);
        AudioManager.play('sfx', SoundsEffects.MONSTER_DIE);
    }

    checkWallCollisions(leftWalls, rightWalls) {
        if (this.isDead) return false;
        let hitWall = false;

        for (let wall of rightWalls) {
            if (this._isOverlapping(wall) && this.vx >= 0) {
                this.x = wall.x - this.width;
                hitWall = true;
            }
        }

        for (let wall of leftWalls) {
            if (this._isOverlapping(wall) && this.vx <= 0) {
                this.x = wall.x + wall.width;
                hitWall = true;
            }
        }

        return hitWall;
    }

    checkLedge(platforms) {
        // If we are falling through the air, we don't care about ledges!
        if (!this.isGrounded || this.isDead) return false;

        // If walking right, probe just past the right edge. If left, probe just past the left edge.
        const lookAheadX = this.vx > 0 ? this.x + this.width + 1 : this.x - 1;

        // Probe exactly 1 pixel below the Goomba's feet
        const lookBelowY = this.y + this.height + 1;

        // 2. Assume we are standing at a ledge until a platform proves otherwise
        let foundGroundAhead = false;

        for (const platform of platforms) {
            // Is our probe point (lookAheadX, lookBelowY) inside this platform's rectangle?
            if (lookAheadX >= platform.x &&
                lookAheadX <= platform.x + platform.width &&
                lookBelowY >= platform.y &&
                lookBelowY <= platform.y + platform.height) {

                foundGroundAhead = true;
                break; // We found the floor! No need to check other platforms.
            }
        }

        // If we looped through ALL platforms and found NO ground, we are at a ledge!
        return !foundGroundAhead;
    }

    getHitbox() {
        return {
            offsetX: 0,
            offsetY: 0,
            width: 24,
            height: 48,
        };
    }

    hit() {
        GameManager.reducePlayerHealthBy(40, this);
        GameManager.dismissHint(HintTriggerTypes.GOOMBA);
    }

    getHitSound() {
        return SoundsEffects.MONSTER_HIT;
    }

    checkBoxCollisions(boxes) {
        // If we are already dead, don't interact with boxes!
        if (this.isDead) return;

        for (let box of boxes) {
            if (this._isOverlapping(box)) {

                // --- 1. THE CRUSH MECHANIC ---
                // Is the box actively moving TOWARDS the Goomba?
                const boxCrushingFromLeft = box.vx > 0 && this.x > box.x;
                const boxCrushingFromRight = box.vx < 0 && this.x < box.x;

                if (boxCrushingFromLeft || boxCrushingFromRight) {
                    // SQUASH!
                    this.isDead = true;
                    GameManager.triggerScreenShake(150, 4);
                    return; // Stop checking collisions, this Goomba is done!
                }

                // --- 2. THE NORMAL BOUNCE ---
                // If the box is stationary, just bounce off it like a wall.
                const isHittingSide = this.y + this.height > box.y + 8 && this.y < box.y + box.height;

                if (isHittingSide) {
                    if (this.vx > 0 && this.x < box.x) {
                        this.x = box.x - this.width;
                        this.vx *= -1;
                    }
                    else if (this.vx < 0 && this.x > box.x) {
                        this.x = box.x + box.width;
                        this.vx *= -1;
                    }
                }
            }
        }
    }
}