
/* =========================================
   SMARTCALC PRO - THEME MANAGEMENT SYSTEM
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";

/* 01. THEME CONFIGURATION */

const THEME_CONFIG = Object.freeze({

    dark: {
        name: "Dark Mode",
        icon: "fa-moon",
        color: "#0b1120"
    },

    light: {
        name: "Light Mode",
        icon: "fa-sun",
        color: "#f1f5f9"
    },

    amoled: {
        name: "AMOLED Black",
        icon: "fa-circle",
        color: "#000000"
    },

    purple: {
        name: "Neon Purple",
        icon: "fa-wand-magic-sparkles",
        color: "#180b2e"
    },

    ocean: {
        name: "Ocean Blue",
        icon: "fa-water",
        color: "#082032"
    }

});

/* 02. THEME MANAGER CLASS */

class ThemeManager {

    static currentTheme = "dark";

    static initialized = false;

    static menu = null;

    static toggleButton = null;

    static options = [];

    static systemPreference = null;

    static followSystem = false;

    /* 03. INITIALIZATION */

    static init() {

        if (this.initialized) {

            return;

        }

        this.toggleButton = document.getElementById(
            "theme-toggle"
        );

        this.menu = document.getElementById(
            "theme-menu"
        );

        if (!this.toggleButton || !this.menu) {

            console.warn("Theme controls not found.");

            return;

        }

        this.initialized = true;

        this.options = Array.from(

            this.menu.querySelectorAll(
                ".theme-option"
            )

        );

        this.systemPreference = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        this.followSystem = StorageManager.get(

            "smartcalc_follow_system",

            false

        ) === true;

        this.createSystemButton();

        this.bindEvents();

        const savedTheme = this.followSystem

            ? this.getSystemTheme()

            : ThemeStorage.getTheme();

        this.applyTheme(savedTheme, false, false);

        console.log(
            "SmartCalc Pro Theme Manager Initialized"
        );

    }

    /* 04. VALIDATE THEME */

    static isValidTheme(theme) {

        return Object.hasOwn(
            THEME_CONFIG,
            theme
        );

    }

    /* 05. DETECT SYSTEM THEME */

    static getSystemTheme() {

        return window.matchMedia(

            "(prefers-color-scheme: dark)"

        ).matches

            ? "dark"

            : "light";

    }

    /* 06. CREATE SYSTEM THEME BUTTON */

    static createSystemButton() {

        if (document.getElementById("system-theme")) {

            return;

        }

        const button = document.createElement("button");

        button.type = "button";

        button.id = "system-theme";

        button.className = "theme-option system-theme-option";

        button.innerHTML = `

            <i class="fa-solid fa-desktop"></i>

            <span>System Theme</span>

            <i class="fa-solid fa-check theme-check"></i>

        `;

        this.menu.appendChild(button);

    }

    /* 07. BIND EVENT LISTENERS */

    static bindEvents() {

        this.toggleButton.addEventListener(

            "click",

            () => this.toggleMenu()

        );

        /* Theme Selection */

        this.options.forEach(option => {

            option.addEventListener("click", () => {

                const theme = option.dataset.theme;

                this.setTheme(theme);

                this.closeMenu(true);

            });

        });

        /* System Theme Selection */

        document.getElementById("system-theme")

            .addEventListener("click", () => {

                this.enableSystemTheme();

                this.closeMenu(true);

            });

        /* Close Menu When Clicking Outside */

        document.addEventListener("click", event => {

            if (

                !this.menu.contains(event.target) &&

                !this.toggleButton.contains(event.target)

            ) {

                this.closeMenu();

            }

        });

        /* Keyboard Navigation */

        document.addEventListener("keydown", event => {

            if (!this.menu.classList.contains("active")) {

                return;

            }

            if (event.key === "Escape") {

                event.preventDefault();

                this.closeMenu(true);

            }

        });

        this.menu.addEventListener(

            "keydown",

            event => this.handleKeyboard(event)

        );

        /* Detect Operating System Theme Changes */

        const handleSystemChange = () => {

            if (this.followSystem) {

                this.applyTheme(

                    this.getSystemTheme(),

                    false,

                    false

                );

            }

        };

        if (this.systemPreference.addEventListener) {

            this.systemPreference.addEventListener(

                "change",

                handleSystemChange

            );

        } else {

            this.systemPreference.addListener(
                handleSystemChange
            );

        }

    }

    /* 08. OPEN THEME MENU */

    static openMenu() {

        this.menu.classList.add("active");

        this.toggleButton.setAttribute(

            "aria-expanded",

            "true"

        );

        const activeButton = this.menu.querySelector(

            ".theme-option.active"

        );

        if (activeButton) {

            activeButton.focus();

        }

    }

    /* 09. CLOSE THEME MENU */

    static closeMenu(restoreFocus = false) {

        this.menu.classList.remove("active");

        this.toggleButton.setAttribute(

            "aria-expanded",

            "false"

        );

        if (restoreFocus) {

            this.toggleButton.focus();

        }

    }

    /* 10. TOGGLE THEME MENU */

    static toggleMenu() {

        if (this.menu.classList.contains("active")) {

            this.closeMenu(true);

        } else {

            this.openMenu();

        }

    }

    /* 11. APPLY THEME */

    static applyTheme(

        theme,

        save = true,

        notify = true

    ) {

        if (!this.isValidTheme(theme)) {

            theme = "dark";

        }

        const previousTheme = this.currentTheme;

        this.currentTheme = theme;

        document.body.setAttribute(

            "data-theme",

            theme

        );

        document.documentElement.style.colorScheme =

            theme === "light" ? "light" : "dark";

        if (save) {

            ThemeStorage.saveTheme(theme);

        }

        this.updateThemeOptions();

        this.updateBrowserThemeColor();

        this.updateThemeButton();

        this.dispatchThemeEvent(previousTheme);

        if (notify) {

            this.notify(

                THEME_CONFIG[theme].name +

                " activated."

            );

        }

        return theme;

    }

    /* 12. SET MANUAL THEME */

    static setTheme(theme) {

        if (!this.isValidTheme(theme)) {

            return false;

        }

        this.followSystem = false;

        StorageManager.set(

            "smartcalc_follow_system",

            false

        );

        this.applyTheme(theme);

        return true;

    }

    /* 13. ENABLE SYSTEM THEME */

    static enableSystemTheme() {

        this.followSystem = true;

        StorageManager.set(

            "smartcalc_follow_system",

            true

        );

        this.applyTheme(

            this.getSystemTheme(),

            false,

            false

        );

        this.notify("System Theme activated.");

    }

    /* 14. UPDATE ACTIVE THEME OPTION */

    static updateThemeOptions() {

        this.options.forEach(option => {

            const active =

                !this.followSystem &&

                option.dataset.theme === this.currentTheme;

            option.classList.toggle(

                "active",

                active

            );

            option.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

        const systemButton = document.getElementById(
            "system-theme"
        );

        if (systemButton) {

            systemButton.classList.toggle(

                "active",

                this.followSystem

            );

            systemButton.setAttribute(

                "aria-pressed",

                String(this.followSystem)

            );

        }

    }

    /* 15. UPDATE THEME BUTTON */

    static updateThemeButton() {

        const icon = this.toggleButton.querySelector("i");

        if (icon) {

            icon.className = this.followSystem

                ? "fa-solid fa-desktop"

                : "fa-solid " +

                    THEME_CONFIG[this.currentTheme].icon;

        }

        const name = this.followSystem

            ? "System Theme"

            : THEME_CONFIG[this.currentTheme].name;

        this.toggleButton.title = name;

        this.toggleButton.setAttribute(

            "aria-label",

            "Choose theme. Current: " + name

        );

    }

    /* 16. UPDATE MOBILE BROWSER THEME COLOR */

    static updateBrowserThemeColor() {

        let meta = document.querySelector(

            'meta[name="theme-color"]'

        );

        if (!meta) {

            meta = document.createElement("meta");

            meta.name = "theme-color";

            document.head.appendChild(meta);

        }

        const background = getComputedStyle(

            document.body

        ).getPropertyValue(

            "--bg-primary"

        ).trim();

        meta.content = background ||

            THEME_CONFIG[this.currentTheme].color;

    }

    /* 17. CUSTOM THEME CHANGE EVENT */

    static dispatchThemeEvent(previousTheme) {

        document.dispatchEvent(

            new CustomEvent(

                "smartcalc:theme-changed",

                {

                    detail: {

                        theme: this.currentTheme,

                        previousTheme,

                        followSystem: this.followSystem

                    }

                }

            )

        );

    }

    /* 18. KEYBOARD NAVIGATION */

    static handleKeyboard(event) {

        const buttons = Array.from(

            this.menu.querySelectorAll(
                ".theme-option"
            )

        );

        const index = buttons.indexOf(

            document.activeElement

        );

        let nextIndex;

        switch (event.key) {

            case "ArrowDown":

                nextIndex = (index + 1) % buttons.length;

                break;

            case "ArrowUp":

                nextIndex = index <= 0

                    ? buttons.length - 1

                    : index - 1;

                break;

            case "Home":

                nextIndex = 0;

                break;

            case "End":

                nextIndex = buttons.length - 1;

                break;

            default:

                return;

        }

        event.preventDefault();

        buttons[nextIndex]?.focus();

    }

    /* 19. GET CURRENT THEME */

    static getTheme() {

        return this.currentTheme;

    }

    /* 20. GET AVAILABLE THEMES */

    static getAvailableThemes() {

        return Object.keys(THEME_CONFIG);

    }

    /* 21. CYCLE THROUGH THEMES */

    static cycleTheme() {

        const themes = this.getAvailableThemes();

        const index = themes.indexOf(

            this.currentTheme

        );

        const nextTheme = themes[

            (index + 1) % themes.length

        ];

        this.setTheme(nextTheme);

        return nextTheme;

    }

    /* 22. TOGGLE DARK AND LIGHT MODE */

    static toggleDarkLight() {

        const nextTheme =

            this.currentTheme === "light"

                ? "dark"

                : "light";

        this.setTheme(nextTheme);

        return nextTheme;

    }

    /* 23. RESET DEFAULT THEME */

    static resetTheme() {

        this.setTheme("dark");

    }

    /* 24. NOTIFICATION SYSTEM */

    static notify(message) {

        if (typeof HistoryManager !== "undefined") {

            HistoryManager.showNotification(

                message,

                "success"

            );

        }

    }

}

/* 25. INITIALIZE THEME MANAGER */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => ThemeManager.init()

    );

} else {

    ThemeManager.init();

}

/* END OF THEME.JS */