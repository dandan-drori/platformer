import { AnimatedActor } from '../base-classes/animated-actor.js';
import { ImageManager } from '../services/image-manager.js';
import { GameManager } from '../services/game-manager.js';
import { Player } from './player.js';

export class Box extends AnimatedActor {
    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.currentState = 'idle';
        this.animations = ImageManager.boxesAnimations;
        this.nudgeY = -2; // draw sprite 2px higher so box top aligns with player feet (player has nudgeY=2 from transparent top padding)
    }

    update(deltaTime, { platforms, leftWalls, rightWalls, boxes }) {
        this.previousY = this.y;

        this.x += this.vx;
        this.y += this.vy;

        // We ALWAYS apply gravity. If we are on the ground, the collision checks below will immediately fix it.
        this.vy += Player.gravity;

        // Cap the falling speed!
        if (this.vy > Player.maxFallSpeed) {
            this.vy = Player.maxFallSpeed;
        }

        this.checkPlatformsCollisions(platforms);
        const hitWall = this.checkWallCollisions(leftWalls, rightWalls);
        if (hitWall) {
            this.vx = 0;
        }
        this.checkBoxesCollisions(boxes);

        this.spawnParticles();

        // Update animation frame based on current state
        this.processAnimationTiming(deltaTime, this.animations[this.currentState]);
    }

    collide(vx, boxes) {
        this.vx = vx;
        // Check if this box is colliding with any other boxes. If so, push them too!
        const otherBoxes = boxes.filter(box => box !== this);
        otherBoxes.forEach(box => {
            const { offsetX, offsetY, width, height } = box.getHitbox();
            const x = box.x + offsetX;
            const y = box.y + offsetY;
            if (this._isOverlapping({x, y, width, height})) {
                box.collide(vx, []);
            }
        });
    }

    stop() {
        this.vx = 0;
    }

    checkPlatformsCollisions(platforms) {
        this.isGrounded = false;
        this.ridingPlatform = null;

        platforms.forEach(platform => {
            const isOverlappingX =
                this.x + this.width > platform.x &&
                this.x < platform.x + platform.width;

            const isFalling = this.vy > 0;

            // --- FIX 1: USE THE REAL PREVIOUS POSITION ---
            const feetAbovePlatform = (this.previousY + this.height) <= platform.y;

            if (isFalling && feetAbovePlatform) {

                // --- FIX 2: REMOVE THE STRICT FLOOR LIMIT ---
                // If it's overlapping X, and its feet have crossed the platform line, snap it!
                const isOverlappingY = this.y + this.height >= platform.y;

                if (isOverlappingX && isOverlappingY) {
                    this.y = platform.y - this.height; // Snap to top
                    this.vy = 0; // Stop falling
                    this.isGrounded = true;

                    if (platform.dx !== undefined) {
                        this.ridingPlatform = platform;
                    }
                }
            }
        });

        return this.isGrounded;
    }

    checkBoxesCollisions(boxes) {
        boxes.forEach(other => {
            if (other === this) return;
            if (!this._isOverlapping(other)) return;

            const { offsetX, width } = other.getHitbox();
            const otherX = other.x + offsetX;

            if (this.vx > 0 && other.x > this.x) {
                this.x = otherX - this.width;
                other.vx = this.vx;
            } else if (this.vx < 0 && other.x < this.x) {
                this.x = otherX + width;
                other.vx = this.vx;
            }

            if (this.vy > 0 && (this.y + this.height - this.vy) <= other.y) {
                this.y = other.y - this.height;
                this.vy = 0;
                this.isGrounded = true;
            }
        });
    }

    checkWallCollisions(leftWalls, rightWalls) {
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

    spawnParticles() {
        if (Math.abs(this.vx) > 0 && this.isGrounded) {
            // Spawning a particle EVERY frame is too much.
            // A 30% chance per frame creates a nice sputtering dust effect.
            if (Math.random() > 0.7) {

                // 1. Where to spawn?
                // If moving right, spawn at the bottom-left corner. If left, bottom-right.
                const spawnX = this.vx > 0 ? this.x : this.x + this.width;
                const spawnY = this.y + this.height - 2; // Right at the floor line

                // 2. Which way should it fly?
                // Drift slightly upward, and kick back in the opposite direction of the push
                const pVx = (Math.random() - 0.5) * 20 - (this.vx * 0.15);
                const pVy = -Math.random() * 30 - 10;

                // 3. Spawn it! (Lasts for 300ms, light gray dust color)
                GameManager.spawnParticle(spawnX, spawnY, pVx, pVy, 300, '#cccccc');
            }
        }
    }

    getHitbox() {
        return {
            offsetX: 0,
            offsetY: 0,
            width: 22,
        };
    }
}