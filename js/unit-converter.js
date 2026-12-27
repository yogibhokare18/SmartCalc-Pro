
/* =========================================
   SMARTCALC PRO - UNIVERSAL UNIT CONVERTER
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. UNIT CONVERSION DATABASE */

const UNIT_CATEGORIES = {

    /* LENGTH - Base Unit: Meter */

    length: {
        label: "Length",
        icon: "fa-solid fa-ruler",
        units: {
            mm: ["Millimeter (mm)", 0.001],
            cm: ["Centimeter (cm)", 0.01],
            m: ["Meter (m)", 1],
            km: ["Kilometer (km)", 1000],
            in: ["Inch (in)", 0.0254],
            ft: ["Foot (ft)", 0.3048],
            yd: ["Yard (yd)", 0.9144],
            mi: ["Mile (mi)", 1609.344],
            nm: ["Nanometer (nm)", 1e-9],
            um: ["Micrometer (µm)", 1e-6]
        }
    },


    /* MASS - Base Unit: Kilogram */

    weight: {
        label: "Weight / Mass",
        icon: "fa-solid fa-weight-scale",
        units: {
            mg: ["Milligram (mg)", 0.000001],
            g: ["Gram (g)", 0.001],
            kg: ["Kilogram (kg)", 1],
            t: ["Metric Tonne (t)", 1000],
            lb: ["Pound (lb)", 0.45359237],
            oz: ["Ounce (oz)", 0.028349523125],
            st: ["Stone (st)", 6.35029318]
        }
    },


    /* TEMPERATURE */

    temperature: {
        label: "Temperature",
        icon: "fa-solid fa-temperature-half",
        units: {
            C: ["Celsius (°C)", null],
            F: ["Fahrenheit (°F)", null],
            K: ["Kelvin (K)", null]
        }
    },


    /* AREA - Base Unit: Square Meter */

    area: {
        label: "Area",
        icon: "fa-solid fa-vector-square",
        units: {
            mm2: ["Square Millimeter", 0.000001],
            cm2: ["Square Centimeter", 0.0001],
            m2: ["Square Meter (m²)", 1],
            km2: ["Square Kilometer (km²)", 1e6],
            in2: ["Square Inch", 0.00064516],
            ft2: ["Square Foot", 0.09290304],
            yd2: ["Square Yard", 0.83612736],
            ha: ["Hectare (ha)", 10000],
            acre: ["Acre", 4046.8564224]
        }
    },


    /* VOLUME - Base Unit: Liter */

    volume: {
        label: "Volume",
        icon: "fa-solid fa-flask",
        units: {
            ml: ["Milliliter (ml)", 0.001],
            L: ["Liter (L)", 1],
            m3: ["Cubic Meter", 1000],
            cm3: ["Cubic Centimeter", 0.001],
            gal: ["US Gallon", 3.785411784],
            qt: ["US Quart", 0.946352946],
            pt: ["US Pint", 0.473176473],
            cup: ["US Cup", 0.2365882365],
            tbsp: ["US Tablespoon", 0.01478676478125],
            tsp: ["US Teaspoon", 0.00492892159375]
        }
    },


    /* SPEED - Base Unit: Meter/Second */

    speed: {
        label: "Speed",
        icon: "fa-solid fa-gauge-high",
        units: {
            ms: ["Meter per Second (m/s)", 1],
            kmh: ["Kilometer per Hour (km/h)", 1 / 3.6],
            mph: ["Mile per Hour (mph)", 0.44704],
            knot: ["Knot", 1852 / 3600],
            fts: ["Foot per Second (ft/s)", 0.3048]
        }
    },


    /* TIME - Base Unit: Second */

    time: {
        label: "Time",
        icon: "fa-solid fa-clock",
        units: {
            ns: ["Nanosecond", 1e-9],
            us: ["Microsecond", 1e-6],
            ms: ["Millisecond", 0.001],
            s: ["Second", 1],
            min: ["Minute", 60],
            h: ["Hour", 3600],
            day: ["Day", 86400],
            week: ["Week", 604800]
        }
    },


    /* DIGITAL STORAGE - Base Unit: Byte */

    digital: {
        label: "Digital Storage",
        icon: "fa-solid fa-hard-drive",
        units: {
            bit: ["Bit", 0.125],
            B: ["Byte (B)", 1],
            KB: ["Kilobyte (KB)", 1000],
            MB: ["Megabyte (MB)", 1e6],
            GB: ["Gigabyte (GB)", 1e9],
            TB: ["Terabyte (TB)", 1e12],
            PB: ["Petabyte (PB)", 1e15],
            KiB: ["Kibibyte (KiB)", 1024],
            MiB: ["Mebibyte (MiB)", 1024 ** 2],
            GiB: ["Gibibyte (GiB)", 1024 ** 3],
            TiB: ["Tebibyte (TiB)", 1024 ** 4]
        }
    },


    /* ENERGY - Base Unit: Joule */

    energy: {
        label: "Energy",
        icon: "fa-solid fa-bolt",
        units: {
            J: ["Joule (J)", 1],
            kJ: ["Kilojoule (kJ)", 1000],
            cal: ["Calorie (cal)", 4.184],
            kcal: ["Kilocalorie (kcal)", 4184],
            Wh: ["Watt-hour (Wh)", 3600],
            kWh: ["Kilowatt-hour (kWh)", 3600000],
            eV: ["Electronvolt (eV)", 1.602176634e-19]
        }
    },


    /* PRESSURE - Base Unit: Pascal */

    pressure: {
        label: "Pressure",
        icon: "fa-solid fa-gauge",
        units: {
            Pa: ["Pascal (Pa)", 1],
            kPa: ["Kilopascal (kPa)", 1000],
            MPa: ["Megapascal (MPa)", 1e6],
            bar: ["Bar", 100000],
            mbar: ["Millibar", 100],
            psi: ["PSI", 6894.757293168],
            atm: ["Atmosphere (atm)", 101325],
            torr: ["Torr", 101325 / 760]
        }
    },


    /* POWER - Base Unit: Watt */

    power: {
        label: "Power",
        icon: "fa-solid fa-plug",
        units: {
            mW: ["Milliwatt (mW)", 0.001],
            W: ["Watt (W)", 1],
            kW: ["Kilowatt (kW)", 1000],
            MW: ["Megawatt (MW)", 1e6],
            GW: ["Gigawatt (GW)", 1e9],
            hp: ["Mechanical Horsepower", 745.699871582]
        }
    },


    /* ANGLE - Base Unit: Radian */

    angle: {
        label: "Angle",
        icon: "fa-solid fa-compass-drafting",
        units: {
            deg: ["Degree (°)", Math.PI / 180],
            rad: ["Radian (rad)", 1],
            grad: ["Gradian", Math.PI / 200],
            turn: ["Full Turn", 2 * Math.PI],
            arcmin: ["Arcminute", Math.PI / 10800],
            arcsec: ["Arcsecond", Math.PI / 648000]
        }
    },


    /* FREQUENCY - Base Unit: Hertz */

    frequency: {
        label: "Frequency",
        icon: "fa-solid fa-wave-square",
        units: {
            Hz: ["Hertz (Hz)", 1],
            kHz: ["Kilohertz (kHz)", 1000],
            MHz: ["Megahertz (MHz)", 1e6],
            GHz: ["Gigahertz (GHz)", 1e9],
            THz: ["Terahertz (THz)", 1e12]
        }
    }

};


/* 02. UNIT CONVERSION ENGINE */

class UnitMath {

    static validate(category, from, to) {

        if (!Object.hasOwn(UNIT_CATEGORIES, category)) {
            throw new Error("Invalid category.");
        }

        const units = UNIT_CATEGORIES[category].units;

        if (
            !Object.hasOwn(units, from) ||
            !Object.hasOwn(units, to)
        ) {
            throw new Error("Invalid conversion unit.");
        }

    }


    /* 03. GENERAL CONVERSION */

    static convert(value, category, from, to) {

        if (String(value).trim() === "") {
            throw new Error("Enter a value.");
        }

        value = Number(value);

        if (!Number.isFinite(value)) {
            throw new Error("Enter a valid number.");
        }

        this.validate(category, from, to);

        let result;

        if (category === "temperature") {

            result = this.convertTemperature(
                value,
                from,
                to
            );

        } else {

            const units = UNIT_CATEGORIES[category].units;

            const fromFactor = units[from][1];
            const toFactor = units[to][1];

            result = value * (fromFactor / toFactor);

        }

        if (!Number.isFinite(result)) {
            throw new Error("Conversion result is too large.");
        }

        return result;

    }


    /* 04. TEMPERATURE CONVERSION */

    static convertTemperature(value, from, to) {

        let kelvin;

        switch (from) {

            case "C":
                kelvin = value + 273.15;
                break;

            case "F":
                kelvin = (value + 459.67) * 5 / 9;
                break;

            case "K":
                kelvin = value;
                break;

            default:
                throw new Error("Invalid temperature unit.");

        }

        if (kelvin < -1e-10) {
            throw new Error(
                "Temperature cannot be below absolute zero."
            );
        }

        kelvin = Math.max(0, kelvin);

        switch (to) {

            case "C":
                return kelvin - 273.15;

            case "F":
                return kelvin * 9 / 5 - 459.67;

            case "K":
                return kelvin;

            default:
                throw new Error("Invalid temperature unit.");

        }

    }


    /* 05. CONVERSION FORMULA */

    static getFormula(category, from, to) {

        this.validate(category, from, to);

        if (from === to) {
            return "Result = Input";
        }

        if (category === "temperature") {

            const formulas = {
                "C-F": "°F = (°C × 9/5) + 32",
                "F-C": "°C = (°F − 32) × 5/9",
                "C-K": "K = °C + 273.15",
                "K-C": "°C = K − 273.15",
                "F-K": "K = (°F + 459.67) × 5/9",
                "K-F": "°F = (K × 9/5) − 459.67"
            };

            return formulas[from + "-" + to];

        }

        const units = UNIT_CATEGORIES[category].units;

        const factor = units[from][1] / units[to][1];

        return "Result = Input × " + this.format(factor);

    }


    /* 06. FORMAT RESULT */

    static format(value) {

        if (!Number.isFinite(value)) {
            return "Error";
        }

        return String(
            Number(value.toPrecision(12))
        );

    }

}


/* 07. UNIT CONVERTER INTERFACE */

class UnitConverter {

    static container = null;

    static category = "length";

    static fromUnit = "km";

    static toUnit = "m";

    static result = null;

    static initialized = false;


    /* 08. INITIALIZATION */

    static init() {

        if (this.initialized) {
            return;
        }

        this.container = document.getElementById(
            "unit-container"
        );

        if (!this.container) {
            return;
        }

        this.initialized = true;

        this.loadPreferences();

        this.render();

        this.bindEvents();

        this.updateUnits();

        this.convert();

        console.log(
            "SmartCalc Pro Unit Converter Initialized"
        );

    }


    /* 09. LOAD USER PREFERENCES */

    static loadPreferences() {

        const preferences = StorageManager.get(
            "smartcalc_units",
            {}
        ) || {};

        if (
            Object.hasOwn(
                UNIT_CATEGORIES,
                preferences.category
            )
        ) {

            this.category = preferences.category;

        }

        const units = UNIT_CATEGORIES[this.category].units;

        const keys = Object.keys(units);

        this.fromUnit = Object.hasOwn(
            units,
            preferences.from
        ) ? preferences.from : (
            Object.hasOwn(units, this.fromUnit)
                ? this.fromUnit
                : keys[0]
        );

        this.toUnit = Object.hasOwn(
            units,
            preferences.to
        ) ? preferences.to : (
            Object.hasOwn(units, this.toUnit)
                ? this.toUnit
                : keys[1]
        );

    }


    /* 10. SAVE USER PREFERENCES */

    static savePreferences() {

        StorageManager.set(
            "smartcalc_units",
            {
                category: this.category,
                from: this.fromUnit,
                to: this.toUnit
            }
        );

    }


    /* 11. GENERATE CONVERTER UI */

    static render() {

        this.container.innerHTML = `

            <div class="unit-intro">

                <p>
                    Convert measurements instantly
                    across multiple categories.
                </p>

            </div>


            <div id="unit-categories"
                 class="unit-categories">
            </div>


            <div class="unit-conversion-card">

                <div class="unit-field">

                    <label for="unit-input">
                        Enter Value
                    </label>

                    <input type="number"
                           id="unit-input"
                           value="1"
                           step="any"
                           placeholder="Enter value">

                </div>


                <div class="unit-field">

                    <label for="unit-from">
                        From Unit
                    </label>

                    <select id="unit-from"></select>

                </div>


                <div class="unit-swap-wrapper">

                    <button id="unit-swap"
                            class="unit-swap-btn"
                            title="Swap units"
                            aria-label="Swap units">

                        <i class="fa-solid fa-arrow-right-arrow-left"></i>

                    </button>

                </div>


                <div class="unit-field">

                    <label for="unit-to">
                        To Unit
                    </label>

                    <select id="unit-to"></select>

                </div>


                <div class="unit-result-box"
                     aria-live="polite">

                    <span>CONVERSION RESULT</span>

                    <h2 id="unit-result">0</h2>

                    <p id="unit-result-label"></p>

                </div>


                <div class="unit-formula-box">

                    <h4>

                        <i class="fa-solid fa-square-root-variable"></i>

                        Conversion Formula

                    </h4>

                    <p id="unit-formula"></p>

                </div>


                <div id="unit-error"
                     class="unit-error"
                     role="status">
                </div>


                <div class="unit-actions">

                    <button id="unit-convert"
                            class="primary-btn">

                        <i class="fa-solid fa-calculator"></i>

                        Convert & Save

                    </button>


                    <button id="unit-copy"
                            class="unit-secondary-btn">

                        <i class="fa-solid fa-copy"></i>

                        Copy

                    </button>


                    <button id="unit-reset"
                            class="unit-secondary-btn">

                        <i class="fa-solid fa-rotate-left"></i>

                        Reset

                    </button>

                </div>

            </div>

        `;


        this.renderCategories();

    }


    /* 12. RENDER CATEGORY BUTTONS */

    static renderCategories() {

        const grid = document.getElementById(
            "unit-categories"
        );

        grid.replaceChildren();

        Object.entries(UNIT_CATEGORIES).forEach(
            ([key, category]) => {

                const button =
                    document.createElement("button");

                button.type = "button";

                button.className = "unit-category-btn";

                button.dataset.category = key;

                const icon = document.createElement("i");

                icon.className = category.icon;

                icon.setAttribute("aria-hidden", "true");

                const label = document.createElement("span");

                label.textContent = category.label;

                button.append(icon, label);

                grid.appendChild(button);

            }
        );

        this.updateActiveCategory();

    }


    /* 13. BIND EVENT LISTENERS */

    static bindEvents() {

        this.container.addEventListener(
            "click",
            event => {

                const button = event.target.closest(
                    "[data-category]"
                );

                if (button) {
                    this.setCategory(
                        button.dataset.category
                    );
                }

            }
        );


        document.getElementById("unit-input")
            .addEventListener("input", () => {

                this.convert();

            });


        document.getElementById("unit-from")
            .addEventListener("change", event => {

                this.fromUnit = event.target.value;

                this.savePreferences();

                this.convert();

            });


        document.getElementById("unit-to")
            .addEventListener("change", event => {

                this.toUnit = event.target.value;

                this.savePreferences();

                this.convert();

            });


        document.getElementById("unit-swap")
            .addEventListener("click", () => {

                this.swapUnits();

            });


        document.getElementById("unit-convert")
            .addEventListener("click", () => {

                this.convert(true);

            });


        document.getElementById("unit-copy")
            .addEventListener("click", () => {

                this.copyResult();

            });


        document.getElementById("unit-reset")
            .addEventListener("click", () => {

                this.reset();

            });


        document.getElementById("unit-input")
            .addEventListener("keydown", event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                    this.convert(true);

                }

            });

    }


    /* 14. CHANGE CATEGORY */

    static setCategory(category) {

        if (!Object.hasOwn(UNIT_CATEGORIES, category)) {
            return;
        }

        this.category = category;

        const units = Object.keys(
            UNIT_CATEGORIES[category].units
        );

        this.fromUnit = units[0];

        this.toUnit = units[1];

        this.updateActiveCategory();

        this.updateUnits();

        this.savePreferences();

        this.convert();

    }


    /* 15. UPDATE ACTIVE CATEGORY */

    static updateActiveCategory() {

        this.container.querySelectorAll(
            ".unit-category-btn"
        ).forEach(button => {

            const active =
                button.dataset.category === this.category;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }


    /* 16. UPDATE UNIT DROPDOWNS */

    static updateUnits() {

        const fromSelect =
            document.getElementById("unit-from");

        const toSelect =
            document.getElementById("unit-to");

        const units = UNIT_CATEGORIES[this.category].units;

        fromSelect.replaceChildren();

        toSelect.replaceChildren();

        Object.entries(units).forEach(
            ([key, unit]) => {

                fromSelect.add(
                    new Option(unit[0], key)
                );

                toSelect.add(
                    new Option(unit[0], key)
                );

            }
        );

        fromSelect.value = this.fromUnit;

        toSelect.value = this.toUnit;

    }


    /* 17. PERFORM REAL-TIME CONVERSION */

    static convert(saveHistory = false) {

        const input =
            document.getElementById("unit-input").value;

        const resultElement =
            document.getElementById("unit-result");

        const resultLabel =
            document.getElementById("unit-result-label");

        const formulaElement =
            document.getElementById("unit-formula");

        const errorElement =
            document.getElementById("unit-error");

        errorElement.textContent = "";

        try {

            const result = UnitMath.convert(
                input,
                this.category,
                this.fromUnit,
                this.toUnit
            );

            this.result = result;

            const formatted = UnitMath.format(result);

            const units =
                UNIT_CATEGORIES[this.category].units;

            resultElement.textContent = formatted;

            resultLabel.textContent =
                units[this.toUnit][0];

            formulaElement.textContent =
                UnitMath.getFormula(
                    this.category,
                    this.fromUnit,
                    this.toUnit
                );


            /* Save History Only When Requested */

            if (saveHistory) {

                const saved = HistoryManager.add(
                    input + " " +
                    units[this.fromUnit][0] +
                    " → " +
                    units[this.toUnit][0],
                    formatted
                );

                if (saved) {

                    this.notify("Conversion saved.");

                } else {

                    this.notify(
                        "Result calculated, but history was not saved.",
                        "error"
                    );

                }

            }

            return result;

        } catch (error) {

            this.result = null;

            resultElement.textContent = "—";

            resultLabel.textContent = "";

            formulaElement.textContent = "";

            errorElement.textContent = error.message;

            return null;

        }

    }


    /* 18. SWAP UNITS */

    static swapUnits() {

        [this.fromUnit, this.toUnit] = [
            this.toUnit,
            this.fromUnit
        ];

        this.updateUnits();

        this.savePreferences();

        this.convert();

    }


    /* 19. COPY RESULT */

    static async copyResult() {

        if (this.result === null) {

            this.notify(
                "No valid result to copy.",
                "error"
            );

            return;

        }

        try {

            await navigator.clipboard.writeText(
                UnitMath.format(this.result)
            );

            this.notify(
                "Conversion result copied."
            );

        } catch (error) {

            this.notify(
                "Unable to copy result.",
                "error"
            );

        }

    }


    /* 20. RESET CONVERTER */

    static reset() {

        this.category = "length";

        this.fromUnit = "km";

        this.toUnit = "m";

        document.getElementById(
            "unit-input"
        ).value = "1";

        this.updateActiveCategory();

        this.updateUnits();

        this.savePreferences();

        this.convert();

        this.notify("Unit converter reset.");

    }


    /* 21. NOTIFICATION SYSTEM */

    static notify(message, type = "success") {

        HistoryManager.showNotification(
            message,
            type
        );

    }

}


/* 22. INITIALIZE UNIT CONVERTER */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => UnitConverter.init()
    );

} else {

    UnitConverter.init();

}


/* END OF UNIT-CONVERTER.JS */
