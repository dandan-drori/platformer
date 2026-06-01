export class ImageManager {
    static loadAll(manifest) {
        const promises = [];

        for (const [key, config] of Object.entries(manifest)) {

            // 1. Handle Static Image Groups (Our new namespace architecture!)
            if (config.type === 'image_group') {
                this[key] = {}; // Initialize the namespace (e.g., this.walls = {})

                for (const [assetKey, assetConfig] of Object.entries(config.assets)) {
                    this[key][assetKey] = { img: new Image(), isLoaded: false };
                    promises.push(this._loadImage(this[key][assetKey], assetConfig.src));
                }
            }

            // 2. Handle Animation Groups
            else if (config.type === 'animation_group') {
                this[key] = {};
                for (const [animKey, animConfig] of Object.entries(config.animations)) {
                    this[key][animKey] = {
                        img: new Image(),
                        isLoaded: false,
                        frames: animConfig.frames,
                        src: animConfig.src
                    };
                    promises.push(this._loadAnimation(this[key][animKey]));
                }
            }

            // 3. Handle Arrays
            else if (config.type === 'image_array') {
                this[key] = [];
                for (let i = 0; i < config.count; i++) {
                    const asset = { img: new Image(), isLoaded: false };
                    this[key].push(asset);
                    promises.push(this._loadImage(asset, config.template(i)));
                }
            }
        }

        return Promise.all(promises);
    }

    static _loadImage(asset, src) {
        return new Promise((resolve, reject) => {
            asset.img.onload = () => {
                asset.isLoaded = true;
                resolve();
            };
            asset.img.onerror = () => reject(new Error(`Failed to load ${src}`));
            asset.img.src = src;
        });
    }

    static _loadAnimation(anim) {
        return new Promise((resolve, reject) => {
            anim.img.onload = () => {
                anim.frameWidth = anim.img.width / anim.frames;
                anim.frameHeight = anim.img.height;
                anim.isLoaded = true;
                resolve();
            };
            anim.img.onerror = () => reject(new Error(`Failed to load ${anim.src}`));
            anim.img.src = anim.src;
        });
    }
}