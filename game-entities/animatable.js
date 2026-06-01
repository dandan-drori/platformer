import { ctx } from './canvas.js';

export class Animatable {
    currentFrame = 0;
    preloadedImage;
    isLoaded = false;
    frames = 0;
    spriteTimer = 0;
    frameInterval = 70;

    constructor(x, y, width, height, preloadedImage, isLoaded, frames) {
        this.frameWidth = preloadedImage.width / frames;

        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.preloadedImage = preloadedImage;
        this.isLoaded = isLoaded;
        this.frames = frames;
    }

    update(deltaTime) {
        this.processAnimationTiming(deltaTime);
    }

    draw() {
        const sx = this.frameWidth * this.currentFrame;
        const sy = 0;
        if (!this.isLoaded) return;
        ctx.drawImage(
            this.preloadedImage,
            sx, sy, this.frameWidth, this.preloadedImage.height,
            this.x, this.y, this.width, this.height
        );
    }

    getCurrentFrameDuration() {
        return this.frameInterval;
    }

    processAnimationTiming(deltaTime) {
        if (this.frames === 1) {
            this.currentFrame = 0;
            return;
        }
        this.spriteTimer += deltaTime;

        const currentDuration = this.getCurrentFrameDuration();

        if (this.spriteTimer >= currentDuration) {
            this.currentFrame = (this.currentFrame + 1) % this.frames;
            this.spriteTimer -= currentDuration;
        }
    }
}