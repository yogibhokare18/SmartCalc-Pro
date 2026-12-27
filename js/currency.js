
/* =========================================
   SMARTCALC PRO - CURRENCY CONVERTER
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. CURRENCY CONFIGURATION */

const CURRENCY_CONFIG = Object.freeze({

    API_URL: "https://open.er-api.com/v6/latest/USD",

    CACHE_KEY: "smartcalc_exchange_rates",

    CACHE_DURATION: 24 * 60 * 60 * 1000,

    REQUEST_TIMEOUT: 12000,

    DEFAULT_FROM: "USD",

    DEFAULT_TO: "INR"

});


/* 02. POPULAR CURRENCIES */

const POPULAR_CURRENCIES = {

    USD: "🇺🇸 US Dollar",
    INR: "🇮🇳 Indian Rupee",
    EUR: "🇪🇺 Euro",
    GBP: "🇬🇧 British Pound",
    JPY: "🇯🇵 Japanese Yen",
    AED: "🇦🇪 UAE Dirham",
    AUD: "🇦🇺 Australian Dollar",
    CAD: "🇨🇦 Canadian Dollar",
    CHF: "🇨🇭 Swiss Franc",
    CNY: "🇨🇳 Chinese Yuan",
    SGD: "🇸🇬 Singapore Dollar",
    SAR: "🇸🇦 Saudi Riyal",
    KRW: "🇰🇷 South Korean Won",
    RUB: "🇷🇺 Russian Ruble",
    NZD: "🇳🇿 New Zealand Dollar",
    THB: "🇹🇭 Thai Baht",
    MYR: "🇲🇾 Malaysian Ringgit",
    HKD: "🇭🇰 Hong Kong Dollar",
    IDR: "🇮🇩 Indonesian Rupiah",
    PHP: "🇵🇭 Philippine Peso",
    BDT: "🇧🇩 Bangladeshi Taka",
    NPR: "🇳🇵 Nepalese Rupee",
    LKR: "🇱🇰 Sri Lankan Rupee",
    PKR: "🇵🇰 Pakistani Rupee",
    ZAR: "🇿🇦 South African Rand",
    BRL: "🇧🇷 Brazilian Real",
    MXN: "🇲🇽 Mexican Peso",
    KWD: "🇰🇼 Kuwaiti Dinar",
    QAR: "🇶🇦 Qatari Riyal",
    OMR: "🇴🇲 Omani Rial",
    BHD: "🇧🇭 Bahraini Dinar",
    TRY: "🇹🇷 Turkish Lira"

};


/* 03. CURRENCY MATHEMATICS ENGINE */

class CurrencyMath {

    static convert(amount, from, to, rates) {

        if (String(amount).trim() === "") {

            throw new Error("Enter an amount.");

        }

        amount = Number(amount);

        if (!Number.isFinite(amount) || amount < 0) {

            throw new Error(
                "Enter a valid non-negative amount."
            );

        }

        if (
            !rates ||
            !Object.hasOwn(rates, from) ||
            !Object.hasOwn(rates, to)
        ) {

            throw new Error(
                "Exchange rate unavailable."
            );

        }

        const rate = this.getRate(from, to, rates);

        const result = amount * rate;

        if (!Number.isFinite(result)) {

            throw new Error("Amount is too large.");

        }

        return result;

    }


    /* 04. GET CROSS EXCHANGE RATE */

    static getRate(from, to, rates) {

        const fromRate = rates[from];

        const toRate = rates[to];

        if (
            !Number.isFinite(fromRate) ||
            !Number.isFinite(toRate) ||
            fromRate <= 0 ||
            toRate <= 0
        ) {

            throw new Error("Invalid exchange rate.");

        }

        return toRate / fromRate;

    }


    /* 05. FORMAT CURRENCY */

    static formatCurrency(amount, currency) {

        return new Intl.NumberFormat("en-IN", {

            style: "currency",

            currency: currency,

            maximumFractionDigits: 6

        }).format(amount);

    }


    /* 06. FORMAT EXCHANGE RATE */

    static formatRate(rate) {

        return String(
            Number(rate.toPrecision(8))
        );

    }

}


/* 07. CURRENCY API SERVICE */

class CurrencyAPI {

    static validateRates(rates) {

        if (
            !rates ||
            typeof rates !== "object" ||
            rates.USD !== 1
        ) {

            return false;

        }

        return Object.entries(rates).every(
            ([code, rate]) => {

                return /^[A-Z]{3}$/.test(code) &&
                    Number.isFinite(rate) &&
                    rate > 0;

            }
        );

    }


    /* 08. FETCH EXCHANGE RATES */

    static async fetchRates() {

        const controller = new AbortController();

        const timeout = setTimeout(

            () => controller.abort(),

            CURRENCY_CONFIG.REQUEST_TIMEOUT

        );

        try {

            const response = await fetch(

                CURRENCY_CONFIG.API_URL,

                {
                    signal: controller.signal,
                    cache: "no-cache"
                }

            );

            if (!response.ok) {

                throw new Error(
                    "Unable to download exchange rates."
                );

            }

            const data = await response.json();

            if (
                data.result !== "success" ||
                data.base_code !== "USD" ||
                !this.validateRates(data.rates) ||
                !Number.isFinite(data.time_last_update_unix)
            ) {

                throw new Error(
                    "Invalid currency API response."
                );

            }

            const cache = {

                base: data.base_code,

                rates: data.rates,

                lastUpdated:
                    data.time_last_update_unix * 1000,

                nextUpdate:
                    data.time_next_update_unix * 1000,

                fetchedAt: Date.now()

            };

            StorageManager.set(

                CURRENCY_CONFIG.CACHE_KEY,

                cache

            );

            return cache;

        } finally {

            clearTimeout(timeout);

        }

    }


    /* 09. GET CACHED EXCHANGE RATES */

    static getCachedRates() {

        const cache = StorageManager.get(

            CURRENCY_CONFIG.CACHE_KEY,

            null

        );

        if (
            !cache ||
            !this.validateRates(cache.rates) ||
            !Number.isFinite(cache.lastUpdated) ||
            !Number.isFinite(cache.fetchedAt)
        ) {

            return null;

        }

        return cache;

    }


    /* 10. CHECK CACHE EXPIRATION */

    static isCacheValid(cache) {

        if (!cache) {

            return false;

        }

        const age = Date.now() - cache.fetchedAt;

        const nextUpdate = cache.nextUpdate;

        return age >= 0 &&
            age < CURRENCY_CONFIG.CACHE_DURATION &&
            (
                !Number.isFinite(nextUpdate) ||
                Date.now() < nextUpdate
            );

    }


    /* 11. LOAD EXCHANGE RATES */

    static async getRates(forceRefresh = false) {

        const cached = this.getCachedRates();

        if (
            !forceRefresh &&
            this.isCacheValid(cached)
        ) {

            return {

                ...cached,

                source: "cache"

            };

        }

        try {

            const fresh = await this.fetchRates();

            return {

                ...fresh,

                source: "api"

            };

        } catch (error) {

            if (cached) {

                return {

                    ...cached,

                    source: "fallback"

                };

            }

            throw new Error(
                "Exchange rates unavailable. Check your internet connection."
            );

        }

    }

}


/* 12. CURRENCY CONVERTER INTERFACE */

class CurrencyConverter {

    static container = null;

    static rates = {};

    static rateData = null;

    static fromCurrency = "USD";

    static toCurrency = "INR";

    static result = null;

    static loading = false;

    static initialized = false;


    /* 13. INITIALIZATION */

    static init() {

        if (this.initialized) {

            return;

        }

        this.container = document.getElementById(
            "currency-container"
        );

        if (!this.container) {

            return;

        }

        this.initialized = true;

        this.loadPreferences();

        this.render();

        this.bindEvents();

        this.populateCurrencies();

        this.setStatus(
            "Select Currency mode to load exchange rates."
        );

        this.setLoading(false);

        console.log(
            "SmartCalc Pro Currency Converter Initialized"
        );

    }


    /* 14. LOAD USER PREFERENCES */

    static loadPreferences() {

        const preferences =
            CurrencyStorage.getPreferences() || {};

        this.fromCurrency =

            /^[A-Z]{3}$/.test(preferences.from || "")

                ? preferences.from

                : CURRENCY_CONFIG.DEFAULT_FROM;

        this.toCurrency =

            /^[A-Z]{3}$/.test(preferences.to || "")

                ? preferences.to

                : CURRENCY_CONFIG.DEFAULT_TO;

    }


    /* 15. SAVE USER PREFERENCES */

    static savePreferences() {

        CurrencyStorage.savePreferences(

            this.fromCurrency,

            this.toCurrency

        );

    }


    /* 16. GENERATE CURRENCY UI */

    static render() {

        this.container.innerHTML = `

            <div class="currency-intro">

                <p>
                    Convert international currencies
                    using the latest available exchange rates.
                </p>

            </div>


            <div class="currency-status-bar">

                <div class="currency-status"
                     id="currency-status"
                     role="status">

                    Exchange rates not loaded.

                </div>

                <button id="currency-refresh"
                        class="currency-refresh-btn"
                        title="Refresh exchange rates"
                        aria-label="Refresh exchange rates">

                    <i class="fa-solid fa-arrows-rotate"></i>

                </button>

            </div>


            <div class="currency-conversion-card">

                <div class="currency-field">

                    <label for="currency-amount">

                        Enter Amount

                    </label>

                    <input type="number"
                           id="currency-amount"
                           value="100"
                           min="0"
                           step="any"
                           placeholder="Enter amount">

                </div>


                <div class="currency-field">

                    <label for="currency-from">

                        From Currency

                    </label>

                    <select id="currency-from"></select>

                </div>


                <div class="currency-swap-wrapper">

                    <button id="currency-swap"
                            class="currency-swap-btn"
                            aria-label="Swap currencies">

                        <i class="fa-solid fa-arrow-right-arrow-left"></i>

                    </button>

                </div>


                <div class="currency-field">

                    <label for="currency-to">

                        To Currency

                    </label>

                    <select id="currency-to"></select>

                </div>


                <div class="currency-result-box"
                     aria-live="polite">

                    <span>CONVERTED AMOUNT</span>

                    <h2 id="currency-result">—</h2>

                    <p id="currency-result-label"></p>

                </div>


                <div class="exchange-rate-box">

                    <h4>

                        <i class="fa-solid fa-chart-line"></i>

                        Exchange Rate

                    </h4>

                    <p id="currency-rate">—</p>

                    <p id="currency-reverse-rate">—</p>

                </div>


                <div class="currency-update-info">

                    <i class="fa-regular fa-clock"></i>

                    <span id="currency-last-updated">

                        Last updated: Not available

                    </span>

                </div>


                <div id="currency-error"
                     class="currency-error"
                     role="status">
                </div>


                <div class="currency-actions">

                    <button id="currency-convert"
                            class="primary-btn"
                            disabled>

                        <i class="fa-solid fa-calculator"></i>

                        Convert & Save

                    </button>

                    <button id="currency-copy"
                            class="currency-secondary-btn"
                            disabled>

                        <i class="fa-solid fa-copy"></i>

                        Copy

                    </button>

                    <button id="currency-reset"
                            class="currency-secondary-btn">

                        <i class="fa-solid fa-rotate-left"></i>

                        Reset

                    </button>

                </div>

            </div>


            <div class="currency-popular">

                <h3>

                    <i class="fa-solid fa-globe"></i>

                    Popular Currency Rates

                </h3>

                <p id="currency-popular-label">

                    Rates for 1 USD

                </p>

                <div id="popular-currency-grid"
                     class="popular-currency-grid">
                </div>

            </div>


            <div class="currency-disclaimer">

                <p>

                    Exchange rates are indicative and may
                    differ from bank or payment provider rates.

                </p>

                <p>

                    Rates By

                    <a href="https://www.exchangerate-api.com"
                       target="_blank"
                       rel="noopener noreferrer">

                        Exchange Rate API

                    </a>

                </p>

            </div>

        `;

    }


    /* 17. GET CURRENCY NAME */

    static getCurrencyName(code) {

        if (Object.hasOwn(POPULAR_CURRENCIES, code)) {

            return POPULAR_CURRENCIES[code];

        }

        try {

            const names = new Intl.DisplayNames(

                ["en"],

                { type: "currency" }

            );

            return names.of(code) || code;

        } catch {

            return code;

        }

    }


    /* 18. POPULATE CURRENCY DROPDOWNS */

    static populateCurrencies() {

        const fromSelect =
            document.getElementById("currency-from");

        const toSelect =
            document.getElementById("currency-to");

        const available = Object.keys(this.rates);

        const codes = available.length

            ? available.sort()

            : Object.keys(POPULAR_CURRENCIES).sort();

        fromSelect.replaceChildren();

        toSelect.replaceChildren();

        codes.forEach(code => {

            const label =

                code + " — " +

                this.getCurrencyName(code);

            fromSelect.add(
                new Option(label, code)
            );

            toSelect.add(
                new Option(label, code)
            );

        });

        if (!codes.includes(this.fromCurrency)) {

            this.fromCurrency = codes.includes("USD")

                ? "USD"

                : codes[0];

        }

        if (!codes.includes(this.toCurrency)) {

            this.toCurrency = codes.includes("INR")

                ? "INR"

                : codes[0];

        }

        fromSelect.value = this.fromCurrency;

        toSelect.value = this.toCurrency;

    }


    /* 19. EVENT LISTENERS */

    static bindEvents() {

        document.getElementById("currency-amount")

            .addEventListener("input", () => {

                this.convert();

            });


        document.getElementById("currency-from")

            .addEventListener("change", event => {

                this.fromCurrency = event.target.value;

                this.savePreferences();

                this.convert();

                this.renderPopularRates();

            });


        document.getElementById("currency-to")

            .addEventListener("change", event => {

                this.toCurrency = event.target.value;

                this.savePreferences();

                this.convert();

            });


        document.getElementById("currency-swap")

            .addEventListener("click", () => {

                this.swapCurrencies();

            });


        document.getElementById("currency-refresh")

            .addEventListener("click", () => {

                this.loadRates(true);

            });


        document.getElementById("currency-convert")

            .addEventListener("click", () => {

                this.convert(true);

            });


        document.getElementById("currency-copy")

            .addEventListener("click", () => {

                this.copyResult();

            });


        document.getElementById("currency-reset")

            .addEventListener("click", () => {

                this.reset();

            });


        document.getElementById("currency-amount")

            .addEventListener("keydown", event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                    this.convert(true);

                }

            });


        document.getElementById("popular-currency-grid")

            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-currency]"
                );

                if (!button || this.loading) {

                    return;

                }

                const code = button.dataset.currency;

                if (!Object.hasOwn(this.rates, code)) {

                    return;

                }

                this.toCurrency = code;

                document.getElementById(
                    "currency-to"
                ).value = code;

                this.savePreferences();

                this.convert();

            });

    }


    /* 20. LOAD EXCHANGE RATES */

    static async loadRates(forceRefresh = false) {

        if (this.loading) {

            return;

        }

        this.setLoading(true);

        this.setStatus(
            "Loading exchange rates...",
            "loading"
        );

        try {

            const data = await CurrencyAPI.getRates(
                forceRefresh
            );

            this.rateData = data;

            this.rates = data.rates;

            this.populateCurrencies();

            this.updateLastUpdated();

            this.renderPopularRates();

            this.convert();

            if (data.source === "fallback") {

                this.setStatus(

                    "Refresh unavailable — using saved rates",

                    "warning"

                );

            } else if (data.source === "cache") {

                this.setStatus(

                    "Using recently cached rates",

                    "success"

                );

            } else {

                this.setStatus(

                    "Exchange rates updated",

                    "success"

                );

            }

        } catch (error) {

            this.setStatus(

                error.message,

                "error"

            );

            this.convert();

        } finally {

            this.setLoading(false);

        }

    }


    /* 21. PERFORM CURRENCY CONVERSION */

    static convert(saveHistory = false) {

        if (saveHistory && this.loading) {

            return null;

        }

        const amount = document.getElementById(
            "currency-amount"
        ).value;

        const resultElement = document.getElementById(
            "currency-result"
        );

        const labelElement = document.getElementById(
            "currency-result-label"
        );

        const errorElement = document.getElementById(
            "currency-error"
        );

        errorElement.textContent = "";

        try {

            const result = CurrencyMath.convert(

                amount,

                this.fromCurrency,

                this.toCurrency,

                this.rates

            );

            this.result = result;

            resultElement.textContent =

                CurrencyMath.formatCurrency(

                    result,

                    this.toCurrency

                );

            labelElement.textContent =

                this.getCurrencyName(this.toCurrency);

            this.updateExchangeRate();

            if (saveHistory) {

                const saved = HistoryManager.add(

                    amount + " " +

                    this.fromCurrency + " → " +

                    this.toCurrency,

                    CurrencyMath.formatRate(result)

                );

                this.notify(

                    saved

                        ? "Currency conversion saved."

                        : "Conversion completed, but history was not saved.",

                    saved ? "success" : "error"

                );

            }

            return result;

        } catch (error) {

            this.result = null;

            resultElement.textContent = "—";

            labelElement.textContent = "";

            document.getElementById(
                "currency-rate"
            ).textContent = "—";

            document.getElementById(
                "currency-reverse-rate"
            ).textContent = "—";

            errorElement.textContent = error.message;

            return null;

        } finally {

            this.updateActionButtons();

        }

    }


    /* 22. DISPLAY EXCHANGE RATE */

    static updateExchangeRate() {

        const rate = CurrencyMath.getRate(

            this.fromCurrency,

            this.toCurrency,

            this.rates

        );

        const reverse = CurrencyMath.getRate(

            this.toCurrency,

            this.fromCurrency,

            this.rates

        );

        document.getElementById(
            "currency-rate"
        ).textContent =

            "1 " + this.fromCurrency +

            " = " + CurrencyMath.formatRate(rate) +

            " " + this.toCurrency;

        document.getElementById(
            "currency-reverse-rate"
        ).textContent =

            "1 " + this.toCurrency +

            " = " + CurrencyMath.formatRate(reverse) +

            " " + this.fromCurrency;

    }


    /* 23. LAST UPDATED TIMESTAMP */

    static updateLastUpdated() {

        if (!this.rateData) {

            return;

        }

        const date = new Date(
            this.rateData.lastUpdated
        );

        document.getElementById(
            "currency-last-updated"
        ).textContent =

            "Rates dated: " +

            date.toLocaleString("en-IN");

    }


    /* 24. SWAP CURRENCIES */

    static swapCurrencies() {

        [this.fromCurrency, this.toCurrency] = [

            this.toCurrency,

            this.fromCurrency

        ];

        document.getElementById(
            "currency-from"
        ).value = this.fromCurrency;

        document.getElementById(
            "currency-to"
        ).value = this.toCurrency;

        this.savePreferences();

        this.convert();

        this.renderPopularRates();

    }


    /* 25. POPULAR CURRENCY RATES */

    static renderPopularRates() {

        const grid = document.getElementById(
            "popular-currency-grid"
        );

        const popular = [

            "USD", "INR", "EUR", "GBP",

            "JPY", "AED", "CAD", "AUD",

            "SGD", "CNY", "SAR", "KWD"

        ];

        grid.replaceChildren();

        document.getElementById(
            "currency-popular-label"
        ).textContent =

            "Rates for 1 " + this.fromCurrency;

        if (!Object.hasOwn(
            this.rates,
            this.fromCurrency
        )) {

            return;

        }

        popular.forEach(code => {

            if (
                code === this.fromCurrency ||
                !Object.hasOwn(this.rates, code)
            ) {

                return;

            }

            const rate = CurrencyMath.getRate(

                this.fromCurrency,

                code,

                this.rates

            );

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "popular-currency-card";

            button.dataset.currency = code;

            const name = document.createElement("span");

            name.textContent =
                this.getCurrencyName(code);

            const value = document.createElement("strong");

            value.textContent =
                CurrencyMath.formatRate(rate);

            const label = document.createElement("small");

            label.textContent = code;

            button.append(name, value, label);

            grid.appendChild(button);

        });

    }


    /* 26. LOADING STATE */

    static setLoading(loading) {

        this.loading = loading;

        const refreshButton = document.getElementById(
            "currency-refresh"
        );

        refreshButton.disabled = loading;

        refreshButton.classList.toggle(
            "loading",
            loading
        );

        this.container.setAttribute(
            "aria-busy",
            String(loading)
        );

        this.updateActionButtons();

    }


    /* 27. UPDATE ACTION BUTTONS */

    static updateActionButtons() {

        const disabled =

            this.loading ||

            this.result === null;

        document.getElementById(
            "currency-convert"
        ).disabled = disabled;

        document.getElementById(
            "currency-copy"
        ).disabled = disabled;

    }


    /* 28. UPDATE STATUS MESSAGE */

    static setStatus(message, type = "default") {

        const element = document.getElementById(
            "currency-status"
        );

        element.textContent = message;

        element.className =

            "currency-status " + type;

    }


    /* 29. COPY CONVERSION RESULT */

    static async copyResult() {

        if (this.result === null || this.loading) {

            return;

        }

        try {

            await navigator.clipboard.writeText(

                String(this.result)

            );

            this.notify(
                "Currency result copied."
            );

        } catch {

            this.notify(

                "Unable to copy result.",

                "error"

            );

        }

    }


    /* 30. RESET CURRENCY CONVERTER */

    static reset() {

        this.fromCurrency =
            CURRENCY_CONFIG.DEFAULT_FROM;

        this.toCurrency =
            CURRENCY_CONFIG.DEFAULT_TO;

        document.getElementById(
            "currency-amount"
        ).value = "100";

        this.populateCurrencies();

        this.savePreferences();

        this.convert();

        this.renderPopularRates();

        this.notify(
            "Currency converter reset."
        );

    }


    /* 31. NOTIFICATION SYSTEM */

    static notify(message, type = "success") {

        HistoryManager.showNotification(

            message,

            type

        );

    }


    /* 32. ACTIVATE CURRENCY MODE */

    static activate() {

        if (!this.initialized) {

            this.init();

        }

        if (
            !this.rateData ||
            !CurrencyAPI.isCacheValid(this.rateData)
        ) {

            this.loadRates();

        }

    }

}


/* 33. INITIALIZE CURRENCY CONVERTER */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => CurrencyConverter.init()

    );

} else {

    CurrencyConverter.init();

}


/* END OF CURRENCY.JS */
