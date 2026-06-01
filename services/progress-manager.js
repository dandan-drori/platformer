export class ProgressManager {
    static storageKey = 'platformer_unlocked_level';
    static completedStorageKey = 'platformer_completed_level';

    static getHighestUnlockedLevel() {
        const savedLevel = localStorage.getItem(this.storageKey);
        // If they have a save file, return it as an integer. Otherwise, return 1!
        return savedLevel ? parseInt(savedLevel, 10) : 1;
    }

    static unlockLevel(targetLevelNumber) {
        const currentUnlocked = this.getHighestUnlockedLevel();

        // Only update the save file if they beat the HIGHEST level they had unlocked!
        if (targetLevelNumber < currentUnlocked) return;
        localStorage.setItem(this.storageKey, targetLevelNumber);
    }

    static getHighestCompletedLevel() {
        const savedLevel = localStorage.getItem(this.completedStorageKey);
        return savedLevel ? parseInt(savedLevel, 10) : 0;
    }

    static markLevelAsComplete(targetLevelNumber) {
        const highestCompletedLevel = this.getHighestCompletedLevel();

        // Only update the save file if they beat the HIGHEST level they had completed!
        if (targetLevelNumber <= highestCompletedLevel) return;
        localStorage.setItem(this.completedStorageKey, targetLevelNumber);


    }
}