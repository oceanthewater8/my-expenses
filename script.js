(() => {
    "use strict";

    // All expense data is stored in one browser localStorage entry.
    const STORAGE_KEY = "expense-app-data";

    const itemInput = document.getElementById("item-name");
    const amountInput = document.getElementById("item-cost");
    const expensesDiv = document.getElementById("expenses");
    const totalHeading = document.getElementById("total-expenses");
    const addButton = document.getElementById("add-expense");
    const formMessage = document.getElementById("form-message");

    function readExpenses() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored === null) return [];

            const parsed = JSON.parse(stored);
            if (!Array.isArray(parsed)) {
                console.warn("Saved expense data was not an array; starting with an empty list.");
                return [];
            }

            return parsed.filter((expense) =>
                expense &&
                typeof expense.id === "string" &&
                typeof expense.description === "string" &&
                Number.isFinite(Number(expense.amount))
            );
        } catch (error) {
            console.error("Could not read expenses from localStorage:", error);
            formMessage.textContent = "Saved expenses could not be read. Check browser storage settings.";
            return [];
        }
    }

    function writeExpenses(expenses) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
            return true;
        } catch (error) {
            console.error("Could not save expenses to localStorage:", error);
            formMessage.textContent = "Your changes could not be saved. Check available browser storage.";
            return false;
        }
    }

    function renderExpenses() {
        const expenses = readExpenses();
        expensesDiv.replaceChildren();

        let total = 0;

        expenses.forEach((expense) => {
            const amount = Number(expense.amount);
            total += amount;

            const row = document.createElement("div");

            const description = document.createElement("span");
            description.textContent = expense.description;
            row.appendChild(description);

            const amountLabel = document.createElement("span");
            amountLabel.className = "expense-amount";
            amountLabel.textContent = `($${amount.toFixed(2)})`;
            row.appendChild(amountLabel);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-expense";
            deleteButton.textContent = "Delete";
            deleteButton.setAttribute("aria-label", `Delete ${expense.description}`);
            deleteButton.addEventListener("click", () => deleteExpense(expense.id));
            row.appendChild(deleteButton);

            expensesDiv.appendChild(row);
        });

        totalHeading.textContent = `Total Expenses: $${total.toFixed(2)}`;
    }

    function saveExpense() {
        const description = itemInput.value.trim();
        const amountText = amountInput.value.trim();
        const amount = Number(amountText);

        if (!description) {
            formMessage.textContent = "Please enter an item name.";
            itemInput.focus();
            return;
        }

        if (amountText === "" || !Number.isFinite(amount) || amount < 0) {
            formMessage.textContent = "Please enter a valid cost of zero or more.";
            amountInput.focus();
            return;
        }

        const expenses = readExpenses();
        expenses.push({
            id: (typeof crypto !== "undefined" && crypto.randomUUID)
                ? crypto.randomUUID()
                : `exp-${Date.now()}-${Math.random().toString(16).slice(2)}`,
            description,
            amount
        });

        if (!writeExpenses(expenses)) return;

        itemInput.value = "";
        amountInput.value = "";
        formMessage.textContent = "";
        renderExpenses();
        itemInput.focus();
    }

    function deleteExpense(id) {
        const expenses = readExpenses();
        const updatedExpenses = expenses.filter((expense) => expense.id !== id);

        if (updatedExpenses.length === expenses.length) return;
        if (writeExpenses(updatedExpenses)) {
            formMessage.textContent = "";
            renderExpenses();
        }
    }

    addButton.addEventListener("click", saveExpense);

    // Also allow Enter to submit from either input.
    [itemInput, amountInput].forEach((input) => {
        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") saveExpense();
        });
    });

    // Render saved data as soon as the page loads.
    renderExpenses();
})();
