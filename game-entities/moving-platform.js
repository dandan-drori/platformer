import { Scene } from './scene.js';
import { ctx } from './canvas.js';

export class MovingPlatform extends Scene {
    constructor(x, y, width, height, distance, speed, isHorizontal = true, startingDirection = 1) {
        super();
        Scene.buildPlatform(x, y, width, height);
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        // Patrol limits
        this.startX = x;
        this.startY = y;
        this.distance = distance;

        // Movement tracking
        this.speed = speed;
        this.isHorizontal = isHorizontal;
        this.direction = startingDirection; // 1 for right/down, -1 for left/up

        // --- PATROL BOUNDARIES ---
        if (this.isHorizontal) {
            this.minX = x;
            this.maxX = x + distance;

            // If it starts moving left (-1), it must begin at the far right edge!
            if (this.direction === -1) this.x = this.maxX;
        } else {
            this.minY = y;
            this.maxY = y + distance;

            // If it starts moving up (-1), it must begin at the bottom edge!
            if (this.direction === -1) this.y = this.maxY;
        }

        // We track the EXACT delta movement each frame so the player can copy it
        this.dx = 0;
        this.dy = 0;
    }

    update(deltaTime) {
        // 1. Calculate the exact pixel step for this specific frame
        const step = this.speed * this.direction * (deltaTime / 1000);

        if (this.isHorizontal) {
            this.dx = step;
            this.dy = 0;
            this.x += this.dx;

            // Bounce perfectly between the invisible walls!
            if (this.x >= this.maxX) {
                this.x = this.maxX;    // Snap to edge
                this.direction = -1;   // Turn left
            } else if (this.x <= this.minX) {
                this.x = this.minX;    // Snap to edge
                this.direction = 1;    // Turn right
            }
        } else {
            this.dx = 0;
            this.dy = step;
            this.y += this.dy;

            // Bounce perfectly between the invisible floors/ceilings!
            if (this.y >= this.maxY) {
                this.y = this.maxY;    // Snap to bottom
                this.direction = -1;   // Turn up
            } else if (this.y <= this.minY) {
                this.y = this.minY;    // Snap to top
                this.direction = 1;    // Turn down
            }
        }
    }

    draw() {
        const tileSize = 16;

        // Loop across the width of the platform and draw a tile at each step
        for (let offsetX = 0; offsetX < this.width; offsetX += tileSize) {

            ctx.drawImage(
                this.img,
                0, 0, tileSize, tileSize,
                this.x + offsetX, this.y,
                tileSize, tileSize
            );
        }
    }
}