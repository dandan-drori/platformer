import { ctx } from './canvas.js';
import { ImageManager } from '../services/image-manager.js';

export class Door {
    img = {};
    static framesData = []; // This will hold the {sx, sy, sw, sh} for all 4 states

    static setupFrames() {
        if (this.framesData.length > 0) return; // Only calculate this once

        const frameWidth = 64;
        const frameHeight = 64;
        const startX = 22;
        const startY = 1;
        const gapY = 0;

        for (let row = 0; row < 4; row++) {
            this.framesData.push({
                sx: startX,
                sy: startY + (row * (frameHeight + gapY)),
                sw: frameWidth,
                sh: frameHeight
            });
        }
    }

    constructor(x, y, width, height) {
        Door.setupFrames();

        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        // Animation State
        this.currentFrame = 0;
        this.maxFrames = 3; // Frames 0, 1, 2, 3

        // Progression State
        this.isLocked = true;
        this.isAnimating = false;

        // Timing
        this.animTimer = 0;
        this.animInterval = 150; // ms per frame (adjust to make it open faster/slower)
    }

    update(deltaTime) {
        if (this.isAnimating) {
            this.animTimer += deltaTime;

            if (this.animTimer >= this.animInterval) {
                this.currentFrame++;
                this.animTimer -= this.animInterval;

                // If we reach the last frame, stop animating!
                if (this.currentFrame >= this.maxFrames) {
                    this.currentFrame = this.maxFrames;
                    this.isAnimating = false;
                }
            }
        }
    }

    draw() {
        const frame = Door.framesData[this.currentFrame];
        ctx.drawImage(
            this.img,
            frame.sx, frame.sy, frame.sw, frame.sh,
            this.x, this.y, this.width, this.height
        );
    }

    unlock() {
        if (!this.isLocked) return;
        this.isLocked = false;
        this.isAnimating = true; // Start the opening animation!
    }

    setImage(image) {
        this.img = image;
        return this;
    }
}
