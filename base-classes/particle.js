import { ctx } from '../game-entities/canvas.js';

export class Particle {
    constructor(x, y, vx, vy, lifeMs, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;

        // Timer for how long the particle lives
        this.life = lifeMs;
        this.maxLife = lifeMs;

        this.color = color;
        // Randomize the size between 2px and 5px for visual variety
        this.size = Math.random() * 3 + 2;
    }

    update(deltaTime) {
        // Move the particle
        this.x += this.vx * (deltaTime / 1000);
        this.y += this.vy * (deltaTime / 1000);

        // Tick down its lifespan
        this.life -= deltaTime;
    }

    draw() {
        if (this.life <= 0) return;

        ctx.save();
        // The magic trick: As life approaches 0, alpha approaches 0 (fades out!)
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);

        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);

        ctx.restore();
    }
}