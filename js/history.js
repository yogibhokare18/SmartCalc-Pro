
/* =========================================
   SMARTCALC PRO - HISTORY MANAGEMENT
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. HISTORY MANAGEMENT CLASS */

class HistoryManager {

    static historyList = null;

    static searchInput = null;

    static historyCount = null;

    static searchQuery = "";


    /* 02. INITIALIZE HISTORY */

    static init() {

        this.historyList =
            document.getElementById("history-list");

        this.searchInput =
            document.getElementById("history-search");

        this.historyCount =
            document.getElementById("history-count");

        this.bindEvents();

        this.render();

        console.log(
            "SmartCalc Pro History Initialized"
        );
    }


    /* 03. EVENT LISTENERS */

    static bindEvents() {

        const clearButton =
            document.getElementById("clear-history");

        const exportButton =
            document.getElementById("export-history");


        clearButton?.addEventListener("click", () => {

            this.clearAll();

        });


        exportButton?.addEventListener("click", () => {

            this.exportCSV();

        });


        this.searchInput?.addEventListener(
            "input",
            (event) => {

                this.searchQuery =
                    event.target.value.trim().toLowerCase();

                this.render();

            }
        );
    }


    /* 04. ADD CALCULATION */

    static add(expression, result) {

        if (
            expression === null ||
            expression === undefined ||
            result === null ||
            result === undefined ||
            result === "Error"
        ) {
            return false;
        }

        const saved = HistoryStorage.addCalculation(
            expression,
            result
        );

        this.render();

        return saved;
    }


    /* 05. GET ALL HISTORY */

    static getAll() {

        return HistoryStorage.getHistory()
            .filter(item =>
                item &&
                typeof item === "object" &&
                typeof item.expression === "string" &&
                typeof item.result === "string"
            );
    }


    /* 06. FORMAT DATE AND TIME */

    static formatDate(timestamp) {

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleString("en-IN", {

            day: "2-digit",

            month: "short",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit",

            hour12: true

        });
    }


    /* 07. FILTER HISTORY */

    static getFilteredHistory() {

        const history = this.getAll();

        if (!this.searchQuery) {
            return history;
        }

        return history.filter(item => {

            return item.expression
                .toLowerCase()
                .includes(this.searchQuery)

                ||

                item.result
                .toLowerCase()
                .includes(this.searchQuery);

        });
    }


    /* 08. RENDER HISTORY PANEL */

    static render() {

        if (!this.historyList) {
            return;
        }

        const history = this.getFilteredHistory();

        this.historyList.replaceChildren();

        this.updateCounter();


        if (history.length === 0) {

            const message =
                document.createElement("p");

            message.className = "empty-history";

            message.textContent = this.searchQuery
                ? "No matching calculations found."
                : "No calculations yet.";

            this.historyList.appendChild(message);

            return;
        }


        history.forEach(item => {

            const historyItem =
                this.createHistoryItem(item);

            this.historyList.appendChild(historyItem);

        });
    }


    /* 09. CREATE HISTORY ITEM */

    static createHistoryItem(item) {

        const card = document.createElement("article");

        card.className = "history-item";


        // Expression

        const expression = document.createElement("div");

        expression.className = "history-expression";

        expression.textContent = item.expression + " =";


        // Result

        const result = document.createElement("div");

        result.className = "history-result";

        result.textContent = item.result;


        // Date and Time

        const time = document.createElement("div");

        time.className = "history-time";

        time.textContent = this.formatDate(
            item.timestamp
        );


        // Action Buttons

        const actions = document.createElement("div");

        actions.className = "history-actions";


        // Reuse Button

        const reuseButton = this.createActionButton(

            "fa-solid fa-arrow-rotate-left",

            "Reuse result",

            () => this.reuseResult(item.result)

        );


        // Copy Button

        const copyButton = this.createActionButton(

            "fa-solid fa-copy",

            "Copy result",

            () => this.copyResult(item.result)

        );


        // Delete Button

        const deleteButton = this.createActionButton(

            "fa-solid fa-trash",

            "Delete calculation",

            () => this.delete(item.id)

        );

        deleteButton.classList.add("delete-history-btn");


        actions.append(

            reuseButton,

            copyButton,

            deleteButton

        );


        card.append(

            expression,

            result,

            time,

            actions

        );

        return card;
    }


    /* 10. CREATE ACTION BUTTON */

    static createActionButton(iconClass, label, callback) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "history-action-btn";

        button.title = label;

        button.setAttribute("aria-label", label);


        const icon = document.createElement("i");

        icon.className = iconClass;

        icon.setAttribute("aria-hidden", "true");


        button.appendChild(icon);

        button.addEventListener("click", callback);

        return button;
    }


    /* 11. UPDATE HISTORY COUNTER */

    static updateCounter() {

        if (!this.historyCount) {
            return;
        }

        const total = this.getAll().length;

        this.historyCount.textContent =
            total + (total === 1
                ? " Calculation"
                : " Calculations");
    }


    /* 12. REUSE PREVIOUS RESULT */

    static reuseResult(result) {

        const numericResult = Number(result);

        if (
            String(result).trim() === "" ||
            !Number.isFinite(numericResult)
        ) {

            this.showNotification(
                "This result cannot be reused.",
                "error"
            );

            return;
        }


        const display =
            document.getElementById("display");

        const expression =
            document.getElementById("expression");


        if (display) {

            display.value = String(numericResult);

        }


        if (expression) {

            expression.textContent = "";

        }


        // Notify calculator logic

        document.dispatchEvent(

            new CustomEvent("smartcalc:reuse-result", {

                detail: {
                    result: String(numericResult)
                }

            })

        );


        this.showNotification(
            "Result restored successfully."
        );
    }


    /* 13. COPY RESULT */

    static async copyResult(result) {

        try {

            await navigator.clipboard.writeText(
                String(result)
            );

            this.showNotification(
                "Result copied to clipboard."
            );

        } catch (error) {

            console.error("Clipboard Error:", error);

            this.showNotification(
                "Unable to copy result.",
                "error"
            );
        }
    }


    /* 14. DELETE SINGLE CALCULATION */

    static delete(id) {

        const deleted =
            HistoryStorage.deleteCalculation(id);

        if (!deleted) {

            this.showNotification(
                "Unable to delete calculation.",
                "error"
            );

            return;
        }

        this.render();

        this.showNotification(
            "Calculation deleted."
        );
    }


    /* 15. CLEAR ALL HISTORY */

    static clearAll() {

        if (this.getAll().length === 0) {

            this.showNotification(
                "History is already empty."
            );

            return;
        }


        const confirmed = window.confirm(

            "Are you sure you want to clear all calculation history?"

        );


        if (!confirmed) {
            return;
        }


        if (!HistoryStorage.clearHistory()) {

            this.showNotification(
                "Unable to clear history.",
                "error"
            );

            return;
        }


        this.searchQuery = "";


        if (this.searchInput) {

            this.searchInput.value = "";

        }


        this.render();

        this.showNotification(
            "Calculation history cleared."
        );
    }


    /* 16. CSV VALUE FORMATTING */

    static escapeCSV(value) {

        let text = String(value ?? "");


        // Prevent spreadsheet formula injection

        if (/^\s*[=+\-@]/.test(text)) {

            text = "'" + text;

        }


        return '"' + text.replace(/"/g, '""') + '"';
    }


    /* 17. EXPORT HISTORY AS CSV */

    static exportCSV() {

        const history = this.getAll();


        if (history.length === 0) {

            this.showNotification(
                "No history available to export.",
                "error"
            );

            return;
        }


        const headers = [

            "Expression",

            "Result",

            "Date and Time"

        ];


        const rows = history.map(item => [

            item.expression,

            item.result,

            this.formatDate(item.timestamp)

        ]);


        const csv = [headers, ...rows]

            .map(row =>

                row.map(value =>
                    this.escapeCSV(value)
                ).join(",")

            )

            .join("\r\n");


        const blob = new Blob(

            ["\uFEFF", csv],

            {
                type: "text/csv;charset=utf-8;"
            }

        );


        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");


        link.href = url;

        link.download =

            "SmartCalc-History-" +

            new Date().toISOString().slice(0, 10) +

            ".csv";


        document.body.appendChild(link);

        link.click();

        link.remove();


        setTimeout(() => {

            URL.revokeObjectURL(url);

        }, 1000);


        this.showNotification(
            "History exported successfully."
        );
    }


    /* 18. TOAST NOTIFICATIONS */

    static showNotification(message, type = "success") {

        let container =
            document.getElementById("toast-container");


        if (!container) {

            container = document.createElement("div");

            container.id = "toast-container";

            container.setAttribute(
                "aria-live",
                "polite"
            );

            document.body.appendChild(container);
        }


        const toast = document.createElement("div");

        toast.className = "toast toast-" + type;


        const icon = document.createElement("i");

        icon.className = type === "error"

            ? "fa-solid fa-circle-exclamation"

            : "fa-solid fa-circle-check";


        icon.setAttribute("aria-hidden", "true");


        const text = document.createElement("span");

        text.textContent = message;


        toast.append(icon, text);

        container.appendChild(toast);


        setTimeout(() => {

            toast.classList.add("toast-hide");

            setTimeout(() => {

                toast.remove();

            }, 300);

        }, 3000);
    }

}


/* 19. INITIALIZE HISTORY SYSTEM */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => HistoryManager.init()
    );

} else {

    HistoryManager.init();

}


/* END OF HISTORY.JS */
