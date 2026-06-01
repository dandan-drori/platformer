import { LevelManager } from '../services/level-manager.js';

export const canvasEl = document.querySelector('#canvas');
export const ctx = canvasEl.getContext('2d');
ctx.imageSmoothingEnabled = false;

const currentLevel = LevelManager.levels[LevelManager.currentLevel].grid;

const mapColumns = currentLevel[0].length; // How many characters wide?
const mapRows = currentLevel.length;       // How many strings tall?

// 1. Set the INTERNAL resolution to perfectly fit the map
canvasEl.width = mapColumns * LevelManager.tileSize;
canvasEl.height = mapRows * LevelManager.tileSize;

export const canvasDimensions = {
    width: canvasEl.width,
    height: canvasEl.height
};