
/* =========================================
   SMARTCALC PRO - PROGRAMMER CALCULATOR
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. PROGRAMMER MATHEMATICS ENGINE */

class ProgrammerMath {

    static bases = {

        BIN: 2,
        OCT: 8,
        DEC: 10,
        HEX: 16

    };


    /* 02. VALIDATE WORD SIZE */

    static validateBits(bits) {

        if (![8, 16, 32, 64].includes(bits)) {

            throw new Error("Invalid word size.");

        }

    }


    /* 03. CREATE BIT MASK */

    static getMask(bits = 64) {

        this.validateBits(bits);

        return (1n << BigInt(bits)) - 1n;

    }


    /* 04. NORMALIZE UNSIGNED INTEGER */

    static normalize(value, bits = 64) {

        return BigInt(value) & this.getMask(bits);

    }


    /* 05. PARSE NUMBER SYSTEM */

    static parse(value, base = "DEC") {

        value = String(value).trim().toUpperCase();

        const patterns = {

            BIN: /^[01]+$/,
            OCT: /^[0-7]+$/,
            DEC: /^[0-9]+$/,
            HEX: /^[0-9A-F]+$/

        };


        if (
            !Object.hasOwn(patterns, base) ||
            value.length > 256 ||
            !patterns[base].test(value)
        ) {

            throw new Error(
                "Invalid number for selected base."
            );

        }


        switch (base) {

            case "BIN":
                return BigInt("0b" + value);

            case "OCT":
                return BigInt("0o" + value);

            case "HEX":
                return BigInt("0x" + value);

            case "DEC":
                return BigInt(value);

        }

    }


    /* 06. FORMAT NUMBER */

    static format(value, base = "DEC") {

        if (!Object.hasOwn(this.bases, base)) {

            throw new Error("Invalid number base.");

        }

        return BigInt(value)

            .toString(this.bases[base])

            .toUpperCase();

    }


    /* 07. CONVERT NUMBER SYSTEM */

    static convert(value, from, to) {

        const number = this.parse(value, from);

        return this.format(number, to);

    }


    /* 08. PERFORM OPERATIONS */

    static calculate(a, operator, b = 0n, bits = 64) {

        a = this.normalize(a, bits);

        b = BigInt(b);

        let result;


        switch (operator) {

            /* Arithmetic Operations */

            case "+":

                result = a + b;

                break;


            case "-":

                result = a - b;

                break;


            case "*":

                result = a * b;

                break;


            case "/":

                if (b === 0n) {

                    throw new Error(
                        "Cannot divide by zero."
                    );

                }

                result = a / b;

                break;


            case "MOD":

                if (b === 0n) {

                    throw new Error(
                        "Cannot divide by zero."
                    );

                }

                result = a % b;

                break;


            /* Bitwise Operations */

            case "AND":

                result = a & b;

                break;


            case "OR":

                result = a | b;

                break;


            case "XOR":

                result = a ^ b;

                break;


            case "NOT":

                result = ~a;

                break;


            case "NAND":

                result = ~(a & b);

                break;


            case "NOR":

                result = ~(a | b);

                break;


            case "XNOR":

                result = ~(a ^ b);

                break;


            /* Shift Operations */

            case "LSH":

                if (b < 0n) {

                    throw new Error(
                        "Invalid shift count."
                    );

                }

                result = b >= BigInt(bits)

                    ? 0n

                    : a << b;

                break;


            case "RSH":

                if (b < 0n) {

                    throw new Error(
                        "Invalid shift count."
                    );

                }

                result = b >= BigInt(bits)

                    ? 0n

                    : a >> b;

                break;


            default:

                throw new Error(
                    "Unknown programmer operation."
                );

        }


        return this.normalize(result, bits);

    }


    /* 09. GET BINARY REPRESENTATION */

    static getBinary(value, bits = 64) {

        return this.normalize(value, bits)

            .toString(2)

            .padStart(bits, "0");

    }


    /* 10. TOGGLE INDIVIDUAL BIT */

    static toggleBit(value, position, bits = 64) {

        this.validateBits(bits);

        if (
            !Number.isInteger(position) ||
            position < 0 ||
            position >= bits
        ) {

            throw new Error("Invalid bit position.");

        }


        return this.normalize(

            BigInt(value) ^ (1n << BigInt(position)),

            bits

        );

    }

}


/* 11. PROGRAMMER CALCULATOR INTERFACE */

class ProgrammerCalculator {

    static container = null;

    static display = null;

    static expressionDisplay = null;

    static base = "DEC";

    static bits = 64;

    static value = 0n;

    static input = "0";

    static firstOperand = null;

    static operator = null;

    static operandBase = "DEC";

    static waitingForOperand = false;

    static justCalculated = false;

    static initialized = false;


    /* 12. INITIALIZATION */

    static init() {

        if (this.initialized) {

            return;

        }


        this.container = document.getElementById(
            "programmer-container"
        );


        if (!this.container) {

            return;

        }


        this.initialized = true;

        this.loadPreferences();

        this.render();

        this.bindEvents();

        this.updateDisplay();


        console.log(
            "SmartCalc Pro Programmer Calculator Initialized"
        );

    }


    /* 13. LOAD PREFERENCES */

    static loadPreferences() {

        const preferences = StorageManager.get(

            "smartcalc_programmer",

            {}

        ) || {};


        if (
            Object.hasOwn(
                ProgrammerMath.bases,
                preferences.base
            )
        ) {

            this.base = preferences.base;

        }


        if (
            [8, 16, 32, 64].includes(preferences.bits)
        ) {

            this.bits = preferences.bits;

        }

    }


    static savePreferences() {

        StorageManager.set(

            "smartcalc_programmer",

            {

                base: this.base,

                bits: this.bits

            }

        );

    }


    /* 14. GENERATE PROGRAMMER UI */

    static render() {

        this.container.innerHTML = `

            <div class="programmer-toolbar">

                <div class="programmer-base-switch">

                    <button data-base="BIN">BIN</button>

                    <button data-base="OCT">OCT</button>

                    <button data-base="DEC">DEC</button>

                    <button data-base="HEX">HEX</button>

                </div>

                <select id="programmer-word-size"
                        aria-label="Select word size">

                    <option value="8">BYTE (8-bit)</option>

                    <option value="16">WORD (16-bit)</option>

                    <option value="32">DWORD (32-bit)</option>

                    <option value="64">QWORD (64-bit)</option>

                </select>

            </div>


            <div class="display-container">

                <div class="expression"
                     id="programmer-expression">
                </div>

                <input type="text"
                       id="programmer-display"
                       value="0"
                       aria-label="Programmer result"
                       readonly>

                <button id="programmer-copy"
                        class="scientific-copy"
                        aria-label="Copy programmer result">

                    <i class="fa-solid fa-copy"></i>

                </button>

            </div>


            <div class="base-conversions">

                <button class="base-row" data-base="HEX">

                    <span>HEX</span>

                    <strong id="programmer-hex">0</strong>

                </button>

                <button class="base-row" data-base="DEC">

                    <span>DEC</span>

                    <strong id="programmer-dec">0</strong>

                </button>

                <button class="base-row" data-base="OCT">

                    <span>OCT</span>

                    <strong id="programmer-oct">0</strong>

                </button>

                <button class="base-row" data-base="BIN">

                    <span>BIN</span>

                    <strong id="programmer-bin">0</strong>

                </button>

            </div>


            <div class="bit-visualizer">

                <div class="bit-header">

                    <h3>Bit Visualization</h3>

                    <span id="bit-size-label">64-bit</span>

                </div>

                <div id="bit-grid"
                     class="bit-grid">
                </div>

                <p class="bit-help">

                    Click any bit to toggle between 0 and 1.

                </p>

            </div>


            <div id="programmer-buttons"
                 class="programmer-buttons">
            </div>

        `;


        this.display = document.getElementById(
            "programmer-display"
        );


        this.expressionDisplay =
            document.getElementById(
                "programmer-expression"
            );


        document.getElementById(
            "programmer-word-size"
        ).value = String(this.bits);


        const buttons = [

            ["AND", "AND", "logic"],
            ["OR", "OR", "logic"],
            ["XOR", "XOR", "logic"],
            ["NOT", "NOT", "logic"],

            ["NAND", "NAND", "logic"],
            ["NOR", "NOR", "logic"],
            ["XNOR", "XNOR", "logic"],
            ["MOD", "MOD", "logic"],

            ["<<", "LSH", "logic"],
            [">>", "RSH", "logic"],
            ["AC", "clear", "danger"],
            ["DEL", "delete", "utility"],

            ["A", "A", "digit"],
            ["B", "B", "digit"],
            ["C", "C", "digit"],
            ["D", "D", "digit"],

            ["E", "E", "digit"],
            ["F", "F", "digit"],
            ["7", "7", "digit"],
            ["8", "8", "digit"],

            ["9", "9", "digit"],
            ["4", "4", "digit"],
            ["5", "5", "digit"],
            ["6", "6", "digit"],

            ["1", "1", "digit"],
            ["2", "2", "digit"],
            ["3", "3", "digit"],
            ["0", "0", "digit"],

            ["÷", "/", "operator"],
            ["×", "*", "operator"],
            ["−", "-", "operator"],
            ["+", "+", "operator"],

            ["=", "calculate", "equal"]

        ];


        const grid = document.getElementById(
            "programmer-buttons"
        );


        buttons.forEach(([label, value, type]) => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.textContent = label;

            button.dataset.programmer = value;

            button.className = type;

            grid.appendChild(button);

        });

    }


    /* 15. EVENT LISTENERS */

    static bindEvents() {

        this.container.addEventListener(

            "click",

            event => {

                const button =
                    event.target.closest("button");

                if (!button) {

                    return;

                }


                if (button.dataset.base) {

                    this.setBase(button.dataset.base);

                    return;

                }


                if (button.dataset.bit !== undefined) {

                    this.toggleBit(
                        Number(button.dataset.bit)
                    );

                    return;

                }


                const value =
                    button.dataset.programmer;


                if (value !== undefined) {

                    this.handleButton(value);

                }

            }

        );


        document.getElementById(
            "programmer-word-size"
        ).addEventListener("change", event => {

            this.setWordSize(
                Number(event.target.value)
            );

        });


        document.getElementById(
            "programmer-copy"
        ).addEventListener("click", () => {

            this.copyResult();

        });

    }


    /* 16. HANDLE BUTTON ACTIONS */

    static handleButton(value) {

        if (/^[0-9A-F]$/.test(value)) {

            this.appendDigit(value);

            return;

        }


        switch (value) {

            case "clear":

                this.clear();

                break;


            case "delete":

                this.deleteLast();

                break;


            case "calculate":

                this.calculate();

                break;


            case "NOT":

                this.applyNot();

                break;


            default:

                this.setOperator(value);

        }

    }


    /* 17. APPEND DIGIT */

    static appendDigit(digit) {

        const radix =
            ProgrammerMath.bases[this.base];


        if (parseInt(digit, 16) >= radix) {

            return;

        }


        const startNew =

            this.waitingForOperand ||

            this.justCalculated;


        const candidate =

            startNew || this.input === "0"

                ? digit

                : this.input + digit;


        try {

            const number = ProgrammerMath.parse(

                candidate,

                this.base

            );


            if (
                number > ProgrammerMath.getMask(this.bits)
            ) {

                this.notify(

                    "Number exceeds selected bit size.",

                    "error"

                );

                return;

            }


            this.input = candidate;

            this.value = number;

            this.waitingForOperand = false;


            if (this.justCalculated) {

                this.expressionDisplay.textContent = "";

            }


            this.justCalculated = false;

            this.updateDisplay();


        } catch (error) {

            this.notify(error.message, "error");

        }

    }


    /* 18. CHANGE NUMBER BASE */

    static setBase(base) {

        if (
            !Object.hasOwn(ProgrammerMath.bases, base)
        ) {

            return;

        }


        this.base = base;

        this.input = ProgrammerMath.format(

            this.value,

            base

        );


        this.savePreferences();

        this.updateDisplay();

    }


    /* 19. CHANGE WORD SIZE */

    static setWordSize(bits) {

        if (![8, 16, 32, 64].includes(bits)) {

            return;

        }


        this.bits = bits;


        this.value = ProgrammerMath.normalize(

            this.value,

            bits

        );


        this.input = ProgrammerMath.format(

            this.value,

            this.base

        );


        this.firstOperand = null;

        this.operator = null;

        this.waitingForOperand = false;

        this.justCalculated = false;


        this.expressionDisplay.textContent = "";


        this.savePreferences();

        this.updateDisplay();

    }


    /* 20. SELECT OPERATOR */

    static setOperator(operator) {

        const operators = [

            "+", "-", "*", "/",

            "MOD", "AND", "OR",

            "XOR", "NAND", "NOR",

            "XNOR", "LSH", "RSH"

        ];


        if (!operators.includes(operator)) {

            return;

        }


        if (
            this.operator &&
            !this.waitingForOperand
        ) {

            if (this.calculate() === null) {

                return;

            }

        }


        this.firstOperand = this.value;

        this.operandBase = this.base;

        this.operator = operator;

        this.waitingForOperand = true;

        this.justCalculated = false;


        this.expressionDisplay.textContent =

            this.input + " " + operator;

    }


    /* 21. CALCULATE RESULT */

    static calculate() {

        if (
            this.firstOperand === null ||
            !this.operator ||
            this.waitingForOperand
        ) {

            return;

        }


        try {

            const expression =

                ProgrammerMath.format(

                    this.firstOperand,

                    this.operandBase

                ) +

                " [" + this.operandBase + "] " +

                this.operator + " " +

                this.input +

                " [" + this.base + "]";


            const result = ProgrammerMath.calculate(

                this.firstOperand,

                this.operator,

                this.value,

                this.bits

            );


            this.value = result;

            this.input = ProgrammerMath.format(

                result,

                this.base

            );


            this.expressionDisplay.textContent =

                expression + " =";


            HistoryManager.add(

                expression + " (" + this.bits + "-bit)",

                result.toString()

            );


            this.firstOperand = null;

            this.operator = null;

            this.waitingForOperand = false;

            this.justCalculated = true;


            this.updateDisplay();

            return result;


        } catch (error) {

            this.handleError(error.message);

            return null;

        }

    }


    /* 22. BITWISE NOT */

    static applyNot() {

        try {

            const original = this.input;


            this.value = ProgrammerMath.calculate(

                this.value,

                "NOT",

                0n,

                this.bits

            );


            this.input = ProgrammerMath.format(

                this.value,

                this.base

            );


            const expression =

                "NOT " + original +

                " [" + this.base + "]";


            this.expressionDisplay.textContent =

                expression + " =";


            HistoryManager.add(

                expression + " (" + this.bits + "-bit)",

                this.value.toString()

            );


            this.waitingForOperand = false;

            this.justCalculated = !this.operator;

            this.updateDisplay();


        } catch (error) {

            this.handleError(error.message);

        }

    }


    /* 23. CLEAR CALCULATOR */

    static clear() {

        this.value = 0n;

        this.input = "0";

        this.firstOperand = null;

        this.operator = null;

        this.waitingForOperand = false;

        this.justCalculated = false;


        this.expressionDisplay.textContent = "";


        this.updateDisplay();

    }


    /* 24. DELETE LAST DIGIT */

    static deleteLast() {

        if (this.waitingForOperand) {

            return;

        }


        this.input =

            this.input.slice(0, -1) || "0";


        this.value = ProgrammerMath.parse(

            this.input,

            this.base

        );


        this.justCalculated = false;

        this.updateDisplay();

    }


    /* 25. UPDATE DISPLAY */

    static updateDisplay() {

        if (!this.display) {

            return;

        }


        this.display.value = this.input;


        this.display.scrollLeft =
            this.display.scrollWidth;


        this.updateConversions();

        this.updateBaseButtons();

        this.updateDigitButtons();

        this.renderBits();

    }


    /* 26. REAL-TIME BASE CONVERSIONS */

    static updateConversions() {

        ["HEX", "DEC", "OCT", "BIN"]

            .forEach(base => {

                const element =

                    document.getElementById(

                        "programmer-" + base.toLowerCase()

                    );


                if (element) {

                    element.textContent =

                        ProgrammerMath.format(

                            this.value,

                            base

                        );

                }

            });

    }


    /* 27. UPDATE ACTIVE BASE */

    static updateBaseButtons() {

        this.container.querySelectorAll(

            "[data-base]"

        ).forEach(button => {

            const active =

                button.dataset.base === this.base;


            button.classList.toggle(

                "active",

                active

            );


            button.setAttribute(

                "aria-pressed",

                String(active)

            );

        });

    }


    /* 28. DISABLE INVALID DIGITS */

    static updateDigitButtons() {

        const radix =
            ProgrammerMath.bases[this.base];


        this.container.querySelectorAll(

            ".programmer-buttons .digit"

        ).forEach(button => {

            const digit =
                button.dataset.programmer;


            button.disabled =

                parseInt(digit, 16) >= radix;

        });

    }


    /* 29. RENDER BINARY BIT GRID */

    static renderBits() {

        const grid = document.getElementById(
            "bit-grid"
        );


        const label = document.getElementById(
            "bit-size-label"
        );


        label.textContent = this.bits + "-bit";


        const binary = ProgrammerMath.getBinary(

            this.value,

            this.bits

        );


        grid.replaceChildren();


        for (let i = 0; i < binary.length; i++) {

            const position = this.bits - 1 - i;


            const button =
                document.createElement("button");


            button.type = "button";

            button.className = "bit-cell";

            button.dataset.bit = position;


            button.classList.toggle(

                "bit-active",

                binary[i] === "1"

            );


            button.setAttribute(

                "aria-label",

                "Bit " + position + ": " + binary[i]

            );


            button.setAttribute(

                "aria-pressed",

                String(binary[i] === "1")

            );


            const index =
                document.createElement("span");

            index.className = "bit-index";

            index.textContent = position;


            const value =
                document.createElement("strong");

            value.textContent = binary[i];


            button.append(index, value);

            grid.appendChild(button);

        }

    }


    /* 30. TOGGLE BIT */

    static toggleBit(position) {

        try {

            this.value = ProgrammerMath.toggleBit(

                this.value,

                position,

                this.bits

            );


            this.input = ProgrammerMath.format(

                this.value,

                this.base

            );


            this.waitingForOperand = false;

            this.justCalculated = false;

            this.updateDisplay();


        } catch (error) {

            this.notify(error.message, "error");

        }

    }


    /* 31. COPY RESULT */

    static async copyResult() {

        try {

            await navigator.clipboard.writeText(

                this.input

            );


            this.notify(

                "Programmer result copied."

            );


        } catch (error) {

            this.notify(

                "Unable to copy result.",

                "error"

            );

        }

    }


    /* 32. ERROR HANDLING */

    static handleError(message) {

        this.clear();

        this.display.value = "Error";

        this.expressionDisplay.textContent = message;

        this.notify(message, "error");

    }


    /* 33. NOTIFICATIONS */

    static notify(message, type = "success") {

        HistoryManager.showNotification(

            message,

            type

        );

    }

}


/* 34. INITIALIZE PROGRAMMER CALCULATOR */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => ProgrammerCalculator.init()

    );

} else {

    ProgrammerCalculator.init();

}


/* END OF PROGRAMMER.JS */
