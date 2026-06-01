import { drawFlippableSprite } from '../services/utils.service.js';
import { ctx } from '../game-entities/canvas.js';
import { ImageRenderer } from '../game-entities/image-renderer.js';

export class AnimatedActor extends ImageRenderer {
    constructor(x, y, width, height) {
        super();
        // Physics & Hitbox
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.vx = 0;
        this.vy = 0;

        // Animation State
        this.animations = {}; // The child class will provide these!
        this.currentState = 'idle';
        this.currentFrame = 0;
        this.spriteTimer = 0;
        this.facingLeft = false;
        this.spriteNativelyFacesRight = false;
        this.isGrounded = false;
        this.markedForDeletion = false; // This flag is used to remove the actor from the game after a death animation finishes
        this.ridingPlatform = null // If we are grounded on a moving platform, this will hold a reference to it so we can move with it. Otherwise, it's null.
        this.frameInterval = 70;

        // Combat State
        this.isDead = false;
        this.shouldAnimateHit = false;

        // Optional: Nudge offsets for perfect drawing (can be overridden by child)
        this.nudgeX = 0;
        this.nudgeY = 0;
    }

    processAnimationTiming(deltaTime, activeAnimConfig) {
        if (!activeAnimConfig) return;

        const isLastFrame = this.currentFrame === activeAnimConfig.frames - 1;

        if (this.isDead && isLastFrame) {
            // We reached the end of the death animation. Stop ticking.
            // (Note: we remove the GameManager Game Over trigger here,
            // because enemies dying shouldn't end the game!)
            return;
        }

        this.spriteTimer += deltaTime;
        if (this.spriteTimer >= this.frameInterval) {
            this.currentFrame++;
            this.spriteTimer = 0;

            if (this.currentFrame >= activeAnimConfig.frames) {
                this.currentFrame = 0;
                if (this.shouldAnimateHit && !this.isDead) {
                    this.shouldAnimateHit = false;
                }
            }
        }
    }

    // Move your Player's exact draw method here!
    draw() {
        const activeAnim = this.animations[this.currentState];
        if (!activeAnim || !activeAnim.img) return;

        const shouldFlip = this.facingLeft === this.spriteNativelyFacesRight;
        // (You can keep your wall sliding flip logic here, or move it to the player)

        let currentNudgeX = this.nudgeX;
        if (shouldFlip) currentNudgeX = -currentNudgeX;

        const centerX = this.x + (this.width / 2);
        const centerY = this.y + (this.height / 2);

        const drawX = centerX - (activeAnim.frameWidth / 2) + currentNudgeX;
        const drawY = centerY - (activeAnim.frameHeight / 2) + this.nudgeY;

        const drawData = {
            sx: activeAnim.frameWidth * this.currentFrame,
            sy: 0,
            sw: activeAnim.frameWidth,
            sh: activeAnim.frameHeight,
            dx: drawX,
            dy: drawY,
            dw: activeAnim.frameWidth,
            dh: activeAnim.frameHeight
        }
        drawFlippableSprite(ctx, activeAnim.img, drawData, shouldFlip);
    }

    checkPlatformsCollisions(platforms) {
        if (this.isDead) return false;
        // 2. ASSUME WE ARE FALLING, unless a collision proves otherwise
        this.isGrounded = false;
        // We also reset the riding platform each frame, so we don't accidentally carry a platform that's no longer beneath us
        this.ridingPlatform = null;

        platforms.forEach(platform => {
            const isOverlappingX =
                this.x + this.width > platform.x &&
                this.x < platform.x + platform.width;

            const isFalling = this.vy > 0;
            const isJumping = this.vy < 0;
            const feetAbovePlatform = (this.y - this.vy + this.height) <= platform.y;
            if (isFalling && feetAbovePlatform) {
                const isOverlappingY =
                    this.y + this.height >= platform.y &&
                    this.y + this.height <= platform.y + platform.height; // Prevents teleporting to platforms way above you

                // If both are true, we have a landing!
                if (isOverlappingX && isOverlappingY) {
                    this.y = platform.y - this.height; // Snap exactly to the top of the platform
                    this.vy = 0; // Stop falling!
                    this.isGrounded = true; // WE LANDED!

                    // If this platform has a 'dx' property, it must be a MovingPlatform!
                    // Save a reference to it so we can borrow its momentum.
                    if (platform.dx !== undefined) {
                        this.ridingPlatform = platform;
                    }
                }
            } else if (isJumping) {
                const isCollidingWithPlatformFromBelow =
                    this.y <= platform.y + platform.height &&
                    this.y + this.height >= platform.y + platform.height;

                if (isCollidingWithPlatformFromBelow && isOverlappingX) {
                    this.y = platform.y + platform.height; // snap to platform from below
                    this.vy = 0; // kill vertical momentum
                }

            }
        });

        return this.isGrounded;
    }

    _isOverlapping(rect) {
        return this.x < rect.x + rect.width &&
            this.x + this.width > rect.x &&
            this.y < rect.y + rect.height &&
            this.y + this.height > rect.y;
    }
}