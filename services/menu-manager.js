import { GameManager } from './game-manager.js';
import { LevelManager } from './level-manager.js';
import { ImageManager } from './image-manager.js';
import { ctx, canvasDimensions } from '../game-entities/canvas.js';
import { GameStates } from '../constants/game-states.constants.js';
import { ProgressManager } from './progress-manager.js';
import { UIManager } from './ui-manager.js';
import { AudioManager } from './audio-manager.js';
import { BackgroundMusic } from '../constants/background-music.constants.js';

export class MenuManager {
    static buttons = [];
    static mouseX = 0;
    static mouseY = 0;

    static drawHomeMenu() {
        const middleCanvasX = canvasDimensions.width / 2;
        const middleCanvasY = canvasDimensions.height / 2;
        this.buttons = []; // Clear old buttons

        // 1. Draw Background
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, canvasDimensions.width, canvasDimensions.height);

        // 2. Draw Title
        ctx.fillStyle = '#FFCC00'; // Retro Yellow
        ctx.font = '40px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PLATFORMER', middleCanvasX, canvasDimensions.height / 3);

        // 3. Define and Draw Buttons
        ctx.font = '20px "Press Start 2P", monospace';
        ctx.textAlign = 'center';      // Centers the X axis
        ctx.textBaseline = 'middle';   // Centers the Y axis!
        ctx.fillStyle = '#FFFFFF';

        // Play Button
        const playX = middleCanvasX - 50;
        const playY = middleCanvasY - 25;
        const playCenterX = middleCanvasX;
        const playCenterY = middleCanvasY;
        const playW = 120;
        const playH = 40;

        // Calculate the top-left corner for the isHovering math!
        const playHitboxX = playCenterX - (playW / 2);
        const playHitboxY = playCenterY - (playH / 2);

        // Check hover BEFORE setting the color!
        const isPlayHovered = this.isHovering(playHitboxX, playHitboxY, playW, playH);
        ctx.fillStyle = isPlayHovered ? '#FF2222' : '#FFFFFF'; // red on hover
        ctx.fillText('PLAY', playCenterX, playCenterY);
        this.buttons.push({
            x: playHitboxX, y: playHitboxY, width: playW, height: playH,
            action: () => this.startGame('level1')
        });

        // --- CHOOSE LEVEL BUTTON ---
        const chooseCenterX = middleCanvasX;
        const chooseCenterY = middleCanvasY + 60; // Pushed down by 60px
        const chooseW = 240;
        const chooseH = 40;

        const chooseHitboxX = chooseCenterX - (chooseW / 2);
        const chooseHitboxY = chooseCenterY - (chooseH / 2);

        const isChooseHovered = this.isHovering(chooseHitboxX, chooseHitboxY, chooseW, chooseH);
        ctx.fillStyle = isChooseHovered ? '#FF2222' : '#FFFFFF';

        ctx.fillText('CHOOSE LEVEL', chooseCenterX, chooseCenterY);

        this.buttons.push({
            x: chooseHitboxX, y: chooseHitboxY, width: chooseW, height: chooseH,
            action: () => GameManager.currentState = GameStates.LEVEL_SELECT
        });
    }

    static drawLevelSelect() {
        const middleCanvasX = canvasDimensions.width / 2;
        this.buttons = [];

        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, canvasDimensions.width, canvasDimensions.height);

        ctx.fillStyle = '#FFCC00';
        ctx.font = '30px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CHOOSE LEVEL:', middleCanvasX, 80);

        // Grid Layout Math
        const columns = 5;  // How many levels per row?
        const spacing = 30;
        const size = 25;
        const totalRowWidth = ((columns - 1) * spacing) + size; // Calculate the physical width of one full row of images
        const startX = (canvasDimensions.width - totalRowWidth) / 2;
        const startY = 150;

        // Assuming ImageManager has your preloaded level assets as an array or dictionary
        // and LevelManager.levels has your level maps
        let col = 0;
        let row = 0;

        const highestUnlocked = ProgressManager.getHighestUnlockedLevel();

        Object.keys(LevelManager.levels).forEach((levelKey, index) => {
            const x = startX + (col * spacing);
            const y = startY + (row * spacing);

            const levelNumber = index + 1;
            const isUnlocked = levelNumber <= highestUnlocked;

            // 1. Always draw the base level image first
            ctx.drawImage(ImageManager.levels[index].img, x, y, size, size);

            if (isUnlocked) {
                const highestCompletedLevel = ProgressManager.getHighestCompletedLevel();
                const isCompleted = levelNumber <= highestCompletedLevel;
                if (isCompleted) {
                    this.drawIconOverLevel(ImageManager.ui.checkMarkIcon.img, size, {x, y});
                }

                this.buttons.push({
                    x: x, y: y, width: size, height: size,
                    action: () => this.startGame(levelKey)
                });
            } else {
                this.drawIconOverLevel(ImageManager.ui.lockIcon.img, size, {x, y});
            }

            col++;
            if (col >= columns) {
                col = 0;
                row++;
            }
        });
    }

    static drawIconOverLevel(iconImage, levelImageSize, coords) {
        const { x, y } = coords;
        // Draw a dark tint and the icon
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'; // 60% opacity black
        ctx.fillRect(x, y, levelImageSize, levelImageSize);

        // Draw the icon perfectly centered over the square
        const iconSize = 20;
        const iconX = x + (levelImageSize / 2) - (iconSize / 2);
        const iconY = y + (levelImageSize / 2) - (iconSize / 2) - 2; // Slightly higher to look better

        ctx.drawImage(iconImage, iconX, iconY, iconSize, iconSize);
    }

    static startGame(levelKey) {
        LevelManager.currentLevel = levelKey;
        // Re-load the level entities based on the chosen level!
        const entities = LevelManager.loadCurrentLevel();
        GameManager.setGameEntities(entities);
        UIManager.initialize();
        GameManager.currentState = GameStates.PLAYING;
        AudioManager.play('music', BackgroundMusic.STAGE_1, { loop: true });
    }

    // This handles the math for clicking
    static handleClick(mouseX, mouseY) {
        for (let btn of this.buttons) {
            if (mouseX >= btn.x && mouseX <= btn.x + btn.width &&
                mouseY >= btn.y && mouseY <= btn.y + btn.height) {
                btn.action(); // Execute the button's specific function!
                break;
            }
        }
    }

    // Helper method to check if the mouse is inside a button's rectangle
    static isHovering(x, y, width, height) {
        return this.mouseX >= x && this.mouseX <= x + width &&
            this.mouseY >= y && this.mouseY <= y + height;
    }
}