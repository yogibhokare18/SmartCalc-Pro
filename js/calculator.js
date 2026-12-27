
/* =========================================
   SMARTCALC PRO - CALCULATOR ENGINE
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. SAFE MATHEMATICAL EXPRESSION PARSER */

class MathParser {

    constructor(expression) {

        this.expression = String(expression)
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/−/g, "-")
            .replace(/\s+/g, "");

        this.position = 0;
    }


    /* Parse Complete Expression */

    parse() {

        if (
            !this.expression ||
            this.expression.length > 500
        ) {
            throw new Error("Invalid expression");
        }

        const result = this.parseExpression();

        if (this.position !== this.expression.length) {

            throw new Error("Invalid expression");

        }

        if (!Number.isFinite(result)) {

            throw new Error("Invalid result");

        }

        return result;
    }


    /* Current Character */

    peek() {

        return this.expression[this.position];
    }


    /* Consume Character */

    consume() {

        return this.expression[this.position++];
    }


    /* Addition and Subtraction */

    parseExpression() {

        let value = this.parseTerm();

        while (true) {

            const operator = this.peek();

            if (operator === "+") {

                this.consume();

                value += this.parseTerm();

            } else if (operator === "-") {

                this.consume();

                value -= this.parseTerm();

            } else {

                break;

            }
        }

        return value;
    }


    /* Multiplication and Division */

    parseTerm() {

        let value = this.parseUnary();

        while (true) {

            const operator = this.peek();

            if (operator === "*") {

                this.consume();

                value *= this.parseUnary();

            } else if (operator === "/") {

                this.consume();

                const divisor = this.parseUnary();

                if (divisor === 0) {

                    throw new Error(
                        "Cannot divide by zero"
                    );

                }

                value /= divisor;

            } else {

                break;

            }
        }

        return value;
    }


    /* Positive and Negative Numbers */

    parseUnary() {

        if (this.peek() === "+") {

            this.consume();

            return this.parseUnary();
        }

        if (this.peek() === "-") {

            this.consume();

            return -this.parseUnary();
        }

        return this.parsePostfix();
    }


    /* Percentage */

    parsePostfix() {

        let value = this.parsePrimary();

        while (this.peek() === "%") {

            this.consume();

            value /= 100;
        }

        return value;
    }


    /* Parentheses and Numbers */

    parsePrimary() {

        if (this.peek() === "(") {

            this.consume();

            const value = this.parseExpression();

            if (this.peek() !== ")") {

                throw new Error(
                    "Missing closing bracket"
                );

            }

            this.consume();

            return value;
        }

        return this.parseNumber();
    }


    /* Parse Decimal Number */

    parseNumber() {

        const remaining = this.expression.slice(
            this.position
        );

        const match = remaining.match(
            /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/
        );

        if (!match) {

            throw new Error("Invalid number");

        }

        this.position += match[0].length;

        const number = Number(match[0]);

        if (!Number.isFinite(number)) {

            throw new Error("Invalid number");

        }

        return number;
    }


    /* Static Evaluation Method */

    static evaluate(expression) {

        const parser = new MathParser(expression);

        return parser.parse();
    }

}


/* 02. STANDARD CALCULATOR CLASS */

class Calculator {

    static display = null;

    static expressionDisplay = null;

    static expression = "";

    static justCalculated = false;

    static initialized = false;


    /* 03. INITIALIZE CALCULATOR */

    static init() {

        if (this.initialized) {
            return;
        }

        this.display =
            document.getElementById("display");

        this.expressionDisplay =
            document.getElementById("expression");

        if (!this.display) {
            return;
        }

        this.initialized = true;

        this.bindEvents();

        this.updateDisplay();

        console.log(
            "SmartCalc Pro Calculator Initialized"
        );
    }


    /* 04. BUTTON EVENT LISTENERS */

    static bindEvents() {

        const standardPanel =
            document.getElementById("standard");

        if (!standardPanel) {
            return;
        }


        // Calculator Buttons

        standardPanel.querySelectorAll(
            ".calculator-buttons button"
        ).forEach(button => {

            button.addEventListener("click", () => {

                const value = button.dataset.value;

                const action = button.dataset.action;

                if (value !== undefined) {

                    this.append(value);

                } else if (action) {

                    this.handleAction(action);

                }

            });

        });


        // Memory Buttons

        standardPanel.querySelectorAll(
            "[data-memory]"
        ).forEach(button => {

            button.addEventListener("click", () => {

                this.handleMemory(
                    button.dataset.memory
                );

            });

        });


        // Copy Result Button

        document.getElementById(
            "copy-result"
        )?.addEventListener("click", () => {

            this.copyResult();

        });


        // Restore Result from History

        document.addEventListener(
            "smartcalc:reuse-result",
            event => {

                this.setResult(
                    event.detail.result
                );

            }
        );
    }


    /* 05. APPEND NUMBERS AND OPERATORS */

    static append(value) {

        value = String(value)
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/−/g, "-");

        const operators = ["+", "-", "*", "/"];

        const isOperator = operators.includes(value);


        // Accept Only Supported Characters

        if (!/^[0-9.+\-*/()%]$/.test(value)) {

            return;
        }


        // Start New Calculation After Result

        if (this.justCalculated) {

            if (!isOperator && value !== "%") {

                this.expression = "";

                this.setExpressionDisplay("");

            }

            this.justCalculated = false;
        }


        // Limit Expression Length

        if (this.expression.length >= 500) {

            this.notify(
                "Expression is too long.",
                "error"
            );

            return;
        }


        // Handle Operators

        if (isOperator) {

            if (!this.expression) {

                if (value === "-") {

                    this.expression = "-";

                } else {

                    this.expression = "0" + value;

                }

                this.updateDisplay();

                return;
            }

            const lastCharacter =
                this.expression.slice(-1);

            if (operators.includes(lastCharacter)) {

                if (this.expression === "-") {

                    return;

                }

                this.expression =
                    this.expression.slice(0, -1)
                    + value;

            } else {

                this.expression += value;

            }

            this.updateDisplay();

            return;
        }


        // Prevent Multiple Decimal Points

        if (value === ".") {

            const currentNumber =
                this.expression.split(
                    /[+\-*/()%]/
                ).pop();

            if (currentNumber.includes(".")) {

                return;
            }

            if (!currentNumber) {

                this.expression += "0";

            }
        }


        // Remove Unnecessary Leading Zero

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


    /* 06. HANDLE BUTTON ACTIONS */

    static handleAction(action) {

        switch (action) {

            case "clear":

                this.clear();

                break;


            case "delete":

                this.deleteLast();

                break;


            case "calculate":

                this.calculate();

                break;


            case "percent":

                this.percentage();

                break;


            case "sign":

                this.toggleSign();

                break;


            default:

                console.warn(
                    "Unknown action:",
                    action
                );
        }
    }


    /* 07. UPDATE CALCULATOR DISPLAY */

    static updateDisplay() {

        if (!this.display) {
            return;
        }

        this.display.value = this.expression

            ? this.formatExpression(
                this.expression
            )

            : "0";

        this.display.scrollLeft =
            this.display.scrollWidth;
    }


    /* Format Mathematical Symbols */

    static formatExpression(expression) {

        return String(expression)
            .replace(/\*/g, "×")
            .replace(/\//g, "÷")
            .replace(/-/g, "−");
    }


    /* Update Previous Expression */

    static setExpressionDisplay(value) {

        if (this.expressionDisplay) {

            this.expressionDisplay.textContent =
                value;

        }
    }


    /* 08. CLEAR CALCULATOR */

    static clear() {

        this.expression = "";

        this.justCalculated = false;

        this.setExpressionDisplay("");

        this.updateDisplay();
    }


    /* 09. DELETE LAST CHARACTER */

    static deleteLast() {

        if (this.display?.value === "Error") {

            this.clear();

            return;
        }

        this.expression =
            this.expression.slice(0, -1);

        this.justCalculated = false;

        this.setExpressionDisplay("");

        this.updateDisplay();
    }


    /* 10. CALCULATE RESULT */

    static calculate() {

        if (!this.expression) {
            return;
        }

        if (this.justCalculated) {
            return;
        }

        const originalExpression =
            this.expression;

        try {

            const result = MathParser.evaluate(
                originalExpression
            );

            const formattedResult =
                this.formatResult(result);


            this.setExpressionDisplay(

                this.formatExpression(
                    originalExpression
                ) + " ="

            );


            this.expression = formattedResult;

            this.justCalculated = true;

            this.updateDisplay();


            // Save Calculation History

            HistoryManager.add(

                this.formatExpression(
                    originalExpression
                ),

                formattedResult

            );

            return formattedResult;

        } catch (error) {

            this.handleError(error.message);

            return null;
        }
    }


    /* 11. FLOATING POINT PRECISION */

    static formatResult(result) {

        if (!Number.isFinite(result)) {

            throw new Error("Invalid result");

        }

        const settings =
            SettingsStorage.getSettings();

        const precision =
            settings.decimalPrecision;

        const rounded = Number(
            result.toPrecision(precision)
        );

        return String(rounded);
    }


    /* 12. PERCENTAGE CALCULATION */

    static percentage() {

        if (!this.expression) {

            return;

        }

        try {

            const original = this.expression;

            const result =
                MathParser.evaluate(original) / 100;

            this.expression =
                this.formatResult(result);

            this.justCalculated = true;

            this.setExpressionDisplay(

                this.formatExpression(original)
                + " ÷ 100 ="

            );

            this.updateDisplay();

            HistoryManager.add(

                "(" +
                this.formatExpression(original) +
                ") ÷ 100",

                this.expression

            );

        } catch (error) {

            this.handleError(error.message);

        }
    }


    /* 13. POSITIVE / NEGATIVE TOGGLE */

    static toggleSign() {

        if (!this.expression) {

            this.expression = "-";

            this.updateDisplay();

            return;
        }

        if (this.expression === "-") {

            this.clear();

            return;
        }

        try {

            const result = MathParser.evaluate(
                this.expression
            );

            this.expression =
                this.formatResult(-result);

            this.justCalculated = false;

            this.setExpressionDisplay("");

            this.updateDisplay();

        } catch (error) {

            this.handleError(error.message);

        }
    }


    /* 14. GET CURRENT VALUE */

    static getCurrentValue() {

        if (!this.expression) {

            return 0;

        }

        return MathParser.evaluate(
            this.expression
        );
    }


    /* 15. MEMORY FUNCTIONS */

    static handleMemory(action) {

        try {

            action = String(action)
                .toUpperCase()
                .replace(/−/g, "-");

            let saved;


            switch (action) {

                // Memory Clear

                case "MC":

                    saved = MemoryStorage.clearMemory();

                    if (saved) {

                        this.notify("Memory cleared.");

                    }

                    break;


                // Memory Recall

                case "MR":

                    this.setResult(
                        MemoryStorage.getMemory()
                    );

                    this.notify("Memory recalled.");

                    return;


                // Memory Add

                case "M+":

                    saved = MemoryStorage.addMemory(
                        this.getCurrentValue()
                    );

                    if (saved) {

                        this.notify(
                            "Value added to memory."
                        );

                    }

                    break;


                // Memory Subtract

                case "M-":

                    saved = MemoryStorage.subtractMemory(
                        this.getCurrentValue()
                    );

                    if (saved) {

                        this.notify(
                            "Value subtracted from memory."
                        );

                    }

                    break;


                // Memory Store

                case "MS":

                    saved = MemoryStorage.saveMemory(
                        this.getCurrentValue()
                    );

                    if (saved) {

                        this.notify(
                            "Value stored in memory."
                        );

                    }

                    break;


                default:

                    return;
            }


            if (saved === false) {

                this.notify(
                    "Unable to update memory.",
                    "error"
                );

            }

        } catch (error) {

            this.notify(
                error.message,
                "error"
            );

        }
    }


    /* 16. SET CALCULATOR RESULT */

    static setResult(value) {

        const number = Number(value);

        if (
            String(value).trim() === "" ||
            !Number.isFinite(number)
        ) {

            this.notify(
                "Invalid result.",
                "error"
            );

            return;
        }

        this.expression =
            this.formatResult(number);

        this.justCalculated = true;

        this.setExpressionDisplay("");

        this.updateDisplay();
    }


    /* 17. COPY RESULT */

    static async copyResult() {

        try {

            const result = this.formatResult(
                this.getCurrentValue()
            );

            await navigator.clipboard.writeText(
                result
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


    /* 18. ERROR HANDLING */

    static handleError(message) {

        this.expression = "";

        this.justCalculated = false;

        if (this.display) {

            this.display.value = "Error";

        }

        this.setExpressionDisplay(message);

        this.notify(message, "error");
    }


    /* 19. NOTIFICATION SYSTEM */

    static notify(message, type = "success") {

        HistoryManager.showNotification(
            message,
            type
        );
    }

}


/* 20. INITIALIZE CALCULATOR */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => Calculator.init()
    );

} else {

    Calculator.init();

}


/* END OF CALCULATOR.JS */
