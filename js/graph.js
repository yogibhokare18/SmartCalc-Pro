
/* =========================================
   SMARTCALC PRO - GRAPHING CALCULATOR
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. GRAPH CONFIGURATION */

const GRAPH_CONFIG = Object.freeze({

    MAX_FUNCTIONS: 5,

    DEFAULT_SCALE: 40,

    MIN_SCALE: 5,

    MAX_SCALE: 500,

    MAX_EXPRESSION_LENGTH: 200,

    COLORS: [
        "#8b5cf6",
        "#3b82f6",
        "#22c55e",
        "#f59e0b",
        "#ec4899"
    ]

});


/* 02. PREDEFINED GRAPH FUNCTIONS */

const GRAPH_PRESETS = [

    { name: "Linear", expression: "x" },

    { name: "Quadratic", expression: "x^2" },

    { name: "Cubic", expression: "x^3" },

    { name: "Sine", expression: "sin(x)" },

    { name: "Cosine", expression: "cos(x)" },

    { name: "Tangent", expression: "tan(x)" },

    { name: "Exponential", expression: "exp(x)" },

    { name: "Logarithmic", expression: "log(x)" },

    { name: "Square Root", expression: "sqrt(x)" },

    { name: "Absolute", expression: "abs(x)" },

    { name: "Reciprocal", expression: "1/x" }

];


/* 03. SAFE MATHEMATICAL EXPRESSION PARSER */

class GraphMath {

    static functions = Object.freeze({

        sin: Math.sin,

        cos: Math.cos,

        tan: Math.tan,

        asin: Math.asin,

        acos: Math.acos,

        atan: Math.atan,

        sqrt: Math.sqrt,

        abs: Math.abs,

        log: Math.log10,

        ln: Math.log,

        exp: Math.exp,

        floor: Math.floor,

        ceil: Math.ceil,

        round: Math.round

    });


    /* 04. TOKENIZE EXPRESSION */

    static tokenize(expression) {

        const source = String(expression)

            .toLowerCase()

            .replace(/^\s*y\s*=\s*/, "")

            .replace(/π/g, "pi")

            .replace(/×/g, "*")

            .replace(/÷/g, "/")

            .replace(/−/g, "-")

            .replace(/²/g, "^2")

            .replace(/³/g, "^3");

        if (
            source.length >
            GRAPH_CONFIG.MAX_EXPRESSION_LENGTH
        ) {

            throw new Error("Expression is too long.");

        }

        const tokens = [];

        const pattern =
            /\s+|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[+\-*/^()]/gy;

        let position = 0;

        while (position < source.length) {

            pattern.lastIndex = position;

            const match = pattern.exec(source);

            if (!match) {

                throw new Error(
                    "Invalid character at position " +
                    (position + 1)
                );

            }

            if (match[0].trim()) {

                tokens.push(match[0]);

            }

            position = pattern.lastIndex;

        }

        if (!tokens.length) {

            throw new Error("Enter an equation.");

        }

        return tokens;

    }


    /* 05. COMPILE MATHEMATICAL EXPRESSION */

    static compile(expression) {

        const tokens = this.tokenize(expression);

        let position = 0;

        const peek = () => tokens[position];

        const consume = () => tokens[position++];


        /* Addition and Subtraction */

        const parseExpression = () => {

            let left = parseTerm();

            while (
                peek() === "+" ||
                peek() === "-"
            ) {

                const operator = consume();

                const right = parseTerm();

                const previous = left;

                left = x => operator === "+"

                    ? previous(x) + right(x)

                    : previous(x) - right(x);

            }

            return left;

        };


        /* Multiplication and Division */

        const parseTerm = () => {

            let left = parseUnary();

            while (
                peek() === "*" ||
                peek() === "/"
            ) {

                const operator = consume();

                const right = parseUnary();

                const previous = left;

                left = x => operator === "*"

                    ? previous(x) * right(x)

                    : previous(x) / right(x);

            }

            return left;

        };


        /* Positive and Negative Signs */

        const parseUnary = () => {

            if (peek() === "+") {

                consume();

                return parseUnary();

            }

            if (peek() === "-") {

                consume();

                const value = parseUnary();

                return x => -value(x);

            }

            return parsePower();

        };


        /* Exponentiation */

        const parsePower = () => {

            const base = parsePrimary();

            if (peek() === "^") {

                consume();

                const exponent = parseUnary();

                return x => Math.pow(

                    base(x),

                    exponent(x)

                );

            }

            return base;

        };


        /* Numbers, Constants and Functions */

        const parsePrimary = () => {

            const token = consume();

            if (token === undefined) {

                throw new Error(
                    "Incomplete expression."
                );

            }


            /* Parentheses */

            if (token === "(") {

                const value = parseExpression();

                if (consume() !== ")") {

                    throw new Error(
                        "Missing closing parenthesis."
                    );

                }

                return value;

            }


            /* Variable */

            if (token === "x") {

                return x => x;

            }


            /* Mathematical Constants */

            if (token === "pi") {

                return () => Math.PI;

            }

            if (token === "e") {

                return () => Math.E;

            }


            /* Numeric Values */

            if (/^(?:\d|\.)/.test(token)) {

                const value = Number(token);

                if (!Number.isFinite(value)) {

                    throw new Error("Invalid number.");

                }

                return () => value;

            }


            /* Mathematical Functions */

            if (
                Object.hasOwn(
                    GraphMath.functions,
                    token
                )
            ) {

                if (consume() !== "(") {

                    throw new Error(
                        "Use parentheses after " + token
                    );

                }

                const argument = parseExpression();

                if (consume() !== ")") {

                    throw new Error(
                        "Missing closing parenthesis."
                    );

                }

                const fn = GraphMath.functions[token];

                return x => fn(argument(x));

            }

            throw new Error(
                "Unsupported token: " + token
            );

        };


        const compiled = parseExpression();

        if (position !== tokens.length) {

            throw new Error(
                "Unexpected token: " + peek()
            );

        }

        return compiled;

    }


    /* 06. EVALUATE FUNCTION */

    static evaluate(expression, x) {

        const compiled = this.compile(expression);

        return compiled(Number(x));

    }

}


/* 07. GRAPH CALCULATOR INTERFACE */

class GraphCalculator {

    static container = null;

    static canvas = null;

    static context = null;

    static functions = [];

    static scale = GRAPH_CONFIG.DEFAULT_SCALE;

    static offsetX = 0;

    static offsetY = 0;

    static width = 0;

    static height = 0;

    static initialized = false;

    static resizeObserver = null;

    static dragging = false;

    static lastPointer = null;


    /* 08. INITIALIZATION */

    static init() {

        if (this.initialized) {

            return;

        }

        this.container = document.getElementById(
            "graph-container"
        );

        if (!this.container) {

            return;

        }

        this.initialized = true;

        this.render();

        this.canvas = document.getElementById(
            "graph-canvas"
        );

        this.context = this.canvas.getContext("2d");

        if (!this.context) {

            this.showError(
                "Canvas is not supported by this browser."
            );

            return;

        }

        this.bindEvents();

        this.addFunction("x^2");

        this.resizeCanvas();

        if ("ResizeObserver" in window) {

            this.resizeObserver = new ResizeObserver(

                () => this.resizeCanvas()

            );

            this.resizeObserver.observe(this.canvas);

        } else {

            window.addEventListener(

                "resize",

                () => this.resizeCanvas()

            );

        }

        console.log(
            "SmartCalc Pro Graph Calculator Initialized"
        );

    }


    /* 09. GENERATE GRAPH INTERFACE */

    static render() {

        this.container.innerHTML = `

            <div class="graph-intro">

                <p>
                    Visualize mathematical functions
                    using an interactive graph.
                </p>

            </div>

            <div class="graph-input-group">

                <label for="graph-expression">
                    Enter Function
                </label>

                <div class="graph-input-row">

                    <span class="graph-prefix">y =</span>

                    <input
                        type="text"
                        id="graph-expression"
                        value="x^2"
                        maxlength="200"
                        autocomplete="off"
                        spellcheck="false"
                        placeholder="Example: sin(x)">

                    <button
                        id="graph-add"
                        class="primary-btn">

                        <i class="fa-solid fa-plus"></i>

                        Plot

                    </button>

                </div>

                <p class="graph-hint">

                    Use * for multiplication and ^
                    for powers. Angles are in radians.

                </p>

            </div>


            <div id="graph-error"
                 class="graph-error"
                 role="status">
            </div>


            <div class="graph-presets-section">

                <h4>Quick Functions</h4>

                <div id="graph-presets"
                     class="graph-presets">
                </div>

            </div>


            <div class="graph-functions-section">

                <h4>Active Functions</h4>

                <div id="graph-function-list"></div>

            </div>


            <div class="graph-toolbar">

                <button id="graph-zoom-in"
                        title="Zoom in"
                        aria-label="Zoom in">

                    <i class="fa-solid fa-magnifying-glass-plus"></i>

                </button>

                <button id="graph-zoom-out"
                        title="Zoom out"
                        aria-label="Zoom out">

                    <i class="fa-solid fa-magnifying-glass-minus"></i>

                </button>

                <button id="graph-reset"
                        title="Reset view"
                        aria-label="Reset view">

                    <i class="fa-solid fa-crosshairs"></i>

                </button>

                <button id="graph-download"
                        title="Export graph as PNG"
                        aria-label="Export graph as PNG">

                    <i class="fa-solid fa-download"></i>

                </button>

                <button id="graph-clear"
                        title="Clear functions"
                        aria-label="Clear functions">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </div>


            <div class="graph-canvas-wrapper">

                <canvas id="graph-canvas"
                        aria-label="Mathematical function graph">

                    Your browser does not support Canvas.

                </canvas>

            </div>


            <div class="graph-information">

                <span id="graph-coordinates">
                    X: 0 | Y: 0
                </span>

                <span id="graph-scale">
                    Zoom: 100%
                </span>

            </div>


            <div class="graph-evaluation">

                <h4>Evaluate Function</h4>

                <label for="graph-x-value">
                    Enter X Value
                </label>

                <input type="number"
                       id="graph-x-value"
                       value="2"
                       step="any">

                <button id="graph-evaluate"
                        class="primary-btn">

                    Calculate Y

                </button>

                <div id="graph-evaluation-result"
                     aria-live="polite">
                </div>

            </div>


            <div class="graph-help">

                <h4>Supported Expressions</h4>

                <p>
                    +, -, *, /, ^, parentheses,
                    sin(x), cos(x), tan(x), sqrt(x),
                    abs(x), log(x), ln(x), exp(x),
                    pi and e.
                </p>

                <p>
                    Drag the graph to move its position.
                    Use zoom buttons or the mouse wheel
                    to change the scale.
                </p>

            </div>

        `;

        this.renderPresets();

    }


    /* 10. RENDER QUICK FUNCTIONS */

    static renderPresets() {

        const container = document.getElementById(
            "graph-presets"
        );

        GRAPH_PRESETS.forEach(preset => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "graph-preset-btn";

            button.textContent = preset.name;

            button.dataset.expression =
                preset.expression;

            container.appendChild(button);

        });

    }


    /* 11. EVENT LISTENERS */

    static bindEvents() {

        const input = document.getElementById(
            "graph-expression"
        );

        document.getElementById("graph-add")

            .addEventListener("click", () => {

                this.addFunction(input.value);

            });

        input.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                event.preventDefault();

                this.addFunction(input.value);

            }

        });

        document.getElementById("graph-presets")

            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-expression]"
                );

                if (!button) {

                    return;

                }

                input.value = button.dataset.expression;

                this.addFunction(input.value);

            });

        document.getElementById("graph-zoom-in")

            .addEventListener(

                "click",

                () => this.zoom(1.25)

            );

        document.getElementById("graph-zoom-out")

            .addEventListener(

                "click",

                () => this.zoom(0.8)

            );

        document.getElementById("graph-reset")

            .addEventListener(

                "click",

                () => this.resetView()

            );

        document.getElementById("graph-clear")

            .addEventListener(

                "click",

                () => this.clearFunctions()

            );

        document.getElementById("graph-download")

            .addEventListener(

                "click",

                () => this.downloadGraph()

            );

        document.getElementById("graph-evaluate")

            .addEventListener(

                "click",

                () => this.evaluateFunctions()

            );


        /* Mouse Wheel Zoom */

        this.canvas.addEventListener(

            "wheel",

            event => {

                event.preventDefault();

                this.zoom(

                    event.deltaY < 0 ? 1.1 : 0.9

                );

            },

            { passive: false }

        );


        /* Mouse and Touch Panning */

        this.canvas.addEventListener(

            "pointerdown",

            event => {

                if (event.button !== 0) {

                    return;

                }

                this.dragging = true;

                this.lastPointer = {

                    x: event.clientX,

                    y: event.clientY

                };

                this.canvas.setPointerCapture(
                    event.pointerId
                );

                this.canvas.classList.add("dragging");

            }

        );

        this.canvas.addEventListener(

            "pointermove",

            event => {

                if (this.dragging && this.lastPointer) {

                    this.offsetX +=

                        event.clientX - this.lastPointer.x;

                    this.offsetY +=

                        event.clientY - this.lastPointer.y;

                    this.lastPointer = {

                        x: event.clientX,

                        y: event.clientY

                    };

                    this.draw();

                }

                this.updateCoordinates(event);

            }

        );

        const stopDragging = () => {

            this.dragging = false;

            this.lastPointer = null;

            this.canvas.classList.remove("dragging");

        };

        this.canvas.addEventListener(
            "pointerup",
            stopDragging
        );

        this.canvas.addEventListener(
            "pointercancel",
            stopDragging
        );

        this.canvas.addEventListener(
            "lostpointercapture",
            stopDragging
        );


        /* Theme Change Integration */

        document.addEventListener(

            "smartcalc:theme-changed",

            () => this.draw()

        );

    }


    /* 12. ADD MATHEMATICAL FUNCTION */

    static addFunction(expression) {

        expression = String(expression).trim()

            .replace(/^y\s*=\s*/i, "");

        this.showError("");

        if (
            this.functions.length >=
            GRAPH_CONFIG.MAX_FUNCTIONS
        ) {

            this.showError(
                "Maximum 5 functions are allowed."
            );

            return false;

        }

        if (
            this.functions.some(
                item => item.expression === expression
            )
        ) {

            this.showError(
                "This function is already plotted."
            );

            return false;

        }

        try {

            const compiled = GraphMath.compile(expression);

            const color = GRAPH_CONFIG.COLORS.find(

                color => !this.functions.some(

                    item => item.color === color

                )

            );

            this.functions.push({

                id: globalThis.crypto?.randomUUID?.()

                    || Date.now() + "-" + Math.random(),

                expression,

                compiled,

                color,

                visible: true

            });

            this.renderFunctionList();

            this.draw();

            return true;

        } catch (error) {

            this.showError(error.message);

            return false;

        }

    }


    /* 13. RENDER ACTIVE FUNCTION LIST */

    static renderFunctionList() {

        const container = document.getElementById(
            "graph-function-list"
        );

        container.replaceChildren();

        if (!this.functions.length) {

            const empty = document.createElement("p");

            empty.className = "graph-empty";

            empty.textContent = "No active functions.";

            container.appendChild(empty);

            return;

        }

        this.functions.forEach(item => {

            const row = document.createElement("div");

            row.className = "graph-function-item";

            const color = document.createElement("span");

            color.className = "graph-color";

            color.style.backgroundColor = item.color;

            const label = document.createElement("span");

            label.className = "graph-function-label";

            label.textContent = "y = " + item.expression;

            const toggle = document.createElement("button");

            toggle.type = "button";

            toggle.setAttribute(

                "aria-label",

                item.visible
                    ? "Hide " + item.expression
                    : "Show " + item.expression

            );

            toggle.innerHTML = item.visible

                ? '<i class="fa-solid fa-eye"></i>'

                : '<i class="fa-solid fa-eye-slash"></i>';

            toggle.addEventListener("click", () => {

                item.visible = !item.visible;

                this.renderFunctionList();

                this.draw();

            });

            const remove = document.createElement("button");

            remove.type = "button";

            remove.setAttribute(

                "aria-label",

                "Remove " + item.expression

            );

            remove.innerHTML =
                '<i class="fa-solid fa-xmark"></i>';

            remove.addEventListener("click", () => {

                this.removeFunction(item.id);

            });

            row.append(color, label, toggle, remove);

            container.appendChild(row);

        });

    }


    /* 14. REMOVE FUNCTION */

    static removeFunction(id) {

        this.functions = this.functions.filter(

            item => item.id !== id

        );

        this.renderFunctionList();

        this.draw();

    }


    /* 15. RESPONSIVE CANVAS */

    static resizeCanvas() {

        if (!this.canvas || !this.context) {

            return;

        }

        const rect = this.canvas.getBoundingClientRect();

        if (rect.width <= 0 || rect.height <= 0) {

            return;

        }

        this.width = rect.width;

        this.height = rect.height;

        const ratio = Math.min(

            window.devicePixelRatio || 1,

            3

        );

        this.canvas.width = Math.round(

            this.width * ratio

        );

        this.canvas.height = Math.round(

            this.height * ratio

        );

        this.context.setTransform(

            ratio, 0, 0, ratio, 0, 0

        );

        this.draw();

    }


    /* 16. GET CURRENT THEME COLORS */

    static getThemeColors() {

        const style = getComputedStyle(document.body);

        return {

            background: style.getPropertyValue(

                "--bg-primary"

            ).trim() || "#0b1120",

            grid: style.getPropertyValue(

                "--border-color"

            ).trim() || "#334155",

            text: style.getPropertyValue(

                "--text-secondary"

            ).trim() || "#94a3b8",

            axis: style.getPropertyValue(

                "--text-primary"

            ).trim() || "#ffffff"

        };

    }


    /* 17. COORDINATE SYSTEM */

    static getOrigin() {

        return {

            x: this.width / 2 + this.offsetX,

            y: this.height / 2 + this.offsetY

        };

    }

    static toCanvasX(x) {

        return this.getOrigin().x + x * this.scale;

    }

    static toCanvasY(y) {

        return this.getOrigin().y - y * this.scale;

    }

    static toMathX(pixel) {

        return (

            pixel - this.getOrigin().x

        ) / this.scale;

    }

    static toMathY(pixel) {

        return (

            this.getOrigin().y - pixel

        ) / this.scale;

    }


    /* 18. DYNAMIC GRID INTERVAL */

    static getGridStep() {

        const target = 65 / this.scale;

        const power = Math.pow(

            10,

            Math.floor(Math.log10(target))

        );

        const normalized = target / power;

        const multiplier =

            normalized <= 1 ? 1 :

            normalized <= 2 ? 2 :

            normalized <= 5 ? 5 : 10;

        return multiplier * power;

    }


    /* 19. DRAW GRAPH */

    static draw() {

        if (
            !this.context ||
            !this.width ||
            !this.height
        ) {

            return;

        }

        const ctx = this.context;

        const colors = this.getThemeColors();

        ctx.clearRect(

            0, 0, this.width, this.height

        );

        ctx.fillStyle = colors.background;

        ctx.fillRect(

            0, 0, this.width, this.height

        );

        this.drawGrid(colors);

        this.drawAxes(colors);

        this.functions.forEach(item => {

            if (item.visible) {

                this.drawFunction(item);

            }

        });

        document.getElementById(

            "graph-scale"

        ).textContent =

            "Zoom: " +

            Math.round(

                this.scale /

                GRAPH_CONFIG.DEFAULT_SCALE * 100

            ) + "%";

    }


    /* 20. DRAW GRAPH GRID */

    static drawGrid(colors) {

        const ctx = this.context;

        const step = this.getGridStep();

        const minX = this.toMathX(0);

        const maxX = this.toMathX(this.width);

        const minY = this.toMathY(this.height);

        const maxY = this.toMathY(0);

        const origin = this.getOrigin();

        ctx.strokeStyle = colors.grid;

        ctx.fillStyle = colors.text;

        ctx.lineWidth = 1;

        ctx.font = "11px monospace";

        ctx.beginPath();


        /* Vertical Grid Lines */

        for (

            let i = Math.ceil(minX / step);

            i <= Math.floor(maxX / step);

            i++

        ) {

            const x = i * step;

            const pixel = this.toCanvasX(x);

            ctx.moveTo(pixel, 0);

            ctx.lineTo(pixel, this.height);

            if (i !== 0) {

                ctx.textAlign = "center";

                ctx.fillText(

                    String(Number(x.toPrecision(6))),

                    pixel,

                    Math.min(

                        this.height - 5,

                        Math.max(12, origin.y + 15)

                    )

                );

            }

        }


        /* Horizontal Grid Lines */

        for (

            let i = Math.ceil(minY / step);

            i <= Math.floor(maxY / step);

            i++

        ) {

            const y = i * step;

            const pixel = this.toCanvasY(y);

            ctx.moveTo(0, pixel);

            ctx.lineTo(this.width, pixel);

            if (i !== 0) {

                ctx.textAlign = "left";

                ctx.fillText(

                    String(Number(y.toPrecision(6))),

                    Math.min(

                        Math.max(4, origin.x + 6),

                        Math.max(4, this.width - 55)

                    ),

                    pixel - 5

                );

            }

        }

        ctx.stroke();

    }


    /* 21. DRAW X AND Y AXES */

    static drawAxes(colors) {

        const ctx = this.context;

        const origin = this.getOrigin();

        ctx.strokeStyle = colors.axis;

        ctx.fillStyle = colors.axis;

        ctx.lineWidth = 1.5;

        ctx.beginPath();

        ctx.moveTo(0, origin.y);

        ctx.lineTo(this.width, origin.y);

        ctx.moveTo(origin.x, 0);

        ctx.lineTo(origin.x, this.height);

        ctx.stroke();

        ctx.font = "bold 13px sans-serif";

        ctx.textAlign = "left";

        ctx.fillText(

            "X",

            this.width - 18,

            origin.y - 8

        );

        ctx.fillText(

            "Y",

            origin.x + 8,

            16

        );

        ctx.fillText(

            "0",

            origin.x + 6,

            origin.y + 15

        );

    }


    /* 22. PLOT MATHEMATICAL FUNCTION */

    static drawFunction(item) {

        const ctx = this.context;

        ctx.strokeStyle = item.color;

        ctx.lineWidth = 2.5;

        ctx.lineJoin = "round";

        ctx.lineCap = "round";

        ctx.beginPath();

        let previous = null;

        for (

            let pixelX = 0;

            pixelX <= this.width;

            pixelX += 0.75

        ) {

            const x = this.toMathX(pixelX);

            const y = item.compiled(x);

            const pixelY = this.toCanvasY(y);

            if (

                !Number.isFinite(y) ||

                !Number.isFinite(pixelY) ||

                Math.abs(pixelY) > this.height * 20

            ) {

                previous = null;

                continue;

            }

            const discontinuity = previous && (

                Math.abs(pixelY - previous.y) >

                this.height * 0.8

            );

            if (!previous || discontinuity) {

                ctx.moveTo(pixelX, pixelY);

            } else {

                ctx.lineTo(pixelX, pixelY);

            }

            previous = {

                x: pixelX,

                y: pixelY

            };

        }

        ctx.stroke();

    }


    /* 23. ZOOM IN AND OUT */

    static zoom(factor) {

        const oldScale = this.scale;

        this.scale = Math.max(

            GRAPH_CONFIG.MIN_SCALE,

            Math.min(

                GRAPH_CONFIG.MAX_SCALE,

                oldScale * factor

            )

        );

        const ratio = this.scale / oldScale;

        this.offsetX *= ratio;

        this.offsetY *= ratio;

        this.draw();

    }


    /* 24. RESET GRAPH VIEW */

    static resetView() {

        this.scale = GRAPH_CONFIG.DEFAULT_SCALE;

        this.offsetX = 0;

        this.offsetY = 0;

        this.draw();

    }


    /* 25. COORDINATE TRACKING */

    static updateCoordinates(event) {

        const rect = this.canvas.getBoundingClientRect();

        const x = this.toMathX(

            event.clientX - rect.left

        );

        const y = this.toMathY(

            event.clientY - rect.top

        );

        document.getElementById(

            "graph-coordinates"

        ).textContent =

            "X: " + x.toFixed(3) +

            " | Y: " + y.toFixed(3);

    }


    /* 26. EVALUATE ACTIVE FUNCTIONS */

    static evaluateFunctions() {

        const input = document.getElementById(
            "graph-x-value"
        ).value;

        const container = document.getElementById(
            "graph-evaluation-result"
        );

        container.replaceChildren();

        const x = Number(input);

        if (
            input.trim() === "" ||
            !Number.isFinite(x)
        ) {

            container.textContent =
                "Enter a valid X value.";

            return;

        }

        if (!this.functions.length) {

            container.textContent =
                "Add a function first.";

            return;

        }

        this.functions.forEach(item => {

            const result = item.compiled(x);

            const row = document.createElement("div");

            row.className = "graph-evaluation-item";

            const label = document.createElement("span");

            label.textContent =

                item.expression + " at x = " + x;

            const value = document.createElement("strong");

            value.style.color = item.color;

            if (Number.isFinite(result)) {

                const formatted = String(

                    Number(result.toPrecision(12))

                );

                value.textContent = formatted;

                HistoryManager.add(

                    "y = " + item.expression +

                    ", x = " + x,

                    formatted

                );

            } else {

                value.textContent = "Undefined";

            }

            row.append(label, value);

            container.appendChild(row);

        });

    }


    /* 27. EXPORT GRAPH AS PNG */

    static downloadGraph() {

        if (!this.canvas.width || !this.canvas.height) {

            this.showError("Graph is not ready.");

            return;

        }

        this.canvas.toBlob(blob => {

            if (!blob) {

                this.showError("Unable to export graph.");

                return;

            }

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = "SmartCalc-Pro-Graph.png";

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(

                () => URL.revokeObjectURL(url),

                1000

            );

        }, "image/png");

    }


    /* 28. CLEAR ALL FUNCTIONS */

    static clearFunctions() {

        this.functions = [];

        this.showError("");

        document.getElementById(

            "graph-evaluation-result"

        ).replaceChildren();

        this.renderFunctionList();

        this.draw();

    }


    /* 29. DISPLAY ERROR MESSAGE */

    static showError(message) {

        const element = document.getElementById(
            "graph-error"
        );

        if (element) {

            element.textContent = message;

        }

    }


    /* 30. ACTIVATE GRAPH MODE */

    static activate() {

        if (!this.initialized) {

            this.init();

        }

        requestAnimationFrame(

            () => this.resizeCanvas()

        );

    }

}


/* 31. INITIALIZE GRAPH CALCULATOR */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => GraphCalculator.init()

    );

} else {

    GraphCalculator.init();

}


/* END OF GRAPH.JS */
