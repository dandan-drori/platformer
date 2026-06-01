import { SoundsEffects } from './sounds-effects.constants.js';
import { BackgroundMusic } from './background-music.constants.js';

const audioBasePath = './assets/0 Audio';
const backgroundMusicBasePath = './assets/0 Audio/Background';
const playerAssetsBasePath = './assets/1 Main Characters/2';
const interfaceAssetsBasePath = './assets/5 GUI/Interface';
const iconsBasePath = './assets/5 GUI/Icons';
const trapsBasePath = './assets/6 Traps';
const objectsBasePath = './assets/3 Objects';
const backgroundsBasePath = './assets/2 Locations/Backgrounds';
const goombaAssetsBasePath = './assets/4 Enemies/2';
const checkpointsAssetsBasePath = './assets/3 Objects/Checkpoints';
const boxesAssetsBasePath = './assets/3 Objects/Boxes';

export const AssetManifest = {
    sfx: {
        type: 'audio_group',
        assets: {
            [SoundsEffects.COIN_COLLECT]:   { src: `${audioBasePath}/${SoundsEffects.COIN_COLLECT}.mp3` },
            [SoundsEffects.SPIKES_HIT]:    { src: `${audioBasePath}/${SoundsEffects.SPIKES_HIT}.mp3` },
            [SoundsEffects.LEVEL_COMPLETE]:    { src: `${audioBasePath}/${SoundsEffects.LEVEL_COMPLETE}.mp3` },
            [SoundsEffects.GAME_OVER]:    { src: `${audioBasePath}/${SoundsEffects.GAME_OVER}.mp3` },
            [SoundsEffects.MONSTER_HIT]:    { src: `${audioBasePath}/${SoundsEffects.MONSTER_HIT}.mp3` },
            [SoundsEffects.MONSTER_DIE]:    { src: `${audioBasePath}/${SoundsEffects.MONSTER_DIE}.mp3` },
            [SoundsEffects.PLAYER_LAND]:    { src: `${audioBasePath}/${SoundsEffects.PLAYER_LAND}.mp3` },
            [SoundsEffects.WALL_SLIDE]:    { src: `${audioBasePath}/${SoundsEffects.WALL_SLIDE}.mp3` },
            [SoundsEffects.PLAYER_JUMP]:   { src: `${audioBasePath}/${SoundsEffects.PLAYER_JUMP}.mp3` },
            [SoundsEffects.WALL_JUMP]:   { src: `${audioBasePath}/${SoundsEffects.WALL_JUMP}.mp3` },
        }
    },
    music: {
        type: 'audio_group',
        assets: {
            [BackgroundMusic.STAGE_1]:  { src: `${backgroundMusicBasePath}/${BackgroundMusic.STAGE_1}.mp3` },
        }
    },
    walls: {
        type: 'image_group',
        assets: {
            left:  { src: `${interfaceAssetsBasePath}/Tile_60.png` },
            right: { src: `${interfaceAssetsBasePath}/Tile_58.png` }
        }
    },
    platforms: {
        type: 'image_group',
        assets: {
            main: { src: `${interfaceAssetsBasePath}/Tile_46.png` } // Room for ice, fire, etc later!
        }
    },
    backgrounds: {
        type: 'image_group',
        assets: {
            main: { src: `${backgroundsBasePath}/6.png` }
        }
    },
    objects: {
        type: 'image_group',
        assets: {
            coin: { src: `${objectsBasePath}/Gems/3.png` },
            door: { src: `${objectsBasePath}/door.png` },
        }
    },
    traps: {
        type: 'image_group',
        assets: {
            spikes: { src: `${trapsBasePath}/4.png` }
        }
    },
    ui: {
        type: 'image_group',
        assets: {
            blackCover:    { src: `${interfaceAssetsBasePath}/Tile_20.png` },
            lockIcon:      { src: `${iconsBasePath}/Icon_06.png` },
            checkMarkIcon: { src: `${iconsBasePath}/Icon_23.png` }
        }
    },
    // --- ANIMATIONS ---
    playerAnimations: {
        type: 'animation_group',
        animations: {
            idle: { src: `${playerAssetsBasePath}/Idle.png`, frames: 11 },
            run:  { src: `${playerAssetsBasePath}/Run.png`, frames: 12 },
            jump: { src: `${playerAssetsBasePath}/Jump.png`, frames: 1 },
            fall: { src: `${playerAssetsBasePath}/Fall.png`, frames: 1 },
            hit:  { src: `${playerAssetsBasePath}/Hit.png`, frames: 7 },
            wall_jump:  { src: `${playerAssetsBasePath}/Wall_Jump.png`, frames: 5 },
        }
    },
    goombaAnimations: {
        type: 'animation_group',
        animations: {
            idle: { src: `${goombaAssetsBasePath}/Idle.png`, frames: 11 },
            run:  { src: `${goombaAssetsBasePath}/Run.png`, frames: 12 },
            jump: { src: `${goombaAssetsBasePath}/Jump.png`, frames: 1 },
            fall: { src: `${goombaAssetsBasePath}/Fall.png`, frames: 1 },
            hit:  { src: `${goombaAssetsBasePath}/Hit.png`, frames: 5 },
        }
    },
    boxesAnimations: {
        type: 'animation_group',
        animations: {
            idle:  { src: `${boxesAssetsBasePath}/1_Idle.png`, frames: 1 },
            hit:   { src: `${boxesAssetsBasePath}/1_Hit.png`, frames: 3 },
            break: { src: `${boxesAssetsBasePath}/1_Break.png`, frames: 1 },
        }
    },
    checkpointAnimations: {
        type: 'animation_group',
        animations: {
            no_flag:  { src: `${checkpointsAssetsBasePath}/Checkpoint_No_Flag.png`, frames: 1 },
            flag_out: { src: `${checkpointsAssetsBasePath}/Checkpoint_Flag_Out1.png`, frames: 7 },
            idle:     { src: `${checkpointsAssetsBasePath}/Checkpoint_Flag_Idle1.png`, frames: 7 },
        }
    },

    // --- ARRAYS ---
    levels: {
        type: 'image_array',
        count: 10,
        template: (idx) => {
            const levelNum = (idx + 1).toString().padStart(2, '0');
            return `./assets/5 GUI/Levels/1/1_${levelNum}.png`;
        }
    }
};