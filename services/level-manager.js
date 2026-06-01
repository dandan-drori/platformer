import { Levels } from '../config';
import { ctx } from '../game-entities/canvas.js';
import { TileRegistry } from '../constants/tile-registry.constants.js';
import { HintManager } from './hint-manager.js';
import { MovingPlatform } from '../game-entities/moving-platform.js';

export class LevelManager {
    static currentLevel = 'level1';
    static levels = Levels;

    static tileSize = 16;

    static get hints() {
        const levelConfig = this.levels[this.currentLevel];
        return levelConfig.hints || [];
    }

    static get isOnLastLevel() {
        const levelKeys = Object.keys(this.levels);
        return this.currentLevel === levelKeys[levelKeys.length - 1];
    }

    static get currentLevelNumber() {
        return +this.currentLevel.split('level')[1];
    }

    static loadCurrentLevel() {
        const levelConfig = this.levels[this.currentLevel];
        if (!levelConfig) return;
        const levelMap = levelConfig.grid;
        const levelData = {
            hints: [],
        };

        for (const tileKey in TileRegistry) {
            if (TileRegistry[tileKey].init) {
                TileRegistry[tileKey].init(levelData);
            }
        }

        for (let row = 0; row < levelMap.length; row++) {
            const mapRow = levelMap[row];

            for (let col = 0; col < mapRow.length; col++) {
                const tileType = mapRow[col];

                if (!TileRegistry[tileType]) continue;

                const xPos = col * this.tileSize;
                const yPos = row * this.tileSize;

                TileRegistry[tileType].build(xPos, yPos, this.tileSize, levelData);
            }
        }

        this.loadDynamicLevelEntities(levelConfig, levelData);

        this.loadHintsOntoLevel(levelConfig, levelData);

        return levelData;
    }

    static moveToNextLevel() {
        const currentLevelNum = +this.currentLevel.split('level')[1]; // expected format - "level1", "level2", etc.
        const nextLevelNum = currentLevelNum + 1;
        this.currentLevel = `level${nextLevelNum}`;
    }

    static drawTileBackground(backgroundImage) {
        if (!this.levels[this.currentLevel]) return;
        // 1. Define the actual size of your background tile
        const bgScale = 4; // It covers 4 level tiles
        const bgPixelSize = this.tileSize * bgScale;

        // 2. Total level dimensions in pixels
        const rowSize = this.levels[this.currentLevel].grid.length;
        const colSize = this.levels[this.currentLevel].grid[0].length;
        const levelPixelWidth = colSize * this.tileSize;
        const levelPixelHeight = rowSize * this.tileSize;

        // 3. How many large background tiles do we actually need to fill the screen?
        const bgCols = Math.ceil(levelPixelWidth / bgPixelSize);
        const bgRows = Math.ceil(levelPixelHeight / bgPixelSize);

        // 4. Loop only for the exact number of background tiles needed
        for (let row = 0; row < bgRows; row++) {
            for (let col = 0; col < bgCols; col++) {

                // Calculate the exact center pixel of where this tile should go
                const x = col * bgPixelSize;
                const y = row * bgPixelSize;
                const centerX = x + bgPixelSize / 2;
                const centerY = y + bgPixelSize / 2;

                // Save the normal unrotated canvas state
                ctx.save();

                // Move the canvas origin (0,0) to the center of our tile
                ctx.translate(centerX, centerY);

                // Alternating checkerboard logic!
                // If the sum of row+col is odd, rotate it 180 degrees (Math.PI radians)
                if ((row + col) % 2 !== 0) {
                    ctx.rotate((Math.PI));
                }

                // Draw the image around our new center point
                ctx.drawImage(
                    backgroundImage,
                    -bgPixelSize / 2,   // Shift left by half width
                    -bgPixelSize / 2,   // Shift up by half height
                    bgPixelSize,
                    bgPixelSize
                );

                // Restore the canvas back to normal for the next tile!
                ctx.restore();
            }
        }
    }

    static loadHintsOntoLevel(levelConfig, levelData) {
        if (!levelConfig.hints) return;
        levelConfig.hints.forEach(hintConfig => {
            if (HintManager.hasSeen(hintConfig.id)) return;

            const xPos = hintConfig.targetCol * this.tileSize;
            const yPos = hintConfig.targetRow * this.tileSize;

            levelData.hints.push({
                id: hintConfig.id,
                x: xPos,
                y: yPos,
                text: hintConfig.text,
                direction: hintConfig.direction || 'down', // Default to 'down' to show hint above the entity
                triggerType: hintConfig.triggerType || 'proximity', // Default to 'proximity' to dismiss when player is near
                isActive: true
            });
        });
    }

    static loadDynamicLevelEntities(levelConfig, levelData) {
        if (levelConfig.movingPlatforms) {
            levelConfig.movingPlatforms.forEach(config => {
                levelData.platforms.push(
                    new MovingPlatform(
                        config.startCol * this.tileSize,
                        config.startRow * this.tileSize,
                        config.width * this.tileSize,
                        this.tileSize,
                        config.distance,
                        config.speed,
                        config.isHorizontal,
                        config.startingDirection,
                    )
                );
            });
        }
    }

    static restartLevel() {
        return this.loadCurrentLevel();
    }
}