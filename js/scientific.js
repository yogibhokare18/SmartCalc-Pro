
/* =========================================
   SMARTCALC PRO - SCIENTIFIC CALCULATOR
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. SCIENTIFIC MATHEMATICS ENGINE */

class ScientificMath {

    /* Convert Degrees to Radians */

    static toRadians(value) {

        return value * Math.PI / 180;

    }


    /* Convert Radians to Degrees */

    static toDegrees(value) {

        return value * 180 / Math.PI;

    }


    /* Convert Input Angle */

    static inputAngle(value, mode) {

        return mode === "DEG"
            ? this.toRadians(value)
            : value;

    }


    /* Convert Output Angle */

    static outputAngle(value, mode) {

        return mode === "DEG"
            ? this.toDegrees(value)
            : value;

    }


    /* 02. FACTORIAL */

    static factorial(number) {

        if (
            !Number.isInteger(number) ||
            number < 0 ||
            number > 170
        ) {

            throw new Error(
                "Factorial requires an integer from 0 to 170."
            );

        }

        let result = 1;

        for (let i = 2; i <= number; i++) {

            result *= i;

        }

        return result;

    }


    /* 03. PERMUTATION */

    static permutation(n, r) {

        this.validateNR(n, r);

        let result = 1;

        for (let i = 0; i < r; i++) {

            result *= n - i;

        }

        return result;

    }


    /* 04. COMBINATION */

    static combination(n, r) {

        this.validateNR(n, r);

        r = Math.min(r, n - r);

        let result = 1;

        for (let i = 1; i <= r; i++) {

            result *= (n - r + i) / i;

        }

        return Math.round(result);

    }


    /* Validate n and r */

    static validateNR(n, r) {

        if (
            !Number.isInteger(n) ||
            !Number.isInteger(r) ||
            n < 0 ||
            r < 0 ||
            r > n ||
            n > 170
        ) {

            throw new Error(
                "Requires integers with 0 <= r <= n <= 170."
            );

        }

    }


    /* 05. SCIENTIFIC FUNCTIONS */

    static apply(name, args, mode = "DEG") {

        const x = args[0];

        const y = args[1];

        const binaryFunctions = [
            "pow",
            "mod",
            "nCr",
            "nPr"
        ];

        const expectedArguments =
            binaryFunctions.includes(name)
                ? 2
                : 1;

        if (args.length !== expectedArguments) {

            throw new Error(
                "Incorrect number of arguments."
            );

        }

        let result;


        switch (name) {

            /* Trigonometric Functions */

            case "sin":

                result = Math.sin(
                    this.inputAngle(x, mode)
                );

                break;


            case "cos":

                result = Math.cos(
                    this.inputAngle(x, mode)
                );

                break;


            case "tan":

                const angle =
                    this.inputAngle(x, mode);

                if (
                    Math.abs(Math.cos(angle)) < 1e-12
                ) {

                    throw new Error(
                        "Tangent is undefined."
                    );

                }

                result = Math.tan(angle);

                break;


            /* Inverse Trigonometry */

            case "asin":

                result = this.outputAngle(
                    Math.asin(x),
                    mode
                );

                break;


            case "acos":

                result = this.outputAngle(
                    Math.acos(x),
                    mode
                );

                break;


            case "atan":

                result = this.outputAngle(
                    Math.atan(x),
                    mode
                );

                break;


            /* Hyperbolic Functions */

            case "sinh":

                result = Math.sinh(x);

                break;


            case "cosh":

                result = Math.cosh(x);

                break;


            case "tanh":

                result = Math.tanh(x);

                break;


            /* Logarithmic Functions */

            case "log":

                result = Math.log10(x);

                break;


            case "ln":

                result = Math.log(x);

                break;


            /* Roots */

            case "sqrt":

                result = Math.sqrt(x);

                break;


            case "cbrt":

                result = Math.cbrt(x);

                break;


            /* Powers */

            case "square":

                result = x ** 2;

                break;


            case "cube":

                result = x ** 3;

                break;


            case "pow":

                result = x ** y;

                break;


            case "pow10":

                result = 10 ** x;

                break;


            case "exp":

                result = Math.exp(x);

                break;


            /* Factorial */

            case "fact":

                result = this.factorial(x);

                break;


            /* Reciprocal */

            case "reciprocal":

                if (x === 0) {

                    throw new Error(
                        "Cannot divide by zero."
                    );

                }

                result = 1 / x;

                break;


            /* Absolute Value */

            case "abs":

                result = Math.abs(x);

                break;


            /* Modulo */

            case "mod":

                if (y === 0) {

                    throw new Error(
                        "Cannot divide by zero."
                    );

                }

                result = x % y;

                break;


            /* Permutation */

            case "nPr":

                result = this.permutation(x, y);

                break;


            /* Combination */

            case "nCr":

                result = this.combination(x, y);

                break;


            /* Rounding */

            case "floor":

                result = Math.floor(x);

                break;


            case "ceil":

                result = Math.ceil(x);

                break;


            case "round":

                result = Math.round(x);

                break;


            default:

                throw new Error(
                    "Unknown scientific function."
                );

        }


        if (!Number.isFinite(result)) {

            throw new Error(
                "Math domain error or result overflow."
            );

        }


        // Remove common trigonometric rounding errors

        if (
            ["sin", "cos", "tan"].includes(name) &&
            Math.abs(result) < 1e-15
        ) {

            result = 0;

        }

        return result;

    }

}


/* 06. ADVANCED SCIENTIFIC EXPRESSION PARSER */

class ScientificParser extends MathParser {

    constructor(expression, mode = "DEG", ans = 0) {

        super(expression);

        this.mode = mode;

        this.ans = ans;

    }


    /* Unary Operators */

    parseUnary() {

        if (this.peek() === "+") {

            this.consume();

            return this.parseUnary();

        }

        if (this.peek() === "-") {

            this.consume();

            return -this.parseUnary();

        }

        return this.parsePower();

    }


    /* Exponentiation */

    parsePower() {

        let value = this.parsePostfix();

        if (this.peek() === "^") {

            this.consume();

            value = value ** this.parseUnary();

        }

        return value;

    }


    /* Factorial and Percentage */

    parsePostfix() {

        let value = this.parsePrimary();

        while (
            this.peek() === "!" ||
            this.peek() === "%"
        ) {

            const operator = this.consume();

            if (operator === "!") {

                value =
                    ScientificMath.factorial(value);

            } else {

                value /= 100;

            }

        }

        return value;

    }


    /* Functions, Constants and Numbers */

    parsePrimary() {

        const remaining = this.expression.slice(
            this.position
        );


        if (this.peek() === "π") {

            this.consume();

            return Math.PI;

        }


        const identifier = remaining.match(
            /^[a-zA-Z][a-zA-Z0-9]*/
        );


        if (!identifier) {

            return super.parsePrimary();

        }


        const name = identifier[0];

        this.position += name.length;


        /* Mathematical Constants */

        if (name === "pi") {

            return Math.PI;

        }

        if (name === "e") {

            return Math.E;

        }

        if (name === "Ans") {

            return this.ans;

        }


        /* Random Number */

        if (name === "Rand") {

            return Math.random();

        }


        /* Function Arguments */

        if (this.peek() !== "(") {

            throw new Error(
                "Expected opening bracket."
            );

        }

        this.consume();

        const args = [];


        if (this.peek() !== ")") {

            args.push(this.parseExpression());

            while (this.peek() === ",") {

                this.consume();

                args.push(this.parseExpression());

            }

        }


        if (this.peek() !== ")") {

            throw new Error(
                "Missing closing bracket."
            );

        }

        this.consume();


        return ScientificMath.apply(

            name,

            args,

            this.mode

        );

    }


    /* Evaluate Scientific Expression */

    static evaluate(expression, mode = "DEG", ans = 0) {

        const parser = new ScientificParser(

            expression,

            mode,

            ans

        );

        return parser.parse();

    }

}


/* 07. SCIENTIFIC CALCULATOR INTERFACE */

class ScientificCalculator {

    static container = null;

    static display = null;

    static expressionDisplay = null;

    static expression = "";

    static answer = 0;

    static angleMode = "DEG";

    static justCalculated = false;

    static initialized = false;


    /* 08. INITIALIZATION */

    static init() {

        if (this.initialized) {

            return;

        }

        this.container = document.getElementById(
            "scientific-container"
        );

        if (!this.container) {

            return;

        }

        this.initialized = true;

        this.angleMode = AngleStorage.getAngleMode();

        this.render();

        this.bindEvents();

        this.updateDisplay();

        console.log(
            "SmartCalc Pro Scientific Calculator Initialized"
        );

    }


    /* 09. GENERATE SCIENTIFIC UI */

    static render() {

        this.container.innerHTML = `

            <div class="scientific-toolbar">

                <div class="angle-switch">

                    <button data-angle="DEG">
                        DEG
                    </button>

                    <button data-angle="RAD">
                        RAD
                    </button>

                </div>

                <span id="scientific-angle-label">
                    Degree Mode
                </span>

            </div>


            <div class="display-container">

                <div class="expression"
                     id="scientific-expression">
                </div>

                <input type="text"
                       id="scientific-display"
                       aria-label="Scientific expression"
                       autocomplete="off"
                       spellcheck="false"
                       value="0">

                <button id="scientific-copy"
                        class="scientific-copy"
                        aria-label="Copy scientific result">

                    <i class="fa-solid fa-copy"></i>

                </button>

            </div>


            <div class="scientific-buttons"
                 id="scientific-buttons">
            </div>

        `;


        this.display = document.getElementById(
            "scientific-display"
        );

        this.expressionDisplay =
            document.getElementById(
                "scientific-expression"
            );


        const buttons = [

            ["sin", "sin("],
            ["cos", "cos("],
            ["tan", "tan("],
            ["(", "("],
            [")", ")"],

            ["sin⁻¹", "asin("],
            ["cos⁻¹", "acos("],
            ["tan⁻¹", "atan("],
            ["π", "π"],
            ["e", "e"],

            ["sinh", "sinh("],
            ["cosh", "cosh("],
            ["tanh", "tanh("],
            ["log", "log("],
            ["ln", "ln("],

            ["√x", "sqrt("],
            ["∛x", "cbrt("],
            ["x²", "^2"],
            ["x³", "^3"],
            ["xʸ", "^"],

            ["10ˣ", "pow10("],
            ["eˣ", "exp("],
            ["x!", "!"],
            ["1/x", "reciprocal("],
            ["abs", "abs("],

            ["nCr", "nCr("],
            ["nPr", "nPr("],
            ["mod", "mod("],
            ["Rand", "Rand"],
            ["Ans", "Ans"],

            ["AC", "clear", "danger"],
            ["DEL", "delete", "utility"],
            ["%", "%", "utility"],
            [",", ",", "utility"],
            ["÷", "/", "operator"],

            ["7", "7", "number"],
            ["8", "8", "number"],
            ["9", "9", "number"],
            ["×", "*", "operator"],
            ["floor", "floor("],

            ["4", "4", "number"],
            ["5", "5", "number"],
            ["6", "6", "number"],
            ["−", "-", "operator"],
            ["ceil", "ceil("],

            ["1", "1", "number"],
            ["2", "2", "number"],
            ["3", "3", "number"],
            ["+", "+", "operator"],
            ["round", "round("],

            ["+/−", "sign", "utility"],
            ["0", "0", "number"],
            [".", ".", "number"],
            ["=", "calculate", "equal"]

        ];


        const grid = document.getElementById(
            "scientific-buttons"
        );


        buttons.forEach(([label, value, type]) => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.textContent = label;

            button.dataset.scientific = value;

            button.className =
                type || "scientific-function";

            grid.appendChild(button);

        });


        this.updateAngleMode();

    }


    /* 10. EVENT LISTENERS */

    static bindEvents() {

        this.container.addEventListener(
            "click",
            event => {

                const button =
                    event.target.closest("button");

                if (!button) {

                    return;

                }

                if (button.dataset.angle) {

                    this.setAngleMode(
                        button.dataset.angle
                    );

                    return;

                }

                const value =
                    button.dataset.scientific;

                if (value !== undefined) {

                    this.handleButton(value);

                }

            }
        );


        this.display.addEventListener(
            "input",
            event => {

                this.expression =
                    event.target.value.slice(0, 500);

                this.justCalculated = false;

                this.expressionDisplay.textContent = "";

            }
        );


        this.display.addEventListener(
            "keydown",
            event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                    this.calculate();

                }

                if (event.key === "Escape") {

                    this.clear();

                }

            }
        );


        document.getElementById(
            "scientific-copy"
        )?.addEventListener("click", () => {

            this.copyResult();

        });

    }


    /* 11. HANDLE BUTTON ACTIONS */

    static handleButton(value) {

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


            case "sign":

                this.toggleSign();

                break;


            default:

                this.append(value);

        }

    }


    /* 12. APPEND EXPRESSION */

    static append(value) {

        const continuation =

            /^[+\-*/^!%]/.test(value);


        if (this.justCalculated) {

            if (!continuation) {

                this.expression = "";

                this.expressionDisplay.textContent = "";

            }

            this.justCalculated = false;

        }


        if (
            this.expression.length + value.length > 500
        ) {

            this.notify(
                "Expression is too long.",
                "error"
            );

            return;

        }


        if (
            this.expression === "0" &&
            /^\d$/.test(value)
        ) {

            this.expression = value;

        } else {

            this.expression += value;

        }

        this.updateDisplay();

    }


    /* 13. CALCULATE SCIENTIFIC RESULT */

    static calculate() {

        if (
            !this.expression ||
            this.justCalculated
        ) {

            return;

        }


        const original = this.expression;


        try {

            const result = ScientificParser.evaluate(

                original,

                this.angleMode,

                this.answer

            );


            const formatted =
                Calculator.formatResult(result);


            this.answer = result;

            this.expression = formatted;

            this.justCalculated = true;


            this.expressionDisplay.textContent =

                original + " =";


            this.updateDisplay();


            HistoryManager.add(

                original + " [" + this.angleMode + "]",

                formatted

            );

            return formatted;


        } catch (error) {

            this.handleError(error.message);

            return null;

        }

    }


    /* 14. UPDATE DISPLAY */

    static updateDisplay() {

        if (!this.display) {

            return;

        }

        this.display.value =
            this.expression || "0";

        this.display.scrollLeft =
            this.display.scrollWidth;

    }


    /* 15. CLEAR CALCULATOR */

    static clear() {

        this.expression = "";

        this.justCalculated = false;

        this.expressionDisplay.textContent = "";

        this.updateDisplay();

    }


    /* 16. DELETE LAST CHARACTER */

    static deleteLast() {

        this.expression =
            this.expression.slice(0, -1);

        this.justCalculated = false;

        this.expressionDisplay.textContent = "";

        this.updateDisplay();

    }


    /* 17. TOGGLE SIGN */

    static toggleSign() {

        if (!this.expression) {

            this.expression = "-";

        } else if (this.expression === "-") {

            this.expression = "";

        } else {

            this.expression =
                "-(" + this.expression + ")";

        }

        this.justCalculated = false;

        this.updateDisplay();

    }


    /* 18. DEGREE / RADIAN MODE */

    static setAngleMode(mode) {

        if (!["DEG", "RAD"].includes(mode)) {

            return;

        }

        this.angleMode = mode;

        AngleStorage.saveAngleMode(mode);

        this.updateAngleMode();

    }


    static updateAngleMode() {

        this.container.querySelectorAll(
            "[data-angle]"
        ).forEach(button => {

            const active =
                button.dataset.angle === this.angleMode;

            button.classList.toggle(
                "active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });


        const label = document.getElementById(
            "scientific-angle-label"
        );


        if (label) {

            label.textContent =
                this.angleMode === "DEG"

                    ? "Degree Mode"

                    : "Radian Mode";

        }

    }


    /* 19. COPY RESULT */

    static async copyResult() {

        try {

            const result =
                ScientificParser.evaluate(

                    this.expression || "0",

                    this.angleMode,

                    this.answer

                );


            await navigator.clipboard.writeText(

                Calculator.formatResult(result)

            );


            this.notify(
                "Result copied to clipboard."
            );


        } catch (error) {

            this.notify(
                "Unable to copy result.",
                "error"
            );

        }

    }


    /* 20. ERROR HANDLING */

    static handleError(message) {

        this.expression = "";

        this.justCalculated = false;

        this.display.value = "Error";

        this.expressionDisplay.textContent =
            message;

        this.notify(message, "error");

    }


    /* 21. NOTIFICATIONS */

    static notify(message, type = "success") {

        HistoryManager.showNotification(

            message,

            type

        );

    }

}


/* 22. INITIALIZE SCIENTIFIC CALCULATOR */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => ScientificCalculator.init()

    );

} else {

    ScientificCalculator.init();

}


/* END OF SCIENTIFIC.JS */
