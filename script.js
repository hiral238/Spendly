
// ============================================
// 1. SELECT HTML ELEMENTS
// ============================================

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const monthlySavings = document.getElementById("monthlySavings");

const transactionList = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");

const transactionModal = document.getElementById("transactionModal");
const transactionForm = document.getElementById("transactionForm");

const budgetForm = document.getElementById("budgetForm");
const goalForm = document.getElementById("goalForm");

const budgetList = document.getElementById("budgetList");
const goalList = document.getElementById("goalList");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

// ============================================
// 2. LOAD DATA FROM LOCAL STORAGE
// ============================================

// Load previously saved transactions.
// If no data exists, use an empty array.

function loadData(key) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Could not load saved data:", error);
        return [];
    }
}

let transactions = loadData("spendlyTransactions");
let budgets = loadData("spendlyBudgets");
let goals = loadData("spendlyGoals");

// ============================================
// 3. SAVE DATA TO LOCAL STORAGE
// ============================================

function saveData() {

    localStorage.setItem(
        "spendlyTransactions",
        JSON.stringify(transactions)
    );

    localStorage.setItem(
        "spendlyBudgets",
        JSON.stringify(budgets)
    );

    localStorage.setItem(
        "spendlyGoals",
        JSON.stringify(goals)
    );
}

// ============================================
// 4. HELPER FUNCTIONS
// ============================================

// Format numbers into Indian Rupees.

function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}

// Escape user input before placing it into HTML.

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

// Get the current month in YYYY-MM format.

function getCurrentMonth() {
    const date = new Date();

    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0");
}

// Check whether a transaction belongs to this month.

function isCurrentMonth(transaction) {
    return transaction.date.startsWith(getCurrentMonth());
}

// ============================================
// 5. SHOW CURRENT DATE
// ============================================

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// ============================================
// 6. OPEN AND CLOSE TRANSACTION MODAL
// ============================================

document.getElementById("openTransaction").addEventListener("click", function() {
    transactionModal.classList.add("show");
});

document.getElementById("closeModal").addEventListener("click", function() {
    transactionModal.classList.remove("show");
});

transactionModal.addEventListener("click", function(event) {
    if (event.target === transactionModal) {
        transactionModal.classList.remove("show");
    }
});

// Set today's date as the default transaction date.

document.getElementById("transactionDate").value =
    new Date().toLocaleDateString("en-CA");

// ============================================
// 7. ADD A NEW TRANSACTION
// ============================================

transactionForm.addEventListener("submit", function(event) {

    // Prevent the page from refreshing.
    event.preventDefault();

    const description =
        document.getElementById("description").value.trim();

    const amount =
        Number(document.getElementById("amount").value);

    const type =
        document.getElementById("type").value;

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("transactionDate").value;

    // Validate the entered information.

    if (!description || !Number.isFinite(amount) ||
        amount <= 0 || !date || date > getToday()) {
        alert("Please enter valid transaction details and a valid date.");
        return;
    }

    // Create a transaction object.

    const transaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add the transaction to the array.

    transactions.push(transaction);

    // Save everything.

    saveData();

    // Update the dashboard.

    updateDashboard();

    // Clear the form.

    transactionForm.reset();

    document.getElementById("transactionDate").value =
        new Date().toLocaleDateString("en-CA");

    // Close the modal.

    transactionModal.classList.remove("show");

});

// Get today's date in YYYY-MM-DD format.

function getToday() {
    const date = new Date();

    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");
}

// ============================================
// 8. CALCULATE DASHBOARD VALUES
// ============================================

function updateDashboard() {

    let income = 0;
    let expense = 0;

    // Calculate all-time income and expenses.

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }

    });

    // Calculate monthly income and expenses.

    const monthlyTransactions =
        transactions.filter(isCurrentMonth);

    let monthIncome = 0;
    let monthExpense = 0;

    monthlyTransactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            monthIncome += transaction.amount;
        } else {
            monthExpense += transaction.amount;
        }

    });

    // Update the dashboard cards.

    totalBalance.textContent = formatMoney(income - expense);

    totalIncome.textContent = formatMoney(income);

    totalExpense.textContent = formatMoney(expense);

    monthlySavings.textContent =
        formatMoney(monthIncome - monthExpense);

    // Refresh other sections.

    displayTransactions();
    displayBudgets();
    displayGoals();
    updateCharts();

}

// ============================================
// 9. DISPLAY TRANSACTIONS
// ============================================

function displayTransactions() {

    const searchText = searchInput.value.toLowerCase();

    const selectedType = filterType.value;

    const selectedCategory = filterCategory.value;

    // Apply search and filter conditions.

    const filteredTransactions = transactions
        .filter(function(transaction) {

            const matchesSearch =
                transaction.description.toLowerCase().includes(searchText) ||
                transaction.category.toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "all" ||
                transaction.type === selectedType;

            const matchesCategory =
                selectedCategory === "all" ||
                transaction.category === selectedCategory;

            return matchesSearch && matchesType && matchesCategory;

        })
        .sort(function(a, b) {
            return b.date.localeCompare(a.date) ||
                b.id.localeCompare(a.id);
        });

    // Clear old transaction rows.

    transactionList.innerHTML = "";

    // Show an empty message when no results exist.

    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    // Create a row for every transaction.

    filteredTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const isIncome = transaction.type === "income";

        row.innerHTML = `
            <td>${escapeHTML(transaction.description)}</td>

            <td>${escapeHTML(transaction.category)}</td>

            <td>${escapeHTML(transaction.date)}</td>

            <td>
                <span class="type-badge ${isIncome ? "type-income" : "type-expense"}">
                    ${isIncome ? "Income" : "Expense"}
                </span>
            </td>

            <td class="${isIncome ? "amount-income" : "amount-expense"}">
                ${isIncome ? "+" : "-"}${formatMoney(transaction.amount)}
            </td>

            <td>
                <button class="delete-btn"
                    data-id="${escapeHTML(transaction.id)}"
                    aria-label="Delete transaction">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        transactionList.appendChild(row);

    });

}

// ============================================
// 10. DELETE TRANSACTIONS
// ============================================

transactionList.addEventListener("click", function(event) {

    const button = event.target.closest(".delete-btn");

    if (!button) return;

    const transactionId = button.dataset.id;

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== transactionId;
    });

    saveData();

    updateDashboard();

});

// ============================================
// 11. SEARCH AND FILTER EVENTS
// ============================================

searchInput.addEventListener("input", displayTransactions);

filterType.addEventListener("change", displayTransactions);

filterCategory.addEventListener("change", displayTransactions);

// ============================================
// 12. BUDGET MANAGER
// ============================================

budgetForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const category =
        document.getElementById("budgetCategory").value;

    const amount =
        Number(document.getElementById("budgetAmount").value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid budget amount.");
        return;
    }

    // Update an existing category budget or create a new one.

    const existingBudget = budgets.find(function(budget) {
        return budget.category === category;
    });

    if (existingBudget) {
        existingBudget.amount = amount;
    } else {
        budgets.push({
            id: Date.now().toString(),
            category: category,
            amount: amount
        });
    }

    saveData();

    budgetForm.reset();

    displayBudgets();

});

// Display budget cards and calculate spending.

function displayBudgets() {

    budgetList.innerHTML = "";

    budgets.forEach(function(budget) {

        // Calculate current month's spending in this category.

        const spent = transactions
            .filter(function(transaction) {
                return transaction.type === "expense" &&
                    transaction.category === budget.category &&
                    isCurrentMonth(transaction);
            })
            .reduce(function(total, transaction) {
                return total + transaction.amount;
            }, 0);

        // Calculate the percentage used.

        const percentage = Math.min(
            (spent / budget.amount) * 100,
            100
        );

        const warning = spent > budget.amount;

        const item = document.createElement("div");

        item.className = "progress-item";

        item.innerHTML = `
            <div class="progress-top">
                <strong>${escapeHTML(budget.category)}</strong>
                <strong>${Math.round(percentage)}%</strong>
            </div>

            <div class="progress-track">
                <div class="progress-fill ${warning ? "progress-danger" : ""}"
                     style="width: ${percentage}%"></div>
            </div>

            <p class="progress-caption">
                ${formatMoney(spent)} spent of ${formatMoney(budget.amount)}
                ${warning ? " · Budget exceeded!" : ""}
            </p>

            <button class="delete-btn"
                data-id="${escapeHTML(budget.id)}"
                aria-label="Delete budget">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        budgetList.appendChild(item);

    });

}

// Delete a budget.

budgetList.addEventListener("click", function(event) {

    const button = event.target.closest(".delete-btn");

    if (!button) return;

    const budgetId = button.dataset.id;

    budgets = budgets.filter(function(budget) {
        return budget.id !== budgetId;
    });

    saveData();

    displayBudgets();

});

// ============================================
// 13. SAVINGS GOALS
// ============================================

goalForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();

    const target = Number(
        document.getElementById("goalTarget").value
    );

    if (!name || !Number.isFinite(target) || target <= 0) {
        alert("Please enter a valid savings goal.");
        return;
    }

    const goal = {
        id: Date.now().toString(),
        name: name,
        target: target,
        saved: 0
    };

    goals.push(goal);

    saveData();

    goalForm.reset();

    displayGoals();

});

// Display savings goals.

function displayGoals() {

    goalList.innerHTML = "";

    goals.forEach(function(goal) {

        const percentage = Math.min(
            (goal.saved / goal.target) * 100,
            100
        );

        const card = document.createElement("div");

        card.className = "goal-card";

        card.innerHTML = `
            <h4>🎯 ${escapeHTML(goal.name)}</h4>

            <p class="goal-money">
                ${formatMoney(goal.saved)} / ${formatMoney(goal.target)}
            </p>

            <div class="progress-track">
                <div class="progress-fill"
                     style="width: ${percentage}%"></div>
            </div>

            <p class="progress-caption">
                ${Math.round(percentage)}% completed
            </p>

            <button data-action="add"
                    data-id="${escapeHTML(goal.id)}">
                + Add Savings
            </button>

            <button class="delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(goal.id)}">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        goalList.appendChild(card);

    });

}

// Add savings or delete a goal.

goalList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const goalId = button.dataset.id;

    const action = button.dataset.action;

    if (action === "add") {

        const goal = goals.find(function(item) {
            return item.id === goalId;
        });

        if (!goal) return;

        const remaining = goal.target - goal.saved;

        if (remaining <= 0) {
            alert("Congratulations! You reached this goal.");
            return;
        }

        const amount = Number(
            prompt("How much would you like to add to this goal?")
        );

        if (!Number.isFinite(amount) || amount <= 0) {
            return;
        }

        goal.saved = Math.min(
            goal.target,
            goal.saved + amount
        );

    }

    if (action === "delete") {

        const confirmed = confirm("Delete this savings goal?");

        if (!confirmed) return;

        goals = goals.filter(function(goal) {
            return goal.id !== goalId;
        });

    }

    saveData();

    displayGoals();

});

// ============================================
// 14. CHARTS
// ============================================

let expenseChart = null;
let comparisonChart = null;

const categoryColors = [
    "#9472dc",
    "#b79ae9",
    "#e3a8d5",
    "#f0c68e",
    "#91c9b4",
    "#91b8e9",
    "#ed9b9b",
    "#c4b5a5",
    "#aaa2bb"
];

function updateCharts() {

    // Calculate expenses for each category this month.

    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense" &&
            isCurrentMonth(transaction)) {

            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                transaction.amount;

        }

    });

    const categories = Object.keys(categoryTotals);

    const amounts = Object.values(categoryTotals);

    // Destroy old chart before creating a new one.

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "doughnut",

            data: {
                labels: categories.length ? categories : ["No expenses"],

                datasets: [{
                    data: amounts.length ? amounts : [1],
                    backgroundColor: categoryColors,
                    borderWidth: 0,
                    hoverOffset: 8
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                if (!categories.length) {
                                    return "No expenses recorded";
                                }

                                return context.label + ": " +
                                    formatMoney(context.raw);
                            }
                        }
                    }
                },

                cutout: "68%"
            }
        }
    );

    // Calculate monthly income and expenses.

    const monthIncome = transactions
        .filter(function(transaction) {
            return transaction.type === "income" &&
                isCurrentMonth(transaction);
        })
        .reduce(function(total, transaction) {
            return total + transaction.amount;
        }, 0);

    const monthExpense = transactions
        .filter(function(transaction) {
            return transaction.type === "expense" &&
                isCurrentMonth(transaction);
        })
        .reduce(function(total, transaction) {
            return total + transaction.amount;
        }, 0);

    if (comparisonChart) {
        comparisonChart.destroy();
    }

    comparisonChart = new Chart(
        document.getElementById("comparisonChart"),
        {
            type: "bar",

            data: {
                labels: ["This Month"],

                datasets: [
                    {
                        label: "Income",
                        data: [monthIncome],
                        backgroundColor: "#9472dc",
                        borderRadius: 8
                    },
                    {
                        label: "Expenses",
                        data: [monthExpense],
                        backgroundColor: "#e8a0b0",
                        borderRadius: 8
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );

}

// ============================================
// 15. DARK MODE
// ============================================

const themeToggle = document.getElementById("themeToggle");

// Restore the previously selected theme.

if (localStorage.getItem("spendlyTheme") === "dark") {
    document.body.classList.add("dark");
    updateThemeButton();
}

// Switch between light and dark themes.

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const currentTheme =
        document.body.classList.contains("dark") ? "dark" : "light";

    localStorage.setItem("spendlyTheme", currentTheme);

    updateThemeButton();

});

// Update the theme button icon and text.

function updateThemeButton() {

    const isDark = document.body.classList.contains("dark");

    themeToggle.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i> Light Mode'
        : '<i class="fa-solid fa-moon"></i> Dark Mode';

}

// ============================================
// 16. INITIALIZE APPLICATION
// ============================================

// Load all saved information when the page opens.

updateDashboard();
