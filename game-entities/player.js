import { ImageRenderer } from './image-renderer.js';
import { canvasDimensions, ctx } from './canvas.js';
import { InputManager } from '../services/input-manager.js';
import { ImageManager } from '../services/image-manager.js';
import { PlayerState } from '../constants/player-state.constants.js';
import { GameManager } from '../services/game-manager.js';
import { drawFlippableSprite } from '../services/utils.service.js';
import { HintManager } from '../services/hint-manager.js';
import { LevelManager } from '../services/level-manager.js';
import { GameEndStates } from '../constants/game-end-states.constants.js';
import { HintTriggerTypes } from '../constants/hint-trigger-types.js';
import { AnimatedActor } from '../base-classes/animated-actor.js';
import { AudioManager } from '../services/audio-manager.js';
import { SoundsEffects } from '../constants/sounds-effects.constants.js';
import { CheckpointStates } from '../constants/checkpoint_states.constants.js';

export class Player extends AnimatedActor {
    spawnX = 0;
    spawnY = 0;
    vx = 0;
    vy = 0;
    facingLeft = false;
    isGrounded = false;
    currentState = PlayerState.IDLE; // Keep track of what we are doing
    currentFrame = 0;      // Tracks which of the sprite frames to draw
    spriteTimer = 0;       // Accumulates time to know when to switch frames
    frameInterval = 70;    // How long to wait per frame
    isInvincible = false; // Used for when we get hit by an enemy or trap, so we don't immediately lose all our health by continuous touching
    invincibilityTimer = 0; // Used to track how long we've been invincible for, so we can turn it off after a certain time has passed
    maxHealth = 100;
    health = 100;
    shouldAnimateHit = false;
    isWallSlidingLeft = false;
    isWallSlidingRight = false;
    wallSlideSpeed = 2;       // Terminal velocity when sliding down a wall
    wallJumpForceY = 12;      // Upward burst
    wallJumpForceX = 10;      // Horizontal burst pushing AWAY from the wall
    wallJumpLockTimer = 0;
    lockedDirection = null; // Can be 'left', 'right', or null
    isDead = false;

    static playerWidth = 32;
    static playerHeight = 32;
    static speed = 8;
    static jumpSpeed = 14;
    static friction = 0.8; // Applies gradual stopping force for horizontal movement
    static gravity = 0.7; // Applies downward force
    static maxFallSpeed = 16 - 1; // Prevents player from accumulating too much speed and falling through the platforms

    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.spawnX = x;
        this.spawnY = y;
    }

    static get animations() {
        return ImageManager.playerAnimations;
    }

    static buildPlayer({ x, y }) {
        const tighterWidth = this.playerWidth - 4; // The sprite has a lot of empty space, so we make the hitbox smaller than the actual sprite dimensions for better gameplay feel
        const tighterHeight = this.playerHeight - 0; // Same for height. The player can be a little bit "in" the platform and still be considered grounded, which just feels better.
        return new Player(x, y, tighterWidth, tighterHeight)
            .setImageSource(this.animations.idle.src)
            .setVelocity(0, 0)
            .setPosition(x, y)
            .setDimensions(tighterWidth, tighterHeight);
    }

    draw() {
        const activeAnim = Player.animations[this.currentState];

        // Don't draw if the current animation hasn't finished loading
        if (!activeAnim.isLoaded) return;

        // --- Draw the Frame ---
        const sx = activeAnim.frameWidth * this.currentFrame;
        const sy = 0;

        this.drawPlayerWithDirection(activeAnim, sx, sy);
    }

    update(deltaTime, { platforms, leftWalls, rightWalls, coins, spikes, hints, goombas, checkpoints, boxes }) {
        if (GameManager.isTransitioning || this.isDead) {
            // If we ARE transitioning, we just sit perfectly still.
            this.vx = 0;
            this.vy = 0;
        } else {
            this.keepOrFreeJumpLock(deltaTime);

            this.handleMovementInput();

            this.applyPhysics();

            this.updatePositionBasedOnVelocity();

            const wasOnFloor = this.isGrounded;
            this.checkPlatformsCollisions(platforms);
            if (!wasOnFloor && this.isGrounded) {
                AudioManager.play('sfx', SoundsEffects.PLAYER_LAND, { volume: 0.5 });
            }

            this.checkWallCollisions(leftWalls, rightWalls);

            this.rideMovingPlatform();

            this.checkCollectablesCollisions(coins);

            this.checkSpikesCollisions(spikes);

            this.checkHintTriggers(hints);

            this.checkEnemyCollisions(goombas);

            this.checkCheckpointsCollisions(checkpoints);

            this.checkBoxesCollisions(boxes);
        }

        this.calculateCurrentSpriteAnimationState();

        this.advanceInvincibilityTimer(deltaTime);

        this.processAnimationTiming(deltaTime, Player.animations[this.currentState]);
    }

    setVelocity(vx, vy) {
        this.vx = vx;
        this.vy = vy;
        return this;
    }

    checkCollectablesCollisions(coins) {
        coins.forEach(coin => {
            const isOverlappingX = this.x + this.width > coin.x && this.x < coin.x + coin.width;
            const isOverlappingY = this.y + this.height > coin.y && this.y < coin.y + coin.height;

            if (isOverlappingX && isOverlappingY) {
                coin?.collect();
            }
        });
    }

    checkSpikesCollisions(spikes) {
        spikes.forEach(spikes => {
            const hitbox = spikes.getHitbox();
            if (!hitbox) return;
            // Use a custom hitbox for the spikes, since the sprite has a lot of empty space that would be unfair to hit the player with
            const trueSpikesX = spikes.x + hitbox.offsetX;
            const trueSpikesY = spikes.y + hitbox.offsetY;
            const trueSpikesWidth = hitbox.width;
            const trueSpikesHeight = hitbox.height;
            const isOverlappingX = this.x + this.width > trueSpikesX && this.x < trueSpikesX + trueSpikesWidth;
            const isOverlappingY = this.y + this.height > trueSpikesY && this.y < trueSpikesY + trueSpikesHeight;

            if (isOverlappingX && isOverlappingY) {
                spikes?.hit();
            }
        });
    }

    checkDoorCollision(door) {
        const isOverlappingX = this.x + this.width > door.x && this.x < door.x + door.width;
        const isOverlappingY = this.y + this.height > door.y && this.y < door.y + door.height;

        if (isOverlappingX && isOverlappingY) {
            return door;
        }
        return null;
    }

    calculateCurrentSpriteAnimationState() {
        if (this.isDead) {
            this.currentState = PlayerState.HIT;
            return;
        }

        let newState = PlayerState.IDLE; // Assume we are idle by default

        // 1. Determine the correct state based on physics
        if (this.shouldAnimateHit) {
            newState = PlayerState.HIT;
        } else if (!this.isGrounded) {
            newState = this.vy < 0 ? PlayerState.JUMP : PlayerState.FALL;
        } else if (Math.abs(this.vx) > 0.5) {
            newState = PlayerState.RUN;
        }

        // 2. If the state changed this frame, trigger a switch!
        if (newState !== this.currentState) {
            this.currentState = newState;
            this.currentFrame = 0; // Reset animation back to frame 0 immediately!
            this.spriteTimer = 0; // Reset animation timer back to 0
        }
    }

    handleMovementInput() {
        if (this.wallJumpLockTimer > 0 || this.shouldAnimateHit) return;
        if (InputManager.keys.ArrowLeft && this.lockedDirection !== 'left' && this.wallJumpLockTimer <= 0) {
            this.moveLeft();
        } else if (InputManager.keys.ArrowRight && this.lockedDirection !== 'right' && this.wallJumpLockTimer <= 0) {
            this.moveRight();
        }

        if (InputManager.keys.ArrowUp) {
            // Jump only if pressing Up AND perfectly resting on the floor
            if (this.isGrounded) {
                this.vy = -Player.jumpSpeed;
                this.isGrounded = false; // We just jumped, so we are no longer grounded!
                AudioManager.play('sfx', SoundsEffects.PLAYER_JUMP, { volume: 0.1 });
            } else if (this.isWallSlidingRight) {
                // Wall Jump OFF a Right Wall (Shoot Up and Left)
                this.vy = -this.wallJumpForceY;
                this.vx = -this.wallJumpForceX;
                this.isWallSlidingRight = false;
                this.wallJumpLockTimer = 100;
                this.lockedDirection = 'right';
                AudioManager.play('sfx', SoundsEffects.WALL_JUMP, { volume: 0.2 });
            } else if (this.isWallSlidingLeft) {
                // Wall Jump OFF a Left Wall (Shoot Up and Right)
                this.vy = -this.wallJumpForceY;
                this.vx = this.wallJumpForceX;
                this.isWallSlidingLeft = false;
                this.wallJumpLockTimer = 100;
                this.lockedDirection = 'left';
                AudioManager.play('sfx', SoundsEffects.WALL_JUMP, { volume: 0.2 });
            }
        }

        // Dismiss hints based on movements
        if (!InputManager.keys.ArrowLeft && !InputManager.keys.ArrowRight && !InputManager.keys.ArrowUp) return;
        const hints = GameManager.getHints();
        hints?.forEach(hint => {
            if (!hint.isActive || hint.triggerType !== HintTriggerTypes.INPUT) return;
            hint.isActive = false;
            HintManager.markAsSeen(hint.id);
        });
    }

    moveLeft() {
        this.vx = -Player.speed;
        this.facingLeft = true;
    }

    moveRight() {
        this.vx = Player.speed;
        this.facingLeft = false;
    }

    applyPhysics() {
        this.applyGravity();
        this.applyFriction();
        this.wallSlideWhenOnWall();
    }

    applyGravity() {
        // We ALWAYS apply gravity. If we are on the ground, the collision checks below will immediately fix it.
        this.vy += Player.gravity;

        // Cap the falling speed!
        if (this.vy > Player.maxFallSpeed) {
            this.vy = Player.maxFallSpeed;
        }
    }

    applyFriction() {
        this.vx = this.vx * Player.friction;
    }

    updatePositionBasedOnVelocity() {
        if (this.isPlayerCollidingWithRightWall()) {
            this.x = canvasDimensions.width - this.width; // Snap to wall
        } else if (this.isPlayerCollidingWithLeftWall()) {
            this.x = 0; // Snap to wall
        } else {
            this.x += this.vx; // Normal movement
        }

        if (this.isPlayerCollidingWithCeiling()) {
            this.y = 0; // Snap to wall
            this.vy = 0; // Kill momentum
        } else {
            this.y += this.vy; // Normal movement
        }
    }

    processAnimationTiming(deltaTime, activeAnimConfig) {
        if (!activeAnimConfig) return;

        // 1. --- THE DEATH FREEZE ---
        const isLastFrame = this.currentFrame === activeAnimConfig.frames - 1;

        if (this.isDead && isLastFrame) {
            // We reached the end of the death animation!
            // Tell the GameManager to pull up the overlay.
            GameManager.gameEndState = GameEndStates.GAME_OVER;

            return; // EXIT EARLY! This prevents the frame from advancing or looping.
        }

        // 2. --- NORMAL ANIMATION TICKING ---
        this.spriteTimer += deltaTime;
        if (this.spriteTimer >= this.frameInterval) {
            this.currentFrame++;
            this.spriteTimer = 0;

            // Loop the animation if it hits the end
            if (this.currentFrame >= activeAnimConfig.frames) {
                this.currentFrame = 0;

                // Clear the hit animation, but ONLY if we aren't dead!
                if (this.shouldAnimateHit && !this.isDead) {
                    this.shouldAnimateHit = false;
                }
            }
        }
    }

    drawPlayerWithDirection(activeAnim, sx, sy) {
        let shouldFlip = this.facingLeft;

        // 2. Override the flip if we are wall sliding!
        if (this.currentState === 'wall_jump') {
            if (this.isWallSlidingRight) {
                shouldFlip = false;
            } else if (this.isWallSlidingLeft) {
                shouldFlip = true;
            }
        }
        let nudgeX = 4;
        let nudgeY = 2;
        if (shouldFlip) {
            nudgeX = -nudgeX;
        }
        const playerCenterX = this.x + (this.width / 2);
        const playerCenterY = this.y + (this.height / 2);
        // Apply the nudge to the drawing position
        const drawX = playerCenterX - (activeAnim.frameWidth / 2) + nudgeX;
        const drawY = playerCenterY - (activeAnim.frameWidth / 2) + nudgeY;
        const drawData = {
            sx: sx,
            sy: sy,
            sw: activeAnim.frameWidth,
            sh: this.height,
            dx: drawX,
            dy: drawY,
            dw: activeAnim.frameWidth,
            dh: this.height
        }
        drawFlippableSprite(ctx, activeAnim.img, drawData, shouldFlip);
    }

    isPlayerCollidingWithRightWall() {
        return this.x + this.vx + this.width >= canvasDimensions.width;
    }

    isPlayerCollidingWithLeftWall() {
        return this.x + this.vx <= 0;
    }

    isPlayerCollidingWithCeiling() {
        return this.y + this.vy <= 0;
    }

    setInvincibilityFor(ms) {
        this.isInvincible = true;
        this.invincibilityTimer = ms;
    }

    advanceInvincibilityTimer(deltaTime) {
        if (this.isInvincible) {
            this.invincibilityTimer -= deltaTime;

            // If the timer runs out, turn off invincibility!
            if (this.invincibilityTimer <= 0) {
                this.isInvincible = false;
                this.invincibilityTimer = 0; // Reset exactly to 0 for safety
            }
        }
    }

    getHit(healthAmount, damageSource) {
        this.shouldAnimateHit = true; // Set up the hit state
        this.setInvincibilityFor(1500); // Make the player invincible for 1 second after taking damage
        this.health -= healthAmount;
        this.applyKnockback(damageSource);
    }

    applyKnockback(damageSource) {
        // 2. --- THE KNOCKBACK PHYSICS ---
        const knockbackForceY = 9; // How high they bounce up
        const knockbackForceX = 10; // How far they get pushed back

        // Pop the player up into the air immediately
        this.vy = -knockbackForceY;

        // 3. Determine the direction to push them
        if (damageSource) {
            const hitbox = damageSource?.getHitbox();
            const damageSourceX = damageSource.x + (hitbox ? hitbox.offsetX : 0);
            const damageSourceWidth = hitbox ? hitbox.width : damageSource.width;
            const playerCenterX = this.x + (this.width / 2);
            const trapCenterX = damageSourceX  + (damageSourceWidth / 2);

            if (playerCenterX < trapCenterX) {
                this.vx = -knockbackForceX; // Throw left!
            } else {
                this.vx = knockbackForceX;  // Throw right!
            }
        }
    }

    checkWallCollisions(leftWalls, rightWalls) {
        // Reset flags every frame
        this.isWallSlidingLeft = false;
        this.isWallSlidingRight = false;

        // 1. Check Right Walls (Player moving RIGHT into the wall)
        for (let wall of rightWalls) {
            if (this._isOverlapping(wall) && this.vx >= 0) {
                this.x = wall.x - this.width; // Snap perfectly to the edge
                this.vx = 0;                  // Stop horizontal momentum

                // If they are in the air at all, they grab the wall!
                if (!this.isGrounded) {
                    this.isWallSlidingRight = true;
                }
            }
        }

        // 2. Check Left Walls (Player moving LEFT into the wall)
        for (let wall of leftWalls) {
            if (this._isOverlapping(wall) && this.vx <= 0) {
                this.x = wall.x + wall.width; // Snap perfectly to the edge
                this.vx = 0;

                if (!this.isGrounded) {
                    this.isWallSlidingLeft = true;
                }
            }
        }

        if (!this.isWallSlidingLeft && !this.isWallSlidingRight) return false;
        GameManager.getHints().forEach(hint => {
            if (!hint.isActive || hint.triggerType !== HintTriggerTypes.WALL) return;
            hint.isActive = false;
            HintManager.markAsSeen(hint.id);
        });
        return true;
    }

    wallSlideWhenOnWall() {
        if (!this.isWallSlidingLeft && !this.isWallSlidingRight) return;
        AudioManager.play('sfx', SoundsEffects.WALL_SLIDE);
        if (this.vy > this.wallSlideSpeed) {
            // Cap the falling speed so they slide slowly!
            this.vy = this.wallSlideSpeed;
        }
    }

    keepOrFreeJumpLock(deltaTime) {
        this.wallJumpLockTimer -= deltaTime;

        if (this.isGrounded || this.isWallSlidingLeft || this.isWallSlidingRight) {
            this.lockedDirection = null;
        }
    }

    die() {
        if (this.isDead) return; // Prevent triggering multiple times

        this.isDead = true;
        this.vx = 0;
        this.vy = 0;

        this.health = 0; // Clamp health to 0 to avoid negative values

        // Force the animation to the hit state immediately
        this.shouldAnimateHit = true;
        this.currentState = PlayerState.HIT;
        this.currentFrame = 0;
        this.spriteTimer = 0;
    }

    checkHintTriggers(hints) {
        if (!hints || hints.length === 0) return;

        hints.forEach(hint => {
            if (!hint.isActive) return;
            if (hint.triggerType !== 'proximity') return;

            // 1. Get Player Center Points
            const playerCenterX = this.x + (this.width / 2);
            const playerCenterY = this.y + (this.height / 2);

            // 2. Recreate the EXACT same box from your draw method
            const triggerRadius = LevelManager.tileSize;
            const anchorX = hint.x + (LevelManager.tileSize / 2);
            const anchorY = hint.y + (LevelManager.tileSize / 2);

            const zoneX = anchorX - triggerRadius * 2;
            const zoneY = anchorY - triggerRadius * 6;
            const zoneWidth = triggerRadius * 4;
            const zoneHeight = zoneWidth * 2.5;

            // 3. Standard Bounding Box Check
            // Is the player's center point inside these four walls?
            if (
                playerCenterX >= zoneX &&
                playerCenterX <= zoneX + zoneWidth &&
                playerCenterY >= zoneY &&
                playerCenterY <= zoneY + zoneHeight
            ) {
                // Instantly hide it from the canvas
                hint.isActive = false;

                // Save it to localStorage so it never spawns again!
                HintManager.markAsSeen(hint.id);
            }
        });
    }

    checkEnemyCollisions(enemies) {
        enemies?.forEach(enemy => {
            // Ignore enemies that are already dead!
            if (enemy.isDead) return;

            const isOverlapping = this._isOverlapping(enemy);

            if (isOverlapping) {
                // 2. The Waistline Rule
                const isFalling = this.vy > 0;
                const feetAboveWaist = (this.y - this.vy + this.height) <= (enemy.y + (enemy.height / 2));

                if (isFalling && feetAboveWaist) {
                    enemy.die();
                    this.vy = -12; // Bounce upwards with a strong bounce
                } else {
                    enemy.hit?.();
                }
            }
        });
    }

    rideMovingPlatform() {
        if (!this.ridingPlatform) return;
        // Move the player perfectly in sync with the platform's X movement
        this.x += this.ridingPlatform.dx;

        // Crucial: If the platform moves down, we must drag the player down with it
        // otherwise gravity is too slow and the player will "jitter" in the air!
        this.y += this.ridingPlatform.dy;
    }

    checkCheckpointsCollisions(checkpoints) {
        checkpoints?.forEach(checkpoint => {
            if (checkpoint.currentState !== CheckpointStates.NO_FLAG) return;
            if (this._isOverlapping(checkpoint)) {
                checkpoint?.markCheckpoint();
                this.spawnX = checkpoint.x;
                this.spawnY = checkpoint.y;
            }
        });
    }

    checkBoxesCollisions(boxes) {
        const pushedBoxes = new Set();
        boxes?.forEach(box => {
            if (!this._isOverlapping(box)) return;
            const { offsetX, offsetY, width } = box.getHitbox();
            const trueBoxX = box.x + offsetX;
            const trueBoxY = box.y + offsetY;
            const trueBoxWidth = width;
            const isFalling = this.vy >= 0;
            const feetAboveBox = (this.y - this.vy + this.height) <= trueBoxY;
            if (isFalling && feetAboveBox) {
                this.vy = 0;
                this.isGrounded = true;
                this.y = trueBoxY - this.height;
            } else {
                // Pushing from the LEFT (Moving Right)
                if (this.vx > 0 && this.x - 4 < trueBoxX) {
                    this.x = trueBoxX - this.width - 4;
                    box.collide(this.vx, boxes);
                    boxes.forEach(b => pushedBoxes.add(b));
                }
                // Pushing from the RIGHT (Moving Left)
                else if (this.vx < 0 && this.x > trueBoxX) {
                    this.x = trueBoxX + trueBoxWidth;
                    box.collide(this.vx, boxes);
                    boxes.forEach(b => pushedBoxes.add(b));
                }
            }
        });
        boxes?.forEach(box => {
            if (!pushedBoxes.has(box)) box.stop();
        });
    }
}