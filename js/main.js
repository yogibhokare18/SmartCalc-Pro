
/* =========================================
   SMARTCALC PRO - MAIN APPLICATION CONTROLLER
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. APPLICATION CONFIGURATION */

const APP_CONFIG = Object.freeze({

    name: "SmartCalc Pro",

    version: "1.0.0",

    developer: "Yoginand Bhokare",

    brand: "CODEWITHYOGI_2005",

    defaultMode: "standard",

    mobileBreakpoint: 768,

    modes: {

        standard: {
            title: "Standard Calculator",
            description: "Perform everyday calculations.",
            icon: "fa-calculator"
        },

        scientific: {
            title: "Scientific Calculator",
            description: "Solve advanced mathematical problems.",
            icon: "fa-flask"
        },

        programmer: {
            title: "Programmer Calculator",
            description: "Work with number systems and bitwise operations.",
            icon: "fa-code"
        },

        unit: {
            title: "Unit Converter",
            description: "Convert measurements quickly and accurately.",
            icon: "fa-ruler-combined"
        },

        currency: {
            title: "Currency Converter",
            description: "Convert currencies using available exchange rates.",
            icon: "fa-money-bill-transfer"
        },

        graph: {
            title: "Graph Calculator",
            description: "Visualize mathematical functions.",
            icon: "fa-chart-line"
        }

    }

});


/* 02. MAIN APPLICATION CLASS */

class SmartCalcApp {

    static initialized = false;

    static currentMode = "standard";

    static sidebar = null;

    static overlay = null;

    static menuToggle = null;

    static modeTitle = null;

    static modeDescription = null;

    static fullscreenButton = null;

    static navigationButtons = [];

    static modePanels = [];

    static installPrompt = null;

    static resizeTimer = null;

    static networkStatus = null;


    /* 03. APPLICATION INITIALIZATION */

    static init() {

        if (this.initialized) {
            return;
        }

        this.cacheElements();

        this.initialized = true;

        this.createNetworkIndicator();

        this.createInstallButton();

        this.bindEvents();

        this.initializeModules();

        this.restoreMode();

        this.updateNetworkStatus(false);

        this.updateFullscreenButton();

        this.registerServiceWorker();

        this.printWelcomeMessage();

        document.dispatchEvent(

            new CustomEvent("smartcalc:app-ready", {

                detail: {

                    version: APP_CONFIG.version,

                    mode: this.currentMode

                }

            })

        );

    }


    /* 04. CACHE DOM ELEMENTS */

    static cacheElements() {

        this.sidebar = document.getElementById(
            "sidebar"
        );

        this.overlay = document.getElementById(
            "sidebar-overlay"
        );

        this.menuToggle = document.getElementById(
            "menu-toggle"
        );

        this.modeTitle = document.getElementById(
            "mode-title"
        );

        this.modeDescription = document.querySelector(
            ".header-title p"
        );

        this.fullscreenButton = document.getElementById(
            "fullscreen-btn"
        );

        this.navigationButtons = Array.from(

            document.querySelectorAll(".nav-btn[data-mode]")

        );

        this.modePanels = Array.from(

            document.querySelectorAll(".mode-panel")

        );

    }


    /* 05. INITIALIZE APPLICATION MODULES */

    static initializeModules() {

        // Existing modules initialize themselves.
        // Do not initialize them twice.

        const modules = {

            Storage:
                typeof StorageManager !== "undefined",

            History:
                typeof HistoryManager !== "undefined",

            Standard:
                typeof Calculator !== "undefined",

            Scientific:
                typeof ScientificCalculator !== "undefined",

            Programmer:
                typeof ProgrammerCalculator !== "undefined",

            Unit:
                typeof UnitConverter !== "undefined",

            Currency:
                typeof CurrencyConverter !== "undefined",

            Graph:
                typeof GraphCalculator !== "undefined",

            Theme:
                typeof ThemeManager !== "undefined",

            Keyboard:
                typeof KeyboardManager !== "undefined",

            Voice:
                typeof VoiceManager !== "undefined"

        };

        console.table(modules);

        for (const [name, available] of Object.entries(modules)) {

            if (!available) {

                console.warn(
                    name + " module was not detected."
                );

            }

        }

    }


    /* 06. BIND APPLICATION EVENTS */

    static bindEvents() {

        this.navigationButtons.forEach(button => {

            button.addEventListener("click", () => {

                this.switchMode(button.dataset.mode);

            });

        });

        this.menuToggle?.addEventListener("click", () => {

            this.toggleSidebar();

        });

        this.overlay?.addEventListener("click", () => {

            this.closeSidebar(true);

        });

        this.fullscreenButton?.addEventListener("click", () => {

            this.toggleFullscreen();

        });

        document.addEventListener("fullscreenchange", () => {

            this.updateFullscreenButton();

        });

        document.addEventListener("keydown", event => {

            if (

                event.key === "Escape" &&

                document.body.classList.contains("sidebar-open")

            ) {

                this.closeSidebar(true);

            }

        });

        document.addEventListener(

            "smartcalc:reuse-result",

            () => this.switchMode("standard")

        );

        document.addEventListener(

            "smartcalc:theme-changed",

            () => this.refreshActiveMode()

        );

        window.addEventListener("resize", () => {

            clearTimeout(this.resizeTimer);

            this.resizeTimer = setTimeout(() => {

                this.handleResize();

            }, 150);

        });

        window.addEventListener("online", () => {

            this.updateNetworkStatus();

        });

        window.addEventListener("offline", () => {

            this.updateNetworkStatus();

        });

        window.addEventListener(

            "beforeinstallprompt",

            event => {

                event.preventDefault();

                this.installPrompt = event;

                this.showInstallButton();

            }

        );

        window.addEventListener("appinstalled", () => {

            this.installPrompt = null;

            this.hideInstallButton();

            this.notify(
                "SmartCalc Pro installed successfully."
            );

        });

        window.addEventListener("error", event => {

            console.error(
                "SmartCalc Pro Error:",
                event.message
            );

        });

        window.addEventListener(

            "unhandledrejection",

            event => {

                console.error(
                    "Unhandled Promise Error:",
                    event.reason
                );

            }

        );

    }


    /* 07. VALIDATE CALCULATOR MODE */

    static isValidMode(mode) {

        return Object.hasOwn(

            APP_CONFIG.modes,

            mode

        );

    }


    /* 08. SWITCH CALCULATOR MODE */

    static switchMode(mode, save = true) {

        if (!this.isValidMode(mode)) {

            return false;

        }

        const targetPanel = document.getElementById(mode);

        if (!targetPanel) {

            this.notify(
                "Calculator mode unavailable.",
                "error"
            );

            return false;

        }

        const previousMode = this.currentMode;

        this.currentMode = mode;

        this.modePanels.forEach(panel => {

            const active = panel.id === mode;

            panel.classList.toggle("active", active);

            panel.setAttribute(
                "aria-hidden",
                String(!active)
            );

        });

        this.updateNavigation();

        this.updateHeader();

        if (save) {

            ModeStorage.saveMode(mode);

        }

        this.closeSidebar();

        this.refreshActiveMode();

        document.dispatchEvent(

            new CustomEvent("smartcalc:mode-changed", {

                detail: {

                    mode,

                    previousMode

                }

            })

        );

        return true;

    }


    /* 09. UPDATE NAVIGATION BUTTONS */

    static updateNavigation() {

        this.navigationButtons.forEach(button => {

            const active =

                button.dataset.mode === this.currentMode;

            button.classList.toggle("active", active);

            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

    }


    /* 10. UPDATE APPLICATION HEADER */

    static updateHeader() {

        const config = APP_CONFIG.modes[this.currentMode];

        if (this.modeTitle) {

            this.modeTitle.textContent = config.title;

        }

        if (this.modeDescription) {

            this.modeDescription.textContent =
                config.description;

        }

        document.title =

            config.title + " | " + APP_CONFIG.name;

    }


    /* 11. RESTORE LAST SELECTED MODE */

    
static restoreMode() {

    const params = new URLSearchParams(
        window.location.search
    );

    const requestedMode = params.get("mode");

    if (this.isValidMode(requestedMode)) {

        if (this.switchMode(requestedMode)) {
            return;
        }

    }

    const savedMode = ModeStorage.getMode();

    const restored = this.switchMode(
        savedMode,
        false
    );

    if (!restored) {

        this.switchMode(
            APP_CONFIG.defaultMode
        );

    }

}


    /* 12. GET CURRENT MODE */

    static getCurrentMode() {

        return this.currentMode;

    }


    /* 13. OPEN MOBILE SIDEBAR */

    static openSidebar() {

        if (window.innerWidth > APP_CONFIG.mobileBreakpoint) {

            return;

        }

        this.sidebar?.classList.add("active");

        this.overlay?.classList.add("active");

        document.body.classList.add("sidebar-open");

        this.menuToggle?.setAttribute(

            "aria-expanded",

            "true"

        );

        this.menuToggle?.setAttribute(

            "aria-label",

            "Close navigation menu"

        );

        this.sidebar?.querySelector(".nav-btn.active")?.focus();

    }


    /* 14. CLOSE MOBILE SIDEBAR */

    static closeSidebar(restoreFocus = false) {

        const wasOpen = document.body.classList.contains(

            "sidebar-open"

        );

        this.sidebar?.classList.remove("active");

        this.overlay?.classList.remove("active");

        document.body.classList.remove("sidebar-open");

        this.menuToggle?.setAttribute(

            "aria-expanded",

            "false"

        );

        this.menuToggle?.setAttribute(

            "aria-label",

            "Open navigation menu"

        );

        if (

            wasOpen &&

            (restoreFocus ||

                this.sidebar?.contains(document.activeElement))

        ) {

            this.menuToggle?.focus();

        }

    }


    /* 15. TOGGLE MOBILE SIDEBAR */

    static toggleSidebar() {

        if (

            document.body.classList.contains("sidebar-open")

        ) {

            this.closeSidebar(true);

        } else {

            this.openSidebar();

        }

    }


    /* 16. HANDLE WINDOW RESIZE */

    static handleResize() {

        if (window.innerWidth > APP_CONFIG.mobileBreakpoint) {

            this.closeSidebar();

        }

        /* Activate Currency Converter */

if (
    mode === "currency" &&
    typeof CurrencyConverter !== "undefined" &&
    typeof CurrencyConverter.activate === "function"
) {

    CurrencyConverter.activate();

}


/* Activate Graph Calculator */

if (
    mode === "graph" &&
    typeof GraphCalculator !== "undefined" &&
    typeof GraphCalculator.activate === "function"
) {

    requestAnimationFrame(() => {

        GraphCalculator.activate();

    });

}

this.refreshActiveMode();

    }


    /* 17. REFRESH ACTIVE CALCULATOR MODE */

    static refreshActiveMode() {

        if (this.currentMode !== "graph") {
            return;
        }

        requestAnimationFrame(() => {

            document.dispatchEvent(

                new CustomEvent("smartcalc:graph-refresh")

            );

            // Support graph modules exposing a redraw method.

            if (

                typeof GraphCalculator !== "undefined" &&

                typeof GraphCalculator.redraw === "function"

            ) {

                GraphCalculator.redraw();

            }

        });

    }


    /* 18. TOGGLE FULLSCREEN */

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

                    "Fullscreen is unavailable in this browser."

                );

            }

        } catch (error) {

            this.notify(

                error.message || "Fullscreen failed.",

                "error"

            );

        }

    }


    /* 19. UPDATE FULLSCREEN BUTTON */

    static updateFullscreenButton() {

        if (!this.fullscreenButton) {
            return;
        }

        const active = Boolean(document.fullscreenElement);

        const icon = this.fullscreenButton.querySelector("i");

        if (icon) {

            icon.className = active

                ? "fa-solid fa-compress"

                : "fa-solid fa-expand";

        }

        const label = active

            ? "Exit Fullscreen"

            : "Enter Fullscreen";

        this.fullscreenButton.title = label;

        this.fullscreenButton.setAttribute(

            "aria-label",

            label

        );

        this.fullscreenButton.setAttribute(

            "aria-pressed",

            String(active)

        );

    }


    /* 20. CREATE NETWORK STATUS INDICATOR */

    static createNetworkIndicator() {

        if (document.getElementById("network-status")) {

            this.networkStatus = document.getElementById(

                "network-status"

            );

            return;

        }

        const status = document.createElement("div");

        status.id = "network-status";

        status.className = "network-status";

        status.setAttribute("role", "status");

        status.setAttribute("aria-live", "polite");

        status.innerHTML = `

            <span class="network-dot"></span>

            <span class="network-label">Online</span>

        `;

        const footer = document.querySelector(".sidebar-footer");

        if (footer) {

            footer.prepend(status);

        } else {

            document.querySelector(".footer")?.append(status);

        }

        this.networkStatus = status;

    }


    /* 21. UPDATE NETWORK STATUS */

    static updateNetworkStatus(showNotification = true) {

        const online = navigator.onLine;

        if (this.networkStatus) {

            this.networkStatus.classList.toggle(

                "offline",

                !online

            );

            const label = this.networkStatus.querySelector(

                ".network-label"

            );

            if (label) {

                label.textContent = online

                    ? "Online"

                    : "Offline";

            }

        }

        if (showNotification) {

            this.notify(

                online

                    ? "Network connection restored."

                    : "Offline. Live exchange rates may be unavailable.",

                online ? "success" : "error"

            );

        }

        document.dispatchEvent(

            new CustomEvent("smartcalc:network-changed", {

                detail: { online }

            })

        );

    }


    /* 22. REGISTER SERVICE WORKER */


/* SERVICE WORKER REGISTRATION & UPDATES */

static async registerServiceWorker() {

    if (!("serviceWorker" in navigator)) {

        console.warn(
            "Service Worker is not supported."
        );

        return;

    }

    if (!window.isSecureContext) {

        console.warn(
            "PWA requires HTTPS or localhost."
        );

        return;

    }

    try {

        const registration =
            await navigator.serviceWorker.register(

                "./service-worker.js",

                {
                    scope: "./",
                    updateViaCache: "none"
                }

            );

        console.log(

            "Service Worker Registered:",

            registration.scope

        );

        let refreshing = false;

        const hadController = Boolean(
            navigator.serviceWorker.controller
        );

        navigator.serviceWorker.addEventListener(

            "controllerchange",

            () => {

                if (refreshing || !hadController) {
                    return;
                }

                refreshing = true;

                window.location.reload();

            }

        );

        const notifyUpdate = () => {

            if (!registration.waiting) {
                return;
            }

            this.notify(

                "A new SmartCalc Pro update is available."

            );

            const update = window.confirm(

                "A new version of SmartCalc Pro is available. Update now?"

            );

            if (update) {

                registration.waiting?.postMessage({

                    type: "SKIP_WAITING"

                });

            }

        };

        if (registration.waiting) {

            notifyUpdate();

        }

        registration.addEventListener(

            "updatefound",

            () => {

                const worker = registration.installing;

                if (!worker) {
                    return;
                }

                worker.addEventListener(

                    "statechange",

                    () => {

                        if (

                            worker.state === "installed" &&

                            navigator.serviceWorker.controller

                        ) {

                            notifyUpdate();

                        }

                    }

                );

            }

        );

        window.addEventListener("online", () => {

            registration.update().catch(error => {

                console.warn(
                    "Update check failed:",
                    error
                );

            });

        });

    } catch (error) {

        console.error(

            "Service Worker Registration Failed:",

            error

        );

    }

}



    /* 23. CREATE INSTALL APPLICATION BUTTON */

    static createInstallButton() {

        if (document.getElementById("install-app-btn")) {

            return;

        }

        const button = document.createElement("button");

        button.id = "install-app-btn";

        button.type = "button";

        button.className = "install-app-btn";

        button.hidden = true;

        button.innerHTML = `

            <i class="fa-solid fa-download"></i>

            <span>Install SmartCalc Pro</span>

        `;

        button.addEventListener("click", () => {

            this.installApp();

        });

        document.querySelector(".sidebar-footer")?.prepend(

            button

        );

    }


    /* 24. SHOW INSTALL BUTTON */

    static showInstallButton() {

        const button = document.getElementById(

            "install-app-btn"

        );

        if (button) {

            button.hidden = false;

        }

    }


    /* 25. HIDE INSTALL BUTTON */

    static hideInstallButton() {

        const button = document.getElementById(

            "install-app-btn"

        );

        if (button) {

            button.hidden = true;

        }

    }


    /* 26. INSTALL PWA APPLICATION */

    static async installApp() {

        if (!this.installPrompt) {

            this.notify(

                "Use your browser menu to check installation options.",

                "error"

            );

            return;

        }

        const prompt = this.installPrompt;

        this.installPrompt = null;

        this.hideInstallButton();

        try {

            await prompt.prompt();

            const choice = await prompt.userChoice;

            if (choice.outcome === "accepted") {

                this.notify("Installation accepted.");

            } else {

                this.notify("Installation cancelled.");

            }

        } catch (error) {

            this.notify(

                "Unable to open installation prompt.",

                "error"

            );

        }

    }


    /* 27. CHECK APPLICATION DISPLAY MODE */

    static isInstalled() {

        return window.matchMedia(

            "(display-mode: standalone)"

        ).matches ||

        navigator.standalone === true;

    }


    /* 28. GET APPLICATION INFORMATION */

    static getAppInfo() {

        return {

            name: APP_CONFIG.name,

            version: APP_CONFIG.version,

            developer: APP_CONFIG.developer,

            brand: APP_CONFIG.brand,

            mode: this.currentMode,

            online: navigator.onLine,

            installed: this.isInstalled(),

            theme: ThemeStorage.getTheme()

        };

    }


    /* 29. NOTIFICATION SYSTEM */

    static notify(message, type = "success") {

        if (typeof HistoryManager !== "undefined") {

            HistoryManager.showNotification(

                message,

                type

            );

        } else {

            console.log(message);

        }

    }


    /* 30. PRINT WELCOME MESSAGE */

    static printWelcomeMessage() {

        console.log(

            "%c SmartCalc Pro v" + APP_CONFIG.version,

            "color: #a78bfa; font-size: 24px; font-weight: bold;"

        );

        console.log(

            "%c Calculate Smarter. Work Faster.",

            "color: #2563eb; font-size: 14px;"

        );

        console.log(

            "Developed by " + APP_CONFIG.developer

        );

        console.log(APP_CONFIG.brand);

        console.log(

            "SmartCalc Pro Application Initialized Successfully."

        );

    }

}


/* 31. INITIALIZE SMARTCALC PRO */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => SmartCalcApp.init()

    );

} else {

    SmartCalcApp.init();

}


/* END OF MAIN.JS */
