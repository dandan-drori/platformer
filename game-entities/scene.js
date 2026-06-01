import { canvasDimensions, ctx } from './canvas.js';
import { ImageManager } from '../services/image-manager.js';
import { ImageRenderer } from './image-renderer.js';

export class Scene extends ImageRenderer {
    img = ImageManager.platforms.main.img;

    constructor() {
        super();
    }

    static buildPlatform(x, y, width, height) {
        return new Scene()
            .setPosition(x, y)
            .setDimensions(width, height);
    }

    draw() {
        ctx.drawImage(
            this.img,
            this.x,
            this.y,
            this.width,
            this.height
        );
    }

    update() {
        // Do nothing since the scene/platform is static
    }

    setImage(image) {
        this.img = image;
        return this;
    }
}