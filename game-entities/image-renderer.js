import { ctx } from './canvas.js';

export class ImageRenderer {
    x = 0;
    y = 0;
    width = 0;
    height = 0;
    img = new Image();
    isLoaded = false;

    draw() {
        if (!this.isLoaded) return;
        ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
        return this;
    }

    setDimensions(width, height) {
        // set dimensions to specified width with aspect ratio
        if (!!width && !height) {
            this.width = width;
            const aspectRatio = this.img.width / (this.img.height || 1);
            this.height = aspectRatio * width;
            return this;
        }

        // set dimensions to image original dimensions
        if (!width || !height) {
            this.width = this.img.width;
            this.height = this.img.height;
            return this;
        }

        // set dimensions to specified values
        this.width = width;
        this.height = height;
        return this;
    }

    setImageSource(imageSource) {
        this.img.onload = () => {
            this.isLoaded = true;
        }
        this.img.src = imageSource;
        return this;
    }
}