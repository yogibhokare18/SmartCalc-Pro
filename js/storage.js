
/* =========================================
   SMARTCALC PRO - STORAGE MANAGEMENT
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";

/* 01. STORAGE KEYS */

const STORAGE_KEYS = Object.freeze({

    HISTORY: "smartcalc_history",
    THEME: "smartcalc_theme",
    MEMORY: "smartcalc_memory",
    MODE: "smartcalc_mode",
    SETTINGS: "smartcalc_settings",
    CURRENCY: "smartcalc_currency",
    ANGLE: "smartcalc_angle",
    PROGRAMMER: "smartcalc_programmer"

});

/* 02. DEFAULT SETTINGS */

const DEFAULT_SETTINGS = Object.freeze({

    theme: "dark",
    mode: "standard",
    angleMode: "DEG",
    soundEnabled: false,
    keyboardEnabled: true,
    historyEnabled: true,
    decimalPrecision: 10,
    maxHistory: 100

});

/* 03. STORAGE MANAGEMENT CLASS */

class StorageManager {

    /* Save Data */

    static set(key, value) {

        try {

            const data = JSON.stringify(value);

            localStorage.setItem(key, data);

            return true;

        } catch (error) {

            console.error(
                "Storage Save Error:",
                error
            );

            return false;
        }
    }

    /* Retrieve Data */

    static get(key, defaultValue = null) {

        try {

            const data = localStorage.getItem(key);

            return data !== null
                ? JSON.parse(data)
                : defaultValue;

        } catch (error) {

            console.error(
                "Storage Read Error:",
                error
            );

            return defaultValue;
        }
    }

    /* Remove Specific Data */

    static remove(key) {

        try {

            localStorage.removeItem(key);

            return true;

        } catch (error) {

            console.error(
                "Storage Remove Error:",
                error
            );

            return false;
        }
    }

    

    /* Check Key Availability */

    static exists(key) {

        try {

            return localStorage.getItem(key) !== null;

        } catch (error) {

            return false;
        }
    }

    /* Clear SmartCalc Data Only */

    static clearAll() {

        let success = true;

        Object.values(STORAGE_KEYS).forEach(key => {

            if (!this.remove(key)) {
                success = false;
            }

        });

        return success;
    }

    /* Check Browser Storage Support */

    static isAvailable() {

        try {

            const testKey = "smartcalc_storage_test";

            localStorage.setItem(testKey, "test");

            localStorage.removeItem(testKey);

            return true;

        } catch (error) {

            return false;
        }
    }
}

/* 04. CALCULATION HISTORY STORAGE */

class HistoryStorage {

    static getHistory() {

        const history = StorageManager.get(
            STORAGE_KEYS.HISTORY,
            []
        );

        return Array.isArray(history)
            ? history
            : [];
    }

    static saveHistory(history) {

        if (!Array.isArray(history)) {
            return false;
        }

        return StorageManager.set(
            STORAGE_KEYS.HISTORY,
            history
        );
    }

    static addCalculation(expression, result) {

        const settings = SettingsStorage.getSettings();

        if (!settings.historyEnabled) {
            return false;
        }

        const history = this.getHistory();

        const calculation = {

            id: globalThis.crypto?.randomUUID?.()
                || Date.now() + "-" + Math.random(),

            expression: String(expression),

            result: String(result),

            timestamp: new Date().toISOString()

        };

        history.unshift(calculation);

        const limitedHistory = history.slice(
            0,
            settings.maxHistory
        );

        return this.saveHistory(limitedHistory);
    }

    static deleteCalculation(id) {

        const history = this.getHistory();

        const updatedHistory = history.filter(
            item => item.id !== id
        );

        return this.saveHistory(updatedHistory);
    }

    static clearHistory() {

        return this.saveHistory([]);
    }
}

/* 05. THEME STORAGE */

class ThemeStorage {

    static themes = [

        "dark",
        "light",
        "amoled",
        "purple",
        "ocean"

    ];

    static getTheme() {

        const theme = StorageManager.get(
            STORAGE_KEYS.THEME,
            "dark"
        );

        return this.themes.includes(theme)
            ? theme
            : "dark";
    }

    static saveTheme(theme) {

        if (!this.themes.includes(theme)) {
            return false;
        }

        return StorageManager.set(
            STORAGE_KEYS.THEME,
            theme
        );
    }
}

/* 06. MEMORY STORAGE */

class MemoryStorage {

    static getMemory() {

        const value = StorageManager.get(
            STORAGE_KEYS.MEMORY,
            0
        );

        return typeof value === "number"
            && Number.isFinite(value)
            ? value
            : 0;
    }

    static saveMemory(value) {

        if (!Number.isFinite(value)) {
            return false;
        }

        return StorageManager.set(
            STORAGE_KEYS.MEMORY,
            value
        );
    }

    static clearMemory() {

        return this.saveMemory(0);
    }

    static addMemory(value) {

        if (!Number.isFinite(value)) {
            return false;
        }

        return this.saveMemory(
            this.getMemory() + value
        );
    }

    static subtractMemory(value) {

        if (!Number.isFinite(value)) {
            return false;
        }

        return this.saveMemory(
            this.getMemory() - value
        );
    }
}

/* 07. CALCULATOR MODE STORAGE */

class ModeStorage {

    static modes = [

        "standard",
        "scientific",
        "programmer",
        "unit",
        "currency",
        "graph"

    ];

    static getMode() {

        const mode = StorageManager.get(
            STORAGE_KEYS.MODE,
            "standard"
        );

        return this.modes.includes(mode)
            ? mode
            : "standard";
    }

    static saveMode(mode) {

        if (!this.modes.includes(mode)) {
            return false;
        }

        return StorageManager.set(
            STORAGE_KEYS.MODE,
            mode
        );
    }
}

/* 08. APPLICATION SETTINGS */

class SettingsStorage {

    static getSettings() {

        const saved = StorageManager.get(
            STORAGE_KEYS.SETTINGS,
            {}
        );

        const settings = {
            ...DEFAULT_SETTINGS,
            ...(saved && typeof saved === "object"
                ? saved
                : {})
        };

        return {

            ...settings,

            maxHistory:
                Number.isInteger(settings.maxHistory)
                && settings.maxHistory > 0
                && settings.maxHistory <= 1000
                    ? settings.maxHistory
                    : 100,

            decimalPrecision:
                Number.isInteger(settings.decimalPrecision)
                && settings.decimalPrecision >= 1
                && settings.decimalPrecision <= 15
                    ? settings.decimalPrecision
                    : 10

        };
    }

    static saveSettings(settings) {

        return StorageManager.set(
            STORAGE_KEYS.SETTINGS,
            settings
        );
    }

    static updateSetting(key, value) {

        if (!Object.hasOwn(DEFAULT_SETTINGS, key)) {
            return false;
        }

        const settings = this.getSettings();

        settings[key] = value;

        return this.saveSettings(settings);
    }

    static resetSettings() {

        return this.saveSettings({
            ...DEFAULT_SETTINGS
        });
    }
}

/* 09. CURRENCY PREFERENCES */

class CurrencyStorage {

    static getPreferences() {

        return StorageManager.get(
            STORAGE_KEYS.CURRENCY,
            {
                from: "USD",
                to: "INR"
            }
        );
    }

    static savePreferences(from, to) {

        if (
            !/^[A-Z]{3}$/.test(from) ||
            !/^[A-Z]{3}$/.test(to)
        ) {
            return false;
        }

        return StorageManager.set(
            STORAGE_KEYS.CURRENCY,
            {
                from: from,
                to: to
            }
        );
    }
}

/* 10. ANGLE MODE STORAGE */

class AngleStorage {

    static getAngleMode() {

        const mode = StorageManager.get(
            STORAGE_KEYS.ANGLE,
            "DEG"
        );

        return mode === "RAD" ? "RAD" : "DEG";
    }

    static saveAngleMode(mode) {

        if (!["DEG", "RAD"].includes(mode)) {
            return false;
        }

        return StorageManager.set(
            STORAGE_KEYS.ANGLE,
            mode
        );
    }
}

/* 11. INITIALIZE STORAGE */

function initializeStorage() {

    if (!StorageManager.isAvailable()) {

        console.warn(
            "Local Storage is unavailable."
        );

        return false;
    }

    const defaults = {

    [STORAGE_KEYS.HISTORY]: [],

    [STORAGE_KEYS.THEME]: "dark",

    [STORAGE_KEYS.MEMORY]: 0,

    [STORAGE_KEYS.MODE]: "standard",

    [STORAGE_KEYS.SETTINGS]: {
        ...DEFAULT_SETTINGS
    },

    [STORAGE_KEYS.CURRENCY]: {
        from: "USD",
        to: "INR"
    },

    [STORAGE_KEYS.ANGLE]: "DEG",

    [STORAGE_KEYS.PROGRAMMER]: {
        base: "DEC",
        bits: 64
    },

    [STORAGE_KEYS.UNITS]: {
        category: "length",
        from: "km",
        to: "m"
    },

    [STORAGE_KEYS.EXCHANGE_RATES]: null,

    [STORAGE_KEYS.FOLLOW_SYSTEM]: false,

    [STORAGE_KEYS.VOICE_LANGUAGE]: "en-IN",

    [STORAGE_KEYS.VOICE_SPEECH]: true

};

    let success = true;

    Object.entries(defaults).forEach(([key, value]) => {

        if (!StorageManager.exists(key)) {

            if (!StorageManager.set(key, value)) {
                success = false;
            }
        }

    });

    if (success) {
        console.log(
            "SmartCalc Pro Storage Initialized"
        );
    }

    return success;
}

/* 12. START STORAGE SYSTEM */

initializeStorage();

/* END OF STORAGE.JS */