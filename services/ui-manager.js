import { LevelManager } from './level-manager.js';
import { GameManager } from './game-manager.js';
import { GameStates } from '../constants/game-states.constants.js';
import { ctx, canvasDimensions } from '../game-entities/canvas.js';
import { GameEndStates } from '../constants/game-end-states.constants.js';
import { AudioManager } from './audio-manager.js';
import { BackgroundMusic } from '../constants/background-music.constants.js';

export class UIManager {
    static overlayPanelUI = {
        buttons: [],
        init: () => {
            const centerX = canvasDimensions.width / 2;
            const centerY = canvasDimensions.height / 2;

            this.overlayPanelUI.buttons = [
                {
                    id: 'play_again',
                    text: 'PLAY AGAIN',
                    // Centered horizontally, pushed up a bit
                    x: centerX - 100,
                    y: centerY - 10,
                    width: 200,
                    height: 50,
                    isPrimary: true,
                    isHovered: false,
                    action: () => {
                        // Restart the current level
                        GameManager.gameEndState = GameEndStates.NONE;
                        const entities = LevelManager.loadCurrentLevel();
                        GameManager.setGameEntities(entities);
                    }
                },
                {
                    id: 'main_menu',
                    text: 'Return to Menu',
                    // Placed below the primary button
                    x: centerX - 75,
                    y: centerY + 60,
                    width: 150,
                    height: 35,
                    isPrimary: false,
                    isHovered: false,
                    action: () => {
                        GameManager.gameEndState = GameEndStates.NONE;
                        GameManager.currentState = GameStates.HOME;
                        AudioManager.stop('music', BackgroundMusic.STAGE_1);
                    }
                }
            ];
        }
    };
    static hintLayouts = {
        left: ({ hint, boxWidth, boxHeight, pointerSize, targetCenterX, targetCenterY, tileSize }) => {
            const boxX = hint.x + tileSize + pointerSize;
            const boxY = targetCenterY - (boxHeight / 2);
            return {
                boxX, boxY,
                triangle: [
                    { x: boxX, y: targetCenterY - pointerSize },
                    { x: boxX - pointerSize, y: targetCenterY },
                    { x: boxX, y: targetCenterY + pointerSize }
                ]
            };
        },
        right: ({ hint, boxWidth, boxHeight, pointerSize, targetCenterX, targetCenterY }) => {
            const boxX = hint.x - boxWidth - pointerSize;
            const boxY = targetCenterY - (boxHeight / 2);
            return {
                boxX, boxY,
                triangle: [
                    { x: boxX + boxWidth, y: targetCenterY - pointerSize },
                    { x: boxX + boxWidth + pointerSize, y: targetCenterY },
                    { x: boxX + boxWidth, y: targetCenterY + pointerSize }
                ]
            };
        },
        up: ({ hint, boxWidth, boxHeight, pointerSize, targetCenterX, targetCenterY, tileSize }) => {
            const boxX = targetCenterX - (boxWidth / 2);
            const boxY = hint.y + tileSize + pointerSize;
            return {
                boxX, boxY,
                triangle: [
                    { x: targetCenterX - pointerSize, y: boxY },
                    { x: targetCenterX, y: boxY - pointerSize },
                    { x: targetCenterX + pointerSize, y: boxY }
                ]
            };
        },
        down: ({ hint, boxWidth, boxHeight, pointerSize, targetCenterX, targetCenterY }) => {
            const boxX = targetCenterX - (boxWidth / 2);
            const boxY = hint.y - boxHeight - pointerSize;
            return {
                boxX, boxY,
                triangle: [
                    { x: targetCenterX - pointerSize, y: boxY + boxHeight },
                    { x: targetCenterX, y: boxY + boxHeight + pointerSize },
                    { x: targetCenterX + pointerSize, y: boxY + boxHeight }
                ]
            };
        }
    };
    static topBarHeight = 10;

    static drawHealthBar(currentHP, maxHP) {
        // Retro sizing and positioning
        const x = 22;
        const y = this.topBarHeight;
        const width = 150;
        const height = 24;
        const border = 4; // Thick 4px border for that 8-bit look

        // Calculate how full the bar should be (from 0.0 to 1.0)
        const healthPercent = Math.max(0, currentHP / maxHP);

        // 1. Draw the chunky black outer border
        ctx.fillStyle = '#000000';
        ctx.fillRect(x, y, width, height);

        // 2. Draw the empty background (Dark Red/Brown)
        ctx.fillStyle = '#4a0000';
        ctx.fillRect(x + border, y + border, width - border * 2, height - border * 2);

        // 3. Determine the color of the health!
        if (healthPercent > 0.3) {
            ctx.fillStyle = '#ff2222'; // Standard bright retro red
        } else {
            // THE DANGER ZONE: Make the health bar flash white when below 30% HP!
            // We use the system clock to toggle between true and false every 200ms
            const isFlashing = Math.floor(Date.now() / 200) % 2 === 0;
            ctx.fillStyle = isFlashing ? '#ffffff' : '#ff2222';
        }

        // 4. Draw the actual remaining health over top of the background
        ctx.fillRect(
            x + border,
            y + border,
            (width - border * 2) * healthPercent,
            height - border * 2
        );
    }

    static showOverlayPanel(title, buttons) {
        const centerX = canvasDimensions.width / 2;
        const centerY = canvasDimensions.height / 2;

        // 1. Draw the Dimming Overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'; // 60% black
        ctx.fillRect(0, 0, canvasDimensions.width, canvasDimensions.height);

        // 2. Draw the Modal Background
        const modalWidth = 340;
        const modalHeight = 240;
        ctx.fillStyle = '#2b2b2b'; // Dark gray popup
        ctx.strokeStyle = '#ffffff'; // White border
        ctx.lineWidth = 2;
        ctx.fillRect(centerX - modalWidth/2, centerY - modalHeight/2, modalWidth, modalHeight);
        ctx.strokeRect(centerX - modalWidth/2, centerY - modalHeight/2, modalWidth, modalHeight);

        // 3. Draw the Title
        ctx.fillStyle = '#ff4c4c'; // Red Game Over text
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, centerX, centerY - 70);

        // 4. Draw the Buttons
        buttons.forEach(btn => {
            // Pick colors based on Primary status AND Hover status
            if (btn.isPrimary) {
                ctx.fillStyle = btn.isHovered ? '#45a049' : '#4CAF50'; // Bright Green
            } else {
                ctx.fillStyle = btn.isHovered ? '#777777' : '#555555'; // Muted Gray
            }

            // Draw Button Background
            ctx.fillRect(btn.x, btn.y, btn.width, btn.height);

            // Draw Button Border
            ctx.strokeStyle = btn.isHovered ? '#ffffff' : '#000000';
            ctx.lineWidth = 1;
            ctx.strokeRect(btn.x, btn.y, btn.width, btn.height);

            // Draw Button Text
            ctx.fillStyle = '#ffffff';
            ctx.font = btn.isPrimary ? 'bold 20px Arial' : '16px Arial';
            ctx.fillText(btn.text, btn.x + btn.width/2, btn.y + btn.height/2);
        });
    }

    static drawHintBubble(hint, tileSize) {
        if (!hint.isActive) return;

        ctx.save();
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const lines = hint.text.split('\n');
        const lineHeight = 18;

        let maxLineWidth = 0;
        lines.forEach(line => {
            const width = ctx.measureText(line).width;
            if (width > maxLineWidth) maxLineWidth = width;
        });

        const paddingX = 12;
        const paddingY = 10;
        const boxWidth = maxLineWidth + (paddingX * 2);
        const boxHeight = (lines.length * lineHeight) + (paddingY * 2);
        const pointerSize = 8;

        const targetCenterX = hint.x + (tileSize / 2);
        const targetCenterY = hint.y + (tileSize / 2);

        // 1. Grab the layout strategy (defaulting to 'down')
        const layoutStrategy = this.hintLayouts[hint.direction] || this.hintLayouts['down'];

        // 2. Execute the strategy to get our coordinates
        const { boxX, boxY, triangle } = layoutStrategy({
            hint, boxWidth, boxHeight, pointerSize, targetCenterX, targetCenterY, tileSize
        });

        // 3. Draw the Box Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
        ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

        // 4. Draw the Pointer Triangle
        ctx.beginPath();
        ctx.moveTo(triangle[0].x, triangle[0].y);
        ctx.lineTo(triangle[1].x, triangle[1].y);
        ctx.lineTo(triangle[2].x, triangle[2].y);
        ctx.closePath();
        ctx.fill();

        // 5. Draw the Text
        ctx.fillStyle = '#ffffff';
        lines.forEach((line, index) => {
            const textY = boxY + paddingY + (index * lineHeight);
            ctx.fillText(line, boxX + (boxWidth / 2), textY);
        });

        ctx.restore();
    }

    static drawHUD() {
        const currentCoins = GameManager.collectedCoinsCount || 0;
        const totalLevelCoins = GameManager.totalLevelCoins || 0;

        // 1. Draw the Coin Icon (A simple golden circle with a border)
        const iconX = 200;
        const iconY = 22.5;
        const radius = 12;

        ctx.beginPath();
        ctx.arc(iconX, iconY, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#FFD700'; // Gold color
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#DAA520'; // Darker gold border
        ctx.stroke();

        // 2. Setup Text Styling
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        // 3. Add a subtle text shadow so it's readable over any background!
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        // 4. Draw the Text
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${currentCoins} / ${totalLevelCoins}`, iconX + 20, iconY + 2);

        // 5. CRITICAL: Reset the shadow so it doesn't affect the rest of your game!
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    }

    static initialize() {
        this.overlayPanelUI.init();
    }
}