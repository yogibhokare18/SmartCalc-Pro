
/* =========================================
   SMARTCALC PRO - KEYBOARD SHORTCUT SYSTEM
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. KEYBOARD CONFIGURATION */

const KEYBOARD_CONFIG = Object.freeze({

    MODES: [
        "standard",
        "scientific",
        "programmer",
        "unit",
        "currency",
        "graph"
    ],

    SHORTCUTS: [
        ["0 - 9", "Enter numbers"],
        ["+ - * /", "Mathematical operators"],
        ["Enter / =", "Calculate result"],
        ["Backspace", "Delete last character"],
        ["Escape", "Clear calculator"],
        ["%", "Percentage"],
        [".", "Decimal point"],
        ["( )", "Parentheses"],
        ["Alt + 1", "Standard Calculator"],
        ["Alt + 2", "Scientific Calculator"],
        ["Alt + 3", "Programmer Calculator"],
        ["Alt + 4", "Unit Converter"],
        ["Alt + 5", "Currency Converter"],
        ["Alt + 6", "Graph Calculator"],
        ["Alt + T", "Change theme"],
        ["Alt + H", "Focus history"],
        ["Alt + M", "Memory recall"],
        ["Alt + F", "Toggle fullscreen"],
        ["Alt + K", "Keyboard shortcuts"],
        ["Ctrl + Shift + C", "Copy result"]
    ]

});


/* 02. KEYBOARD MANAGER CLASS */

class KeyboardManager {

    static initialized = false;

    static enabled = true;

    static helpModal = null;

    static previousFocus = null;


    /* 03. INITIALIZATION */

    static init() {

        if (this.initialized) {
            return;
        }

        this.initialized = true;

        const settings = SettingsStorage.getSettings();

        this.enabled = settings.keyboardEnabled !== false;

        this.createHelpModal();

        this.createHelpButton();

        this.bindEvents();

        console.log(
            "SmartCalc Pro Keyboard Manager Initialized"
        );

    }


    /* 04. BIND KEYBOARD EVENTS */

    static bindEvents() {

        document.addEventListener(
            "keydown",
            event => this.handleKeydown(event)
        );

    }


    /* 05. GET ACTIVE CALCULATOR MODE */

    static getActiveMode() {

        const panel = document.querySelector(
            ".mode-panel.active"
        );

        return panel?.id || "standard";

    }


    /* 06. CHECK EDITABLE ELEMENT */

    static isEditableElement(element) {

        if (!(element instanceof HTMLElement)) {
            return false;
        }

        if (element.isContentEditable) {
            return true;
        }

        if (element.matches("textarea, select")) {
            return true;
        }

        if (element.matches("input")) {

            return !element.readOnly &&
                !element.disabled;

        }

        return false;

    }


    /* 07. MAIN KEYBOARD HANDLER */

    static handleKeydown(event) {

        if (event.defaultPrevented || event.isComposing) {
            return;
        }

        if (this.helpModal?.open) {

            if (
                event.altKey &&
                event.code === "KeyK"
            ) {

                event.preventDefault();

                this.closeHelp();

            }

            return;

        }

        if (!this.enabled) {
            return;
        }

        const themeMenu = document.getElementById(
            "theme-menu"
        );

        if (themeMenu?.classList.contains("active")) {
            return;
        }

        if (this.isEditableElement(event.target)) {
            return;
        }

        if (event.altKey && !event.ctrlKey && !event.metaKey) {

            this.handleAltShortcuts(event);

            return;

        }

        if (event.ctrlKey || event.metaKey) {

            this.handleControlShortcuts(event);

            return;

        }

        if (
            event.target instanceof HTMLElement &&
            event.target.closest("button, a") &&
            ["Enter", " "].includes(event.key)
        ) {

            return;

        }

        const mode = this.getActiveMode();

        let handled = false;

        switch (mode) {

            case "standard":

                handled = this.handleStandardKeys(
                    event.key
                );

                break;

            case "scientific":

                handled = this.handleScientificKeys(
                    event.key
                );

                break;

            case "programmer":

                handled = this.handleProgrammerKeys(
                    event.key
                );

                break;

            default:

                break;

        }

        if (handled) {

            event.preventDefault();

            this.highlightKey(event.key);

        }

    }


    /* 08. STANDARD CALCULATOR KEYS */

    static handleStandardKeys(key) {

        if (/^[0-9.+\-*/()]$/.test(key)) {

            Calculator.append(key);

            return true;

        }

        switch (key) {

            case "Enter":
            case "=":

                Calculator.calculate();

                return true;

            case "Backspace":

                Calculator.deleteLast();

                return true;

            case "Escape":
            case "Delete":

                Calculator.clear();

                return true;

            case "%":

                Calculator.percentage();

                return true;

            default:

                return false;

        }

    }


    /* 09. SCIENTIFIC CALCULATOR KEYS */

    static handleScientificKeys(key) {

        if (/^[0-9.+\-*/^(),!]$/.test(key)) {

            return this.pressModeButton(
                "scientific",
                key
            );

        }

        const actions = {

            Enter: "calculate",

            "=": "calculate",

            Backspace: "delete",

            Escape: "clear",

            Delete: "clear",

            "%": "percent"

        };

        if (Object.hasOwn(actions, key)) {

            return this.pressModeAction(

                "scientific",

                actions[key]

            );

        }

        return false;

    }


    /* 10. PROGRAMMER CALCULATOR KEYS */

    static handleProgrammerKeys(key) {

        const value = key.toUpperCase();

        if (/^[0-9A-F+\-*/%&|^~]$/.test(value)) {

            return this.pressModeButton(

                "programmer",

                value

            );

        }

        const actions = {

            Enter: "calculate",

            "=": "calculate",

            Backspace: "delete",

            Escape: "clear",

            Delete: "clear"

        };

        if (Object.hasOwn(actions, key)) {

            return this.pressModeAction(

                "programmer",

                actions[key]

            );

        }

        return false;

    }


    /* 11. PRESS CALCULATOR BUTTON */

    static pressModeButton(mode, value) {

        const panel = document.getElementById(mode);

        if (!panel) {
            return false;
        }

        const buttons = Array.from(

            panel.querySelectorAll("button")

        );

        const aliases = {

            "*": ["*", "×"],

            "/": ["/", "÷"],

            "-": ["-", "−"],

            "^": ["^", "xʸ", "XOR"]

        };

        const values = aliases[value] || [value];

        const button = buttons.find(item => {

            if (item.disabled) {
                return false;
            }

            return [

                item.dataset.value,

                item.dataset.insert,

                item.dataset.operator,

                item.textContent.trim()

            ].some(candidate => values.includes(candidate));

        });

        if (!button) {
            return false;
        }

        button.click();

        return true;

    }


    /* 12. PRESS CALCULATOR ACTION */

    static pressModeAction(mode, action) {

        const panel = document.getElementById(mode);

        if (!panel) {
            return false;
        }

        const labels = {

            calculate: ["=", "Calculate"],

            clear: ["AC", "C", "Clear"],

            delete: ["DEL", "⌫", "Backspace"],

            percent: ["%"]

        };

        const buttons = Array.from(

            panel.querySelectorAll("button")

        );

        const button = buttons.find(item => {

            return !item.disabled && (

                item.dataset.action === action ||

                (labels[action] || []).includes(

                    item.textContent.trim()

                )

            );

        });

        if (!button) {
            return false;
        }

        button.click();

        return true;

    }


    /* 13. ALT KEY SHORTCUTS */

    static handleAltShortcuts(event) {

        const digit = event.code.match(/^Digit([1-6])$/);

        if (digit) {

            event.preventDefault();

            this.switchMode(

                KEYBOARD_CONFIG.MODES[Number(digit[1]) - 1]

            );

            return;

        }

        switch (event.code) {

            case "KeyT":

                event.preventDefault();

                ThemeManager.cycleTheme();

                break;

            case "KeyH":

                event.preventDefault();

                this.focusHistory();

                break;

            case "KeyM":

                event.preventDefault();

                this.switchMode("standard");

                Calculator.handleMemory("MR");

                break;

            case "KeyF":

                event.preventDefault();

                this.toggleFullscreen();

                break;

            case "KeyK":

                event.preventDefault();

                this.openHelp();

                break;

            default:

                break;

        }

    }


    /* 14. CONTROL KEY SHORTCUTS */

    static handleControlShortcuts(event) {

        if (

            event.shiftKey &&

            event.code === "KeyC" &&

            !event.altKey

        ) {

            const mode = this.getActiveMode();

            if (mode === "standard") {

                event.preventDefault();

                Calculator.copyResult();

            } else if (mode === "currency") {

                event.preventDefault();

                CurrencyConverter.copyResult();

            } else {

                const panel = document.getElementById(mode);

                const copyButton = panel?.querySelector(

                    '[data-action="copy"], button[id$="-copy"], button[id$="-copy-result"]'

                );

                if (copyButton && !copyButton.disabled) {

                    event.preventDefault();

                    copyButton.click();

                }

            }

        }

    }


    /* 15. SWITCH CALCULATOR MODE */

    static switchMode(mode) {

        if (!KEYBOARD_CONFIG.MODES.includes(mode)) {
            return false;
        }

        const button = document.querySelector(

            `.nav-btn[data-mode="${mode}"]`

        );

        if (!button) {
            return false;
        }

        button.click();

        return true;

    }


    /* 16. FOCUS CALCULATION HISTORY */

    static focusHistory() {

        const searchInput = document.getElementById(

            "history-search"

        );

        if (searchInput) {

            searchInput.scrollIntoView({

                behavior: "smooth",

                block: "center"

            });

            searchInput.focus({

                preventScroll: true

            });

        }

    }


    /* 17. FULLSCREEN SHORTCUT */

    static async toggleFullscreen() {

        try {

            if (document.fullscreenElement) {

                await document.exitFullscreen();

            } else if (

                document.documentElement.requestFullscreen

            ) {

                await document.documentElement.requestFullscreen();

            } else {

                throw new Error(

                    "Fullscreen is not supported."

                );

            }

        } catch (error) {

            this.notify(

                error.message || "Fullscreen unavailable.",

                "error"

            );

        }

    }


    /* 18. VISUAL KEYBOARD FEEDBACK */

    static highlightKey(key) {

        const mode = this.getActiveMode();

        const panel = document.getElementById(mode);

        if (!panel) {
            return;
        }

        const aliases = {

            Enter: ["=", "Calculate"],

            Backspace: ["DEL", "⌫"],

            Escape: ["AC", "C", "Clear"],

            Delete: ["AC", "C", "Clear"],

            "*": ["*", "×"],

            "/": ["/", "÷"],

            "-": ["-", "−"]

        };

        const values = aliases[key] || [key];

        const buttons = Array.from(

            panel.querySelectorAll("button")

        );

        const button = buttons.find(item => {

            return !item.disabled && [

                item.dataset.value,

                item.dataset.insert,

                item.textContent.trim()

            ].some(value => values.includes(value));

        });

        if (!button) {
            return;
        }

        button.classList.add("keyboard-active");

        setTimeout(() => {

            button.classList.remove("keyboard-active");

        }, 150);

    }


    /* 19. CREATE KEYBOARD HELP BUTTON */

    static createHelpButton() {

        if (document.getElementById("keyboard-help-btn")) {
            return;
        }

        const actions = document.querySelector(

            ".header-actions"

        );

        if (!actions) {
            return;
        }

        const button = document.createElement("button");

        button.type = "button";

        button.id = "keyboard-help-btn";

        button.title = "Keyboard Shortcuts (Alt + K)";

        button.setAttribute(

            "aria-label",

            "Open keyboard shortcuts"

        );

        button.innerHTML =

            '<i class="fa-solid fa-keyboard"></i>';

        button.addEventListener(

            "click",

            () => this.openHelp()

        );

        actions.appendChild(button);

    }


    /* 20. CREATE KEYBOARD HELP MODAL */

    static createHelpModal() {

        if (this.helpModal) {
            return;
        }

        const modal = document.createElement("dialog");

        modal.id = "keyboard-help-modal";

        modal.className = "keyboard-help-modal";

        modal.setAttribute(

            "aria-labelledby",

            "keyboard-help-title"

        );

        modal.innerHTML = `

            <div class="keyboard-modal-header">

                <h2 id="keyboard-help-title">

                    <i class="fa-solid fa-keyboard"></i>

                    Keyboard Shortcuts

                </h2>

                <button id="keyboard-help-close"
                        type="button"
                        aria-label="Close keyboard shortcuts">

                    <i class="fa-solid fa-xmark"></i>

                </button>

            </div>

            <p class="keyboard-modal-description">

                Calculate faster using your keyboard.

            </p>

            <div id="keyboard-shortcut-list"
                 class="keyboard-shortcut-list">
            </div>

            <div class="keyboard-settings">

                <label>

                    <input type="checkbox"
                           id="keyboard-enabled">

                    Enable keyboard shortcuts

                </label>

            </div>

            <p class="keyboard-modal-footer">

                SmartCalc Pro | CODEWITHYOGI_2005

            </p>

        `;

        document.body.appendChild(modal);

        this.helpModal = modal;

        const list = modal.querySelector(

            "#keyboard-shortcut-list"

        );

        KEYBOARD_CONFIG.SHORTCUTS.forEach(

            ([shortcut, description]) => {

                const row = document.createElement("div");

                row.className = "keyboard-shortcut-item";

                const key = document.createElement("kbd");

                key.textContent = shortcut;

                const label = document.createElement("span");

                label.textContent = description;

                row.append(key, label);

                list.appendChild(row);

            }

        );

        const checkbox = modal.querySelector(

            "#keyboard-enabled"

        );

        checkbox.checked = this.enabled;

        checkbox.addEventListener("change", event => {

            this.setEnabled(event.target.checked);

        });

        modal.querySelector("#keyboard-help-close")

            .addEventListener(

                "click",

                () => this.closeHelp()

            );

        modal.addEventListener("close", () => {

            this.previousFocus?.focus();

        });

    }


    /* 21. OPEN KEYBOARD HELP */

    static openHelp() {

        if (!this.helpModal || this.helpModal.open) {
            return;
        }

        this.previousFocus = document.activeElement;

        this.helpModal.showModal();

        document.getElementById(

            "keyboard-help-close"

        )?.focus();

    }


    /* 22. CLOSE KEYBOARD HELP */

    static closeHelp() {

        if (this.helpModal?.open) {

            this.helpModal.close();

        }

    }


    /* 23. ENABLE OR DISABLE SHORTCUTS */

    static setEnabled(enabled) {

        this.enabled = Boolean(enabled);

        const saved = SettingsStorage.updateSetting(

            "keyboardEnabled",

            this.enabled

        );

        const checkbox = document.getElementById(

            "keyboard-enabled"

        );

        if (checkbox) {

            checkbox.checked = this.enabled;

        }

        if (!saved) {

            this.notify(

                "Preference changed but could not be saved.",

                "error"

            );

            return;

        }

        this.notify(

            this.enabled

                ? "Keyboard shortcuts enabled."

                : "Keyboard shortcuts disabled."

        );

    }


    /* 24. GET KEYBOARD STATUS */

    static isEnabled() {

        return this.enabled;

    }


    /* 25. NOTIFICATION SYSTEM */

    static notify(message, type = "success") {

        HistoryManager.showNotification(

            message,

            type

        );

    }

}


/* 26. INITIALIZE KEYBOARD MANAGER */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => KeyboardManager.init()

    );

} else {

    KeyboardManager.init();

}


/* END OF KEYBOARD.JS */
