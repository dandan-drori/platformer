import { Animatable } from './animatable.js';
import { GameManager } from '../services/game-manager.js';
import { SoundsEffects } from '../constants/sounds-effects.constants.js';

export class Trap extends Animatable {
    constructor({ x, y }, { width, height }, { preloadedImage, isLoaded, frames }) {
        super(x, y, width, height, preloadedImage, isLoaded, frames);
    }

    getCurrentFrameDuration() {
        if (this.currentFrame === 0) {
            return 1000; // Stay fully retracted for 1000ms
        }

        if (this.currentFrame === 2) {
            return 300; // Stay fully extended for 300ms
        }

        return 70; // 70ms per frame
    }

    getHitbox() {
        // Frame 0 is fully retracted. No hitbox at all!
        if (this.currentFrame === 0) {
            return null;
        }

        if (this.currentFrame === 1 || this.currentFrame === 5) {
            return { offsetX: 16, offsetY: 40, width: 16, height: 8 }; // Shorter
        }

        if (this.currentFrame === 6) {
            return { offsetX: 16, offsetY: 40, width: 16, height: 24 }; // Even shorter
        }

        // Frames 2 through 5: Fully extended and dangerous.
        return {
            offsetX: 16,
            offsetY: 32,
            width: 16,
            height: 16
        };
    }

    hit() {
        GameManager.reducePlayerHealthBy(40, this);
    }

    getHitSound() {
        return SoundsEffects.SPIKES_HIT;
    }
}