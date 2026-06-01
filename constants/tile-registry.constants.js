import { TileTypes } from './tile-types.constants.js';
import { Player } from '../game-entities/player.js';
import { Scene } from '../game-entities/scene.js';
import { Door } from '../game-entities/door.js';
import { ImageManager } from '../services/image-manager.js';
import { Collectable } from '../game-entities/collectable.js';
import { Trap } from '../game-entities/trap.js';
import { Goomba } from '../game-entities/goomba.js';
import { Checkpoint } from '../game-entities/checkpoint.js';
import { Box } from '../game-entities/box.js';

export const TileRegistry = {
    [TileTypes.PLAYER]: {
        init: (data) => data.player = null,
        build: (x, y, tileSize, data) => {
            data.player = Player.buildPlayer({ x, y });
        }
    },
    [TileTypes.PLATFORM]: {
        init: (data) => data.platforms = [],
        build: (x, y, tileSize, data) => {
            data.platforms.push(Scene.buildPlatform(x, y, tileSize, tileSize));
        }
    },
    [TileTypes.WALL_LEFT]: {
        init: (data) => data.leftWalls = [],
        build: (x, y, tileSize, data) => {
            data.leftWalls.push(Scene.buildPlatform(x, y, tileSize, tileSize).setImage(ImageManager.walls.left.img));
        }
    },
    [TileTypes.WALL_RIGHT]: {
        init: (data) => data.rightWalls = [],
        build: (x, y, tileSize, data) => {
            data.rightWalls.push(Scene.buildPlatform(x, y, tileSize, tileSize).setImage(ImageManager.walls.right.img));
        }
    },
    [TileTypes.DOOR]: {
        init: (data) => data.door = null,
        build: (x, y, tileSize, data) => {
            data.door = new Door(x - tileSize, y - tileSize, tileSize * 2, tileSize * 2).setImage(ImageManager.objects.door.img);
        }
    },
    [TileTypes.COIN]: {
        init: (data) => data.coins = [],
        build: (x, y, tileSize, data) => {
            const animation = { preloadedImage: ImageManager.objects.coin.img, isLoaded: ImageManager.objects.coin.isLoaded, frames: 7 };
            data.coins.push(new Collectable({ x, y }, { width: tileSize, height: tileSize }, animation));
        }
    },
    [TileTypes.SPIKES]: {
        init: (data) => data.spikes = [],
        build: (x, y, tileSize, data) => {
            const animation = { preloadedImage: ImageManager.traps.spikes.img, isLoaded: ImageManager.traps.spikes.isLoaded, frames: 7 };
            data.spikes.push(new Trap({ x: x - tileSize, y: y - tileSize * 2 }, { width: tileSize * 3, height: tileSize * 3 }, animation));
        }
    },
    [TileTypes.GOOMBA]: {
        init: (data) => data.goombas = [],
        build: (x, y, tileSize, data) => {
            const newGoomba = new Goomba(x, y, tileSize, tileSize);
            data.goombas.push(newGoomba);
        }
    },
    [TileTypes.CHECKPOINT]: {
        init: (data) => data.checkpoints = [],
        build: (x, y, tileSize, data) => {
            const newCheckpoint = new Checkpoint(x - tileSize * 2, y - tileSize * 2, tileSize * 3, tileSize * 3);
            data.checkpoints.push(newCheckpoint);
        }
    },
    [TileTypes.BOX]: {
        init: (data) => data.boxes = [],
        build: (x, y, tileSize, data) => {
            const newBox = new Box(x, y, tileSize, tileSize);
            data.boxes.push(newBox);
        }
    },
};