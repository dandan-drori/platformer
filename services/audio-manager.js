export class AudioManager {
    static loadAll(manifest) {
        const promises = [];

        for (const [key, config] of Object.entries(manifest)) {
            if (config.type !== 'audio_group') continue; // Skip non-audio groups
            this[key] = {};

            for (const [audioKey, audioConfig] of Object.entries(config.assets)) {
                const audioObj = new Audio();
                this[key][audioKey] = audioObj;

                promises.push(this._loadAudio(audioObj, audioConfig.src));
            }

        }

        return Promise.all(promises);
    }

    static play(namespace, key, options = {}) {
        if (this[namespace] && this[namespace][key]) {
            const audio = this[namespace][key];

            audio.loop = !!options.loop;

            audio.volume = options.volume ?? 1.0; // Default to full volume if not specified

            // If the audio is already playing, rewind it to 0.0 seconds so it can instantly play again.
            audio.currentTime = 0;

            // Browsers require a user interaction (like a click) before audio can play.
            // The .catch() prevents the game from crashing if it tries to play too early!
            audio.play().catch(error => {
                console.warn(`Browser blocked audio playback for ${key}`, error);
            });
        }
    }

    static pause(namespace, key, options = {}) {
        if (this[namespace] && this[namespace][key]) {
            const audio = this[namespace][key];
            audio.pause();
        }
    }

    static stop(namespace, key) {
        if (this[namespace] && this[namespace][key]) {
            const audio = this[namespace][key];
            audio.pause();
            audio.currentTime = 0; // Reset to the beginning
        }
    }

    static resume(namespace, key, options = {}) {
        if (this[namespace] && this[namespace][key]) {
            const audio = this[namespace][key];

            audio.loop = !!options.loop;

            audio.volume = options.volume ?? 1.0; // Default to full volume if not specified

            // Browsers require a user interaction (like a click) before audio can play.
            // The .catch() prevents the game from crashing if it tries to play too early!
            audio.play().catch(error => {
                console.warn(`Browser blocked audio playback for ${key}`, error);
            });
        }
    }

    static _loadAudio(audioObj, src) {
        return new Promise((resolve, reject) => {
            audioObj.oncanplaythrough = () => resolve();
            audioObj.onerror = () => reject(new Error(`Failed to load audio: ${src}`));

            audioObj.src = src;
            audioObj.load(); // Force the browser to start downloading
        });
    }
}