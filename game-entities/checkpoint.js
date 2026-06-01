import { AnimatedActor } from '../base-classes/animated-actor.js';
import { ImageManager } from '../services/image-manager.js';
import { CheckpointStates } from '../constants/checkpoint_states.constants.js';

export class Checkpoint extends AnimatedActor {
    constructor(x, y, width, height) {
        super(x, y, width, height);
        this.currentState = 'no_flag';
        this.animations = ImageManager.checkpointAnimations;
        this.transitionProgress = 0;
        this.transitionSpeed = 0.002;
    }

    static get animations() {
        return ImageManager.checkpointAnimations;
    }

    update(deltaTime) {
        if (this.currentState === CheckpointStates.FLAG_OUT) {
            this.transitionProgress += this.transitionSpeed * deltaTime;
        }
        if (this.transitionProgress >= 1) {
            this.setCurrentState(CheckpointStates.IDLE);
            this.transitionProgress = 0;
        }

        // Update animation frame based on current state
        this.processAnimationTiming(deltaTime, this.animations[this.currentState]);
    }

    setCurrentState(nextState) {
        this.currentState = nextState;
    }

    markCheckpoint() {
        this.setCurrentState(CheckpointStates.FLAG_OUT);
    }
}