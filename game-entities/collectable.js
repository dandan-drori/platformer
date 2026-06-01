import { Animatable } from './animatable.js';
import { GameManager } from '../services/game-manager.js';

export class Collectable extends Animatable {
    constructor({ x, y }, { width, height }, { preloadedImage, isLoaded, frames }) {
        super(x, y, width, height, preloadedImage, isLoaded, frames);
        this.markedForDeletion = false;
    }

    collect() {
        GameManager.incrementCollectedCoinsBy(1, this);
        this.markedForDeletion = true;
    }
}