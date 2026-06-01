import { canvasDimensions, canvasEl } from '../game-entities/canvas.js';
import { GameStates } from '../constants/game-states.constants.js';
import { GameManager } from './game-manager.js';
import { MenuManager } from './menu-manager.js';
import { UIManager } from './ui-manager.js';
import { GameEndStates } from '../constants/game-end-states.constants.js';
import { AudioManager } from './audio-manager.js';
import { BackgroundMusic } from '../constants/background-music.constants.js';

export class InputManager {
    static eventListeners = [];
    static keys = {
        ArrowUp: false,
        ArrowLeft: false,
        ArrowRight: false
    };

    static registerEventListener(on) {
        const isToggleOn = on === 'keydown';
        const cb = (event) => {
            if (this.keys.hasOwnProperty(event.key)) {
                this.keys[event.key] = isToggleOn;
            }
        };
        this.eventListeners.push({ key: on, cb });
        window.addEventListener(on, cb);
    }

    static removeAllEventListeners() {
        this.eventListeners.forEach(({ on, cb }) => {
            window.removeEventListener(on, cb);
        })
    }

    static registerMouseListener() {
        canvasEl.addEventListener('click', (event) => {
            // Only care about clicks if we are in a menu!
            if (GameManager.currentState !== GameStates.PLAYING) {

                // Calculate the exact pixel clicked relative to the canvas
                const rect = canvasEl.getBoundingClientRect();
                const scaleX = canvasDimensions.width / rect.width;
                const scaleY = canvasDimensions.height / rect.height;

                const mouseX = (event.clientX - rect.left) * scaleX;
                const mouseY = (event.clientY - rect.top) * scaleY;

                MenuManager.handleClick(mouseX, mouseY);
                return;
            }
            if (GameManager.gameEndState !== GameEndStates.NONE) {
                const scaleX = canvasDimensions.width / canvasEl.offsetWidth;
                const scaleY = canvasDimensions.height / canvasEl.offsetHeight;
                const clickX = event.offsetX * scaleX;
                const clickY = event.offsetY * scaleY;

                UIManager.overlayPanelUI.buttons.forEach(btn => {
                    if (clickX >= btn.x && clickX <= btn.x + btn.width &&
                        clickY >= btn.y && clickY <= btn.y + btn.height) {

                        // Reset cursor and execute the button's action!
                        canvasEl.style.cursor = 'default';
                        btn.action();
                    }
                });
            }
        });
    }

    static registerMouseMoveListener() {
        canvasEl.addEventListener('mousemove', (event) => {
            if (GameManager.currentState !== GameStates.PLAYING) {

                // The Bulletproof Coordinate Math:
                // offsetWidth/offsetHeight represents the actual CSS size on the screen.
                const scaleX = canvasDimensions.width / canvasEl.offsetWidth;
                const scaleY = canvasDimensions.height / canvasEl.offsetHeight;

                // offsetX/offsetY ignores page scrolling and CSS margins completely!
                MenuManager.mouseX = event.offsetX * scaleX;
                MenuManager.mouseY = event.offsetY * scaleY;

                let isHoveringAnyButton = false;
                for (let btn of MenuManager.buttons) {
                    if (MenuManager.isHovering(btn.x, btn.y, btn.width, btn.height)) {
                        isHoveringAnyButton = true;
                        break;
                    }
                }

                canvasEl.style.cursor = isHoveringAnyButton ? 'pointer' : 'default';
                return;
            }
            canvasEl.style.cursor = 'default';
            if (GameManager.gameEndState !== GameEndStates.NONE) {
                const scaleX = canvasDimensions.width / canvasEl.offsetWidth;
                const scaleY = canvasDimensions.height / canvasEl.offsetHeight;
                const mouseX = event.offsetX * scaleX;
                const mouseY = event.offsetY * scaleY;

                let isHoveringAny = false;

                UIManager.overlayPanelUI.buttons.forEach(btn => {
                    // Check if mouse is inside the button's bounding box
                    const isInside = mouseX >= btn.x && mouseX <= btn.x + btn.width &&
                        mouseY >= btn.y && mouseY <= btn.y + btn.height;

                    btn.isHovered = isInside;
                    if (isInside) isHoveringAny = true;
                });

                // Change the browser cursor to a pointer if hovering a button
                canvasEl.style.cursor = isHoveringAny ? 'pointer' : 'default';
            }
        });
    }

    static registerTabVisibilityChangeListener() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // The user just switched to another tab - Pause the background music, and optionally pause the game loop.
                AudioManager.pause('music', BackgroundMusic.STAGE_1);
            } else {
                // The user just came back to the game tab - Resume the background music.
                AudioManager.resume('music', BackgroundMusic.STAGE_1, { loop: true });
            }
        });
    }
}