export class HintManager {
    static storageKey = 'platformer_seenHints';

    static getSeenHints() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.warn("Could not read from localStorage.", error);
            return [];
        }
    }

    static hasSeen(hintId) {
        return this.getSeenHints().includes(hintId);
    }

    static markAsSeen(hintId) {
        const seen = this.getSeenHints();

        if (seen.includes(hintId)) return;
        seen.push(hintId);
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(seen));
        } catch (error) {
            console.warn("Could not write to localStorage.", error);
        }
    }

    static resetHints() {
        localStorage.removeItem(this.storageKey);
        console.log("Hint history cleared!");
    }
}