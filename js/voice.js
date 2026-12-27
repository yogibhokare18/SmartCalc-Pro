
/* =========================================
   SMARTCALC PRO - VOICE ASSISTANT SYSTEM
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. VOICE CONFIGURATION */

const VOICE_CONFIG = Object.freeze({

    defaultLanguage: "en-IN",

    languages: {
        "en-IN": "English (India)",
        "en-US": "English (US)",
        "en-GB": "English (UK)",
        "hi-IN": "Hindi",
        "mr-IN": "Marathi"
    },

    modes: {
        standard: "standard",
        scientific: "scientific",
        programmer: "programmer",
        unit: "unit",
        currency: "currency",
        graph: "graph"
    },

    themes: {
        dark: "dark",
        light: "light",
        amoled: "amoled",
        purple: "purple",
        ocean: "ocean"
    }

});


/* 02. VOICE MANAGER CLASS */

class VoiceManager {

    static recognition = null;

    static initialized = false;

    static supported = false;

    static listening = false;

    static language = "en-IN";

    static speechEnabled = true;

    static button = null;

    static modal = null;

    static sessionId = 0;


    /* 03. INITIALIZATION */

    static init() {

        if (this.initialized) {
            return;
        }

        this.button = document.getElementById("voice-btn");

        if (!this.button) {
            return;
        }

        this.initialized = true;

        this.language = StorageManager.get(
            "smartcalc_voice_language",
            VOICE_CONFIG.defaultLanguage
        );

        if (!Object.hasOwn(
            VOICE_CONFIG.languages,
            this.language
        )) {
            this.language = VOICE_CONFIG.defaultLanguage;
        }

        this.speechEnabled = StorageManager.get(
            "smartcalc_voice_speech",
            true
        ) !== false;

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        this.supported = Boolean(SpeechRecognition);

        this.createVoiceModal();

        this.bindEvents();

        if (this.supported) {

            this.recognition = new SpeechRecognition();

            this.configureRecognition();

        } else {

            this.button.title =
                "Voice recognition unavailable in this browser";

        }

        console.log(
            "SmartCalc Pro Voice Manager Initialized"
        );

    }


    /* 04. CONFIGURE SPEECH RECOGNITION */

    static configureRecognition() {

        this.recognition.lang = this.language;

        this.recognition.continuous = false;

        this.recognition.interimResults = true;

        this.recognition.maxAlternatives = 1;

        this.recognition.onstart = () => {

            this.listening = true;

            this.updateListeningUI(true);

            this.setStatus("Listening... Speak now.");

        };

        this.recognition.onresult = event => {

            if (!this.modal?.open) {
                return;
            }

            let transcript = "";

            let finalTranscript = "";

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {

                const result = event.results[i];

                transcript += result[0].transcript;

                if (result.isFinal) {
                    finalTranscript += result[0].transcript;
                }

            }

            this.setTranscript(transcript);

            if (finalTranscript.trim()) {

                this.processCommand(finalTranscript);

            }

        };

        this.recognition.onerror = event => {

            this.listening = false;

            this.updateListeningUI(false);

            if (event.error === "aborted") {
                return;
            }

            this.handleRecognitionError(event.error);

        };

        this.recognition.onend = () => {

            this.listening = false;

            this.updateListeningUI(false);

            if (this.modal?.open) {

                const status = document.getElementById(
                    "voice-status"
                );

                if (status?.textContent.startsWith("Listening")) {

                    this.setStatus(
                        "Tap the microphone to speak again."
                    );

                }

            }

        };

    }


    /* 05. BIND EVENTS */

    static bindEvents() {

        this.button.addEventListener("click", () => {

            this.openVoiceAssistant();

        });

    }


    /* 06. CREATE VOICE ASSISTANT MODAL */

    static createVoiceModal() {

        const modal = document.createElement("dialog");

        modal.id = "voice-modal";

        modal.className = "voice-modal";

        modal.setAttribute(
            "aria-labelledby",
            "voice-modal-title"
        );

        modal.innerHTML = `

            <div class="voice-modal-header">

                <h2 id="voice-modal-title">

                    <i class="fa-solid fa-microphone"></i>

                    Voice Assistant

                </h2>

                <button id="voice-close"
                        type="button"
                        aria-label="Close voice assistant">

                    <i class="fa-solid fa-xmark"></i>

                </button>

            </div>

            <p class="voice-description">

                Calculate smarter using your voice.

            </p>

            <div class="voice-language">

                <label for="voice-language-select">
                    Voice Language
                </label>

                <select id="voice-language-select">

                    <option value="en-IN">
                        English (India)
                    </option>

                    <option value="en-US">
                        English (US)
                    </option>

                    <option value="en-GB">
                        English (UK)
                    </option>

                    <option value="hi-IN">
                        Hindi
                    </option>

                    <option value="mr-IN">
                        Marathi
                    </option>

                </select>

            </div>

            <div class="voice-microphone-area">

                <button id="voice-mic-button"
                        type="button"
                        aria-label="Start voice recognition"
                        aria-pressed="false">

                    <i class="fa-solid fa-microphone"></i>

                </button>

                <p id="voice-status"
                   role="status"
                   aria-live="polite">

                    Tap the microphone to start.

                </p>

            </div>

            <div class="voice-transcript-box">

                <h3>Recognized Speech</h3>

                <p id="voice-transcript"
                   aria-live="polite">

                    Your voice command will appear here.

                </p>

            </div>

            <div class="voice-result-box">

                <h3>Result</h3>

                <p id="voice-result"
                   aria-live="polite">—</p>

            </div>

            <div class="voice-manual-input">

                <label for="voice-command-input">
                    Or type a command
                </label>

                <input id="voice-command-input"
                       type="text"
                       maxlength="300"
                       placeholder="Twenty five times four">

                <button id="voice-run-command"
                        type="button"
                        class="primary-btn">

                    Run Command

                </button>

            </div>

            <div class="voice-settings">

                <label>

                    <input type="checkbox"
                           id="voice-speech-enabled">

                    Speak calculation results

                </label>

            </div>

            <div class="voice-examples">

                <h3>Try saying:</h3>

                <p>• Twenty five times four</p>

                <p>• Square root of 144</p>

                <p>• 2 to the power of 8</p>

                <p>• Change theme to purple</p>

                <p>• Open scientific calculator</p>

                <p>• Clear calculator</p>

            </div>

            <p class="voice-footer">

                SmartCalc Pro | CODEWITHYOGI_2005

            </p>

        `;

        document.body.appendChild(modal);

        this.modal = modal;

        const languageSelect = modal.querySelector(
            "#voice-language-select"
        );

        languageSelect.value = this.language;

        languageSelect.addEventListener("change", event => {

            this.setLanguage(event.target.value);

        });

        const speechCheckbox = modal.querySelector(
            "#voice-speech-enabled"
        );

        speechCheckbox.checked = this.speechEnabled;

        speechCheckbox.addEventListener("change", event => {

            this.speechEnabled = event.target.checked;

            StorageManager.set(
                "smartcalc_voice_speech",
                this.speechEnabled
            );

            if (!this.speechEnabled) {
                window.speechSynthesis?.cancel();
            }

        });

        modal.querySelector("#voice-mic-button")
            .addEventListener("click", () => {

                this.toggleListening();

            });

        modal.querySelector("#voice-close")
            .addEventListener("click", () => {

                this.closeVoiceAssistant();

            });

        const commandInput = modal.querySelector(
            "#voice-command-input"
        );

        const runCommand = () => {

            const command = commandInput.value.trim();

            if (command) {

                this.setTranscript(command);

                this.processCommand(command);

            }

        };

        modal.querySelector("#voice-run-command")
            .addEventListener("click", runCommand);

        commandInput.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                event.preventDefault();

                runCommand();

            }

        });

        modal.addEventListener("close", () => {

            this.stopListening();

            window.speechSynthesis?.cancel();

            this.button?.focus();

        });

    }


    /* 07. OPEN VOICE ASSISTANT */

    static openVoiceAssistant() {

        if (!this.modal || this.modal.open) {
            return;
        }

        this.modal.showModal();

        this.setResult("—");

        if (!this.supported) {

            this.setStatus(
                "Speech recognition is unavailable. Type a command instead."
            );

            document.getElementById(
                "voice-mic-button"
            ).disabled = true;

        } else {

            this.setStatus(
                "Tap the microphone to start."
            );

        }

    }


    /* 08. CLOSE VOICE ASSISTANT */

    static closeVoiceAssistant() {

        this.stopListening();

        window.speechSynthesis?.cancel();

        if (this.modal?.open) {
            this.modal.close();
        }

    }


    /* 09. START LISTENING */

    static startListening() {

        if (!this.supported) {

            this.notify(
                "Voice recognition is not supported.",
                "error"
            );

            return;

        }

        if (this.listening) {
            return;
        }

        try {

            window.speechSynthesis?.cancel();

            this.recognition.lang = this.language;

            this.setTranscript("Waiting for speech...");

            this.setResult("—");

            this.listening = true;

            this.recognition.start();

        } catch (error) {

            this.listening = false;

            this.updateListeningUI(false);

            this.setStatus(
                "Unable to start microphone."
            );

        }

    }


    /* 10. STOP LISTENING */

    static stopListening() {

        if (this.recognition && this.listening) {

            try {

                this.recognition.abort();

            } catch (error) {

                console.warn(error);

            }

        }

        this.listening = false;

        this.updateListeningUI(false);

    }


    /* 11. TOGGLE MICROPHONE */

    static toggleListening() {

        if (this.listening) {

            this.stopListening();

            this.setStatus("Microphone stopped.");

        } else {

            this.startListening();

        }

    }


    /* 12. UPDATE LISTENING INTERFACE */

    static updateListeningUI(active) {

        const mic = document.getElementById(
            "voice-mic-button"
        );

        this.button?.classList.toggle(
            "listening",
            active
        );

        mic?.classList.toggle(
            "listening",
            active
        );

        mic?.setAttribute(
            "aria-pressed",
            String(active)
        );

        mic?.setAttribute(
            "aria-label",
            active
                ? "Stop voice recognition"
                : "Start voice recognition"
        );

    }


    /* 13. SET VOICE LANGUAGE */

    static setLanguage(language) {

        if (!Object.hasOwn(
            VOICE_CONFIG.languages,
            language
        )) {

            return false;

        }

        this.stopListening();

        this.language = language;

        if (this.recognition) {

            this.recognition.lang = language;

        }

        StorageManager.set(
            "smartcalc_voice_language",
            language
        );

        this.setStatus(
            VOICE_CONFIG.languages[language] +
            " selected."
        );

        return true;

    }


    /* 14. NORMALIZE SPOKEN DIGITS */

    static normalizeDigits(text) {

        const digits = "०१२३४५६७८९";

        return text.replace(
            /[०-९]/g,
            digit => String(digits.indexOf(digit))
        );

    }


    /* 15. CONVERT ENGLISH NUMBER WORDS */

    static wordsToNumbers(text) {

        const small = {

            zero: 0,
            one: 1,
            two: 2,
            three: 3,
            four: 4,
            five: 5,
            six: 6,
            seven: 7,
            eight: 8,
            nine: 9,
            ten: 10,
            eleven: 11,
            twelve: 12,
            thirteen: 13,
            fourteen: 14,
            fifteen: 15,
            sixteen: 16,
            seventeen: 17,
            eighteen: 18,
            nineteen: 19,
            twenty: 20,
            thirty: 30,
            forty: 40,
            fifty: 50,
            sixty: 60,
            seventy: 70,
            eighty: 80,
            ninety: 90

        };

        const scales = {

            thousand: 1000,
            lakh: 100000,
            million: 1000000,
            crore: 10000000,
            billion: 1000000000

        };

        const tokens = text.split(/\s+/);

        const output = [];

        let current = 0;

        let total = 0;

        let active = false;

        let decimal = false;

        let fraction = "";

        const flush = () => {

            if (active) {

                output.push(

                    String(total + current) +

                    (decimal && fraction
                        ? "." + fraction
                        : "")

                );

            }

            current = 0;

            total = 0;

            active = false;

            decimal = false;

            fraction = "";

        };

        for (const word of tokens) {

            if (Object.hasOwn(small, word)) {

                if (decimal && small[word] > 9) {
                    throw new Error(
                        "Say decimal digits individually."
                    );
                }

                active = true;

                if (decimal) {

                    fraction += String(small[word]);

                } else {

                    current += small[word];

                }

            } else if (word === "hundred") {

                active = true;

                current = (current || 1) * 100;

            } else if (Object.hasOwn(scales, word)) {

                active = true;

                total += (current || 1) * scales[word];

                current = 0;

            } else if (word === "point") {

                active = true;

                decimal = true;

            } else if (word === "and" && active) {

                continue;

            } else {

                flush();

                output.push(word);

            }

        }

        flush();

        return output.join(" ");

    }


    /* 16. NORMALIZE VOICE COMMAND */

    static normalizeCommand(command) {

        let text = this.normalizeDigits(
            String(command)
        ).toLowerCase().trim();

        text = text.replace(/[?।]+$/g, "");

        text = text.replace(/\.$/, "");

        text = text.replace(
            /([a-z])-([a-z])/g,
            "$1 $2"
        );

        text = text.replace(
            /,/g,
            ""
        );

        text = text.replace(
            /^(please\s+)?(calculate|what is|compute)\s+/,
            ""
        );

        text = text.replace(
            /\s+(equals|equal to|please)$/,
            ""
        );

        return text.trim();

    }


    /* 17. CONVERT VOICE TO MATH EXPRESSION */

    static convertToExpression(command) {

        let text = this.normalizeCommand(command);

        const replacements = [

            [/multiplied by|multiply by|times/g, "*"],

            [/divided by|divide by|over/g, "/"],

            [/plus|added to/g, "+"],

            [/minus|subtract/g, "-"],

            [/negative/g, "-"],

            [/to the power of|raised to the power of/g, "^"],

            [/open parenthesis|open bracket/g, "("],

            [/close parenthesis|close bracket/g, ")"],

            [/percent of/g, "% *"],

            [/percentage|percent/g, "%"],

            [/गुणिले|गुणाकार|गुना|गुणा/g, "*"],

            [/भागिले|भागाकार|भागा|भाग/g, "/"],

            [/अधिक|बेरीज|जोड़|जोड|प्लस/g, "+"],

            [/वजा|मायनस|घटाना|माइनस/g, "-"],

            [/टक्के|प्रतिशत/g, "%"]

        ];

        for (const [pattern, value] of replacements) {

            text = text.replace(
                pattern,
                " " + value + " "
            );

        }

        text = this.wordsToNumbers(text);

        text = text.replace(/×/g, "*");

        text = text.replace(/÷/g, "/");

        text = text.replace(/−/g, "-");

        return text.trim();

    }


    /* 18. MAIN VOICE COMMAND PROCESSOR */

    static processCommand(command) {

        try {

            const text = this.normalizeCommand(command);

            if (!text || text.length > 300) {

                throw new Error(
                    "Please enter a valid command."
                );

            }

            this.setTranscript(command);

            if (this.handleSystemCommand(text)) {

                return;

            }

            const result = this.evaluateVoiceMath(text);

            if (!Number.isFinite(result.value)) {

                throw new Error(
                    "The result is not a finite number."
                );

            }

            const formatted = Calculator.formatResult(
                result.value
            );

            Calculator.setResult(formatted);

            HistoryManager.add(
                result.expression,
                formatted
            );

            this.switchMode("standard");

            this.setResult(formatted);

            this.setStatus("Calculation completed.");

            this.speak("The answer is " + formatted);

            return formatted;

        } catch (error) {

            this.setResult("Error");

            this.setStatus(
                error.message ||
                "Unable to understand the command."
            );

            return null;

        }

    }


    /* 19. EVALUATE VOICE MATHEMATICS */

    static evaluateVoiceMath(command) {

        const text = this.convertToExpression(command);

        const evaluate = expression => {

            return MathParser.evaluate(expression);

        };

        const scientificFunctions = [

            {
                pattern: /^square root of\s+(.+)$/,
                fn: Math.sqrt
            },

            {
                pattern: /^cube root of\s+(.+)$/,
                fn: Math.cbrt
            },

            {
                pattern: /^square of\s+(.+)$/,
                fn: value => value ** 2
            },

            {
                pattern: /^cube of\s+(.+)$/,
                fn: value => value ** 3
            },

            {
                pattern: /^(sine|sin) of\s+(.+)$/,
                fn: value => Math.sin(
                    this.toRadians(value)
                )
            },

            {
                pattern: /^(cosine|cos) of\s+(.+)$/,
                fn: value => Math.cos(
                    this.toRadians(value)
                )
            },

            {
                pattern: /^(tangent|tan) of\s+(.+)$/,
                fn: value => {

                    const angle = this.toRadians(value);

                    if (Math.abs(Math.cos(angle)) < 1e-12) {

                        throw new Error(
                            "Tangent is undefined at this angle."
                        );

                    }

                    return Math.tan(angle);

                }
            },

            {
                pattern: /^log of\s+(.+)$/,
                fn: Math.log10
            },

            {
                pattern: /^natural log of\s+(.+)$/,
                fn: Math.log
            },

            {
                pattern: /^absolute value of\s+(.+)$/,
                fn: Math.abs
            },

            {
                pattern: /^factorial of\s+(.+)$/,
                fn: value => this.factorial(value)
            }

        ];

        for (const item of scientificFunctions) {

            const match = text.match(item.pattern);

            if (match) {

                const argument = match[match.length - 1];

                const value = evaluate(argument);

                return {

                    expression: text,

                    value: item.fn(value)

                };

            }

        }

        const power = text.match(
            /^([^ ^]+)\s*\^\s*([^ ^]+)$/
        );

        if (power) {

            return {

                expression: text,

                value: Math.pow(

                    evaluate(power[1]),

                    evaluate(power[2])

                )

            };

        }

        return {

            expression: text,

            value: evaluate(text)

        };

    }


    /* 20. ANGLE CONVERSION */

    static toRadians(value) {

        const angleMode = AngleStorage.getAngleMode();

        return angleMode === "RAD"

            ? value

            : value * Math.PI / 180;

    }


    /* 21. FACTORIAL */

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


    /* 22. HANDLE SYSTEM COMMANDS */

    static handleSystemCommand(text) {

        if (

            text === "clear" ||

            text === "clear calculator" ||

            text === "reset calculator"

        ) {

            Calculator.clear();

            this.switchMode("standard");

            this.completeCommand("Calculator cleared.");

            return true;

        }

        if (text === "delete last character") {

            Calculator.deleteLast();

            this.switchMode("standard");

            this.completeCommand(
                "Last character deleted."
            );

            return true;

        }

        if (

            text === "copy result" ||

            text === "copy answer"

        ) {

            Calculator.copyResult();

            this.setStatus(
                "Copy requested. Check the notification."
            );

            return true;

        }

        if (text === "memory recall") {

            Calculator.handleMemory("MR");

            this.switchMode("standard");

            this.completeCommand("Memory recalled.");

            return true;

        }

        if (text === "memory clear") {

            Calculator.handleMemory("MC");

            this.completeCommand(
                "Memory clear requested."
            );

            return true;

        }

        const theme = text.match(

            /^(?:change theme to|set theme to|enable)\s+(dark|light|amoled|purple|ocean)(?: mode| theme)?$/

        );

        if (theme) {

            ThemeManager.setTheme(theme[1]);

            this.completeCommand(

                theme[1] + " theme activated."

            );

            return true;

        }

        if (text === "enable system theme") {

            ThemeManager.enableSystemTheme();

            this.completeCommand(
                "System theme activated."
            );

            return true;

        }

        const mode = text.match(

            /^(?:open|switch to)\s+(standard|scientific|programmer|unit|currency|graph)(?: calculator| converter)?$/

        );

        if (mode) {

            this.switchMode(mode[1]);

            this.setStatus(
                mode[1] + " mode requested."
            );

            return true;

        }

        return false;

    }


    /* 23. SWITCH CALCULATOR MODE */

    static switchMode(mode) {

        if (!Object.hasOwn(
            VOICE_CONFIG.modes,
            mode
        )) {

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


    /* 24. COMPLETE SYSTEM COMMAND */

    static completeCommand(message) {

        this.setResult(message);

        this.setStatus("Command completed.");

        this.speak(message);

    }


    /* 25. TEXT-TO-SPEECH */

    static speak(text) {

        if (

            !this.speechEnabled ||

            !("speechSynthesis" in window) ||

            !("SpeechSynthesisUtterance" in window)

        ) {

            return;

        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(
            String(text)
        );

        // Generated result messages are in English.
        utterance.lang = this.language.startsWith("en")
            ? this.language
            : "en-IN";

        utterance.rate = 0.95;

        utterance.pitch = 1;

        utterance.volume = 1;

        window.speechSynthesis.speak(utterance);

    }


    /* 26. UPDATE STATUS */

    static setStatus(message) {

        const element = document.getElementById(
            "voice-status"
        );

        if (element) {

            element.textContent = message;

        }

    }


    /* 27. UPDATE TRANSCRIPT */

    static setTranscript(message) {

        const element = document.getElementById(
            "voice-transcript"
        );

        if (element) {

            element.textContent = message;

        }

    }


    /* 28. UPDATE RESULT */

    static setResult(result) {

        const element = document.getElementById(
            "voice-result"
        );

        if (element) {

            element.textContent = result;

        }

    }


    /* 29. HANDLE RECOGNITION ERRORS */

    static handleRecognitionError(error) {

        const messages = {

            "not-allowed":
                "Microphone permission denied.",

            "service-not-allowed":
                "Speech recognition service unavailable.",

            "audio-capture":
                "No microphone detected.",

            "no-speech":
                "No speech detected. Please try again.",

            "network":
                "Network error. Check your connection.",

            "language-not-supported":
                "Selected language is not supported."

        };

        const message = messages[error] ||

            "Voice recognition failed. Please try again.";

        this.setStatus(message);

        this.notify(message, "error");

    }


    /* 30. NOTIFICATION SYSTEM */

    static notify(message, type = "success") {

        HistoryManager.showNotification(

            message,

            type

        );

    }


    /* 31. CHECK VOICE SUPPORT */

    static isSupported() {

        return this.supported;

    }

}


/* 32. INITIALIZE VOICE MANAGER */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => VoiceManager.init()

    );

} else {

    VoiceManager.init();

}


/* END OF VOICE.JS */
