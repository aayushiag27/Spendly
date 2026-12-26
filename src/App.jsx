import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import Analytics from "./Analytics";
import WalletPage from "./Wallet";
import SettingsPage from "./Settings";
import Transactions from "./Transactions";
import Notifications from "./Notifications";
import Recurring from "./Recurring";
import Goals from "./Goals";
import Bills from "./Bills";
import CategoryBudgets from "./CategoryBudgets";
import SpendingInsights from "./SpendingInsights";
import Reports from "./Reports";
import FinancialCalendar from "./FinancialCalendar";
import { Repeat } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Coffee,
  ShoppingBag,
  Home,
  CircleDollarSign,
  X,
  Trash2,
  Pencil,
  Gift,
  GraduationCap,
  Car,
  BriefcaseBusiness,
  Download,
  Receipt,
  PiggyBank,
  Lightbulb,
  FileText,
   CalendarDays,
} from "lucide-react";

import "./App.css";

const initialTransactions = [
  { id: 1, title: "Coffee & Snacks", amount: 250, type: "expense", category: "Food & Drinks", date: "2026-12-20" },
  { id: 2, title: "Shopping", amount: 1200, type: "expense", category: "Shopping", date: "2026-12-19" },
  { id: 3, title: "House Expenses", amount: 2000, type: "expense", category: "Home", date: "2026-12-18" },
  { id: 4, title: "Monthly Allowance", amount: 32000, type: "income", category: "Salary", date: "2026-12-17" },
  { id: 5, title: "Groceries", amount: 2000, type: "expense", category: "Shopping", date: "2026-12-16" },
  { id: 6, title: "Restaurant", amount: 750, type: "expense", category: "Food & Drinks", date: "2026-12-15" },
];

const categoryIcons = {
  "Food & Drinks": Coffee,
  Shopping: ShoppingBag,
  Home: Home,
  Salary: CircleDollarSign,
  Education: GraduationCap,
  Transport: Car,
  Gift: Gift,
  Other: BriefcaseBusiness,
};

function App() {
  const location = useLocation();
  // TRANSACTIONS + LOCAL STORAGE
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem(
        "spendly-transactions"
      );

      return savedTransactions
        ? JSON.parse(savedTransactions)
        : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "spendly-transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  const [showModal, setShowModal] = useState(false);
const [showNotifications, setShowNotifications] = useState(false);

  const [editingTransactionId, setEditingTransactionId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [filter, setFilter] = useState("all");
const [searchTerm, setSearchTerm] = useState("");
  // FORM DATA
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food & Drinks",
    date: new Date().toLocaleDateString("en-CA"),
  });

  // FINANCIAL CALCULATIONS
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpenses;

const [monthlyBudget, setMonthlyBudget] = useState(() => {
  const savedBudget = localStorage.getItem("spendly-budget");
  return savedBudget ? Number(savedBudget) : 20000;
});


const saveBudget = (value) => {
  const amount = Number(value);

  if (amount >= 0) {
    setMonthlyBudget(amount);
    localStorage.setItem("spendly-budget", String(amount));
  }
};

const currentMonth = new Date().toISOString().slice(0, 7);

const monthlyTransactions = transactions.filter(
  (item) => item.date.startsWith(currentMonth)
);

const monthlyIncome = monthlyTransactions
  .filter((item) => item.type === "income")
  .reduce((sum, item) => sum + item.amount, 0);

const monthlyExpenses = monthlyTransactions
  .filter((item) => item.type === "expense")
  .reduce((sum, item) => sum + item.amount, 0);
// MONTHLY BUDGET

const budgetSpent = monthlyExpenses;

const budgetRemaining = monthlyBudget - budgetSpent;

const budgetPercentage =
  monthlyBudget > 0
    ? Math.min((budgetSpent / monthlyBudget) * 100, 100)
    : 0;
const savings = monthlyIncome - monthlyExpenses;

const savingsPercentage =
  monthlyIncome > 0
    ? Math.round((savings / monthlyIncome) * 100)
    : 0;

// EXPENSE CATEGORY BREAKDOWN
const categoryExpenses = Object.values(
  monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce((result, item) => {
      if (!result[item.category]) {
        result[item.category] = {
          name: item.category,
          value: 0,
        };
      }

      result[item.category].value += item.amount;
      return result;
    }, {})
);

const chartColors = [
  "#8060c9",
  "#ffad9e",
  "#f5cf70",
  "#8ac9b8",
  "#91a9e8",
  "#d69acb",
  "#a8b4c2",
];
  
  const filteredTransactions = transactions.filter((item) => {
  const matchesFilter =
    filter === "all" || item.type === filter;

  const matchesSearch = item.title
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  return matchesFilter && matchesSearch;
});

  const formatMoney = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
// EDIT TRANSACTION
const editTransaction = (item) => {
  setFormData({
    title: item.title,
    amount: String(item.amount),
    type: item.type,
    category: item.category,
    date: item.date,
  });

  setEditingTransactionId(item.id);
  setShowModal(true);
};
  // ADD TRANSACTION
const addTransaction = (e) => {
  e.preventDefault();

  const transactionData = {
    title: formData.title.trim(),
    amount: Number(formData.amount),
    type: formData.type,
    category: formData.category,
    date: formData.date,
  };

  if (editingTransactionId !== null) {
    // UPDATE EXISTING TRANSACTION
    setTransactions((previous) =>
      previous.map((item) =>
        item.id === editingTransactionId
          ? { ...item, ...transactionData }
          : item
      )
    );
  } else {
    // ADD NEW TRANSACTION
    const newTransaction = {
      id: Date.now(),
      ...transactionData,
    };

    setTransactions((previous) => [
      newTransaction,
      ...previous,
    ]);

    // CHECK NOTIFICATION PREFERENCES
    const savedPreferences = JSON.parse(
      localStorage.getItem("spendly-notification-preferences") ||
        '{"transactionAlerts":true}'
    );

    if (savedPreferences.transactionAlerts) {
      const existingNotifications = JSON.parse(
        localStorage.getItem("spendly-notifications") || "[]"
      );

      const newNotification = {
        id: Date.now() + 1,
        type: "transaction",
        title:
          transactionData.type === "income"
            ? "Income Added"
            : "Expense Added",
        message: `${transactionData.title} — ₹${transactionData.amount.toLocaleString("en-IN")} added successfully.`,
        date: new Date().toLocaleString("en-IN"),
        read: false,
      };

      localStorage.setItem(
        "spendly-notifications",
        JSON.stringify([
          newNotification,
          ...existingNotifications,
        ])
      );

      window.dispatchEvent(new Event("spendly-notifications-updated"));
    }
  }
  setFormData({
    title: "",
    amount: "",
    type: "expense",
    category: "Food & Drinks",
    date: new Date().toLocaleDateString("en-CA"),
  });

  setEditingTransactionId(null);
  setShowModal(false);
};
  // DELETE TRANSACTION
  const deleteTransaction = (id) => {
  setTransactions((previous) =>
    previous.filter((item) => item.id !== id)
  );

  setDeleteConfirmId(null);
};
// EXPORT TRANSACTIONS TO CSV
const exportTransactions = () => {
  if (transactions.length === 0) {
    alert("No transactions available to export!");
    return;
  }

  const headers = ["Title", "Amount", "Type", "Category", "Date"];

  const rows = transactions.map((item) => [
    item.title,
    item.amount,
    item.type,
    item.category,
    item.date,
  ]);

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "spendly-transactions.csv";
  link.click();

  URL.revokeObjectURL(url);
};
  // CATEGORY ICON
  const getCategoryIcon = (category) => {
    return categoryIcons[category] || BriefcaseBusiness;
  };

  // DATE FORMAT
  const formatDate = (date) => {
    return new Date(`${date}T12:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
      }
    );
  };

  return (
<div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <Wallet size={25} />
          </div>
          <h2>
            Spendly<span>.</span>
          </h2>
        </div>

        <p className="menu-heading">MENU</p>

        <nav className="navigation">
         <NavLink
  to="/"
  end
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <LayoutDashboard size={20} />
  Dashboard
</NavLink>

         <NavLink
  to="/transactions"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <ArrowLeftRight size={20} />
  Transactions
</NavLink>
<NavLink
  to="/category-budgets"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <PiggyBank size={20} />
  <span>Category Budgets</span>
</NavLink>
<NavLink
  to="/spending-insights"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <Lightbulb size={20} />
  <span>Spending Insights</span>
</NavLink>
<NavLink
  to="/reports"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <FileText size={20} />
  <span>Financial Reports</span>
</NavLink>
<NavLink
  to="/financial-calendar"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <CalendarDays size={20} />
  <span>Financial Calendar</span>
</NavLink>
       <NavLink
  to="/wallet"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <Wallet size={20} />
  My Wallet
</NavLink>
<NavLink
  to="/goals"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <Target size={20} />
  <span>Financial Goals</span>
</NavLink>
<NavLink
  to="/bills"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <Receipt size={20} />
  <span>Bill Reminders</span>
</NavLink>
          <NavLink
  to="/analytics"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <ChartNoAxesCombined size={20} />
  Analytics
</NavLink>
<NavLink
  to="/recurring"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <Repeat size={20} />
  Recurring
</NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink
  to="/settings"
  className={({ isActive }) =>
    isActive ? "nav-item active" : "nav-item"
  }
>
  <Settings size={20} />
  Settings
</NavLink>

          <div className="profile">
            <div className="profile-avatar">A</div>
            <div>
              <h4>Aayushi</h4>
              <p>Personal Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
{location.pathname === "/analytics" ? (
  <Analytics
    transactions={transactions}
    formatMoney={formatMoney}
  />
) : location.pathname === "/wallet" ? (
  <WalletPage
    transactions={transactions}
    formatMoney={formatMoney}
  />
) : location.pathname === "/settings" ? (
  <SettingsPage />
  ) : location.pathname === "/goals" ? (
  <Goals />
  ) : location.pathname === "/bills" ? (
  <Bills />
  ) : location.pathname === "/category-budgets" ? (
  <CategoryBudgets />
  ) : location.pathname === "/spending-insights" ? (
  <SpendingInsights />
 ) : location.pathname === "/reports" ? (
  <Reports />
) : location.pathname === "/financial-calendar" ? (
  <FinancialCalendar />
  ) : location.pathname === "/recurring" ? (
  <Recurring
    onAddTransactions={(newTransactions) => {
      setTransactions((previous) => [
        ...newTransactions,
        ...previous,
      ]);
    }}
  />
) : location.pathname === "/transactions" ? (
  <Transactions
    transactions={transactions}
    formatMoney={formatMoney}
    onAdd={() => {
      setEditingTransactionId(null);
      setFormData({
        title: "",
        amount: "",
        type: "expense",
        category: "Food & Drinks",
        date: new Date().toLocaleDateString("en-CA"),
      });
      setShowModal(true);
    }}
    onEdit={editTransaction}
    onDelete={(id) => setDeleteConfirmId(id)}
    onExport={exportTransactions}
  />
) : (
  <>
        <header className="topbar">
          <div>
            <p className="date-label">
              SUNDAY, 20 DECEMBER 2026
            </p>
            <h1>Dashboard</h1>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
  <Search size={18} />
  <input
    type="text"
    placeholder="Search transactions..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
  {searchTerm && (
    <button onClick={() => setSearchTerm("")}>
      <X size={16} />
    </button>
  )}
</div>

          <button
  className="icon-button"
  aria-label="Notifications"
  onClick={() => setShowNotifications(true)}
>
  <Bell size={19} />
</button>


            <button
              className="add-button"
              onClick={() => setShowModal(true)}
            >
              <Plus size={19} />
              Add Transaction
            </button>
            <button
  className="export-button"
  onClick={exportTransactions}
>
  <Download size={18} />
  Export CSV
</button>
          </div>
        </header>

        {/* WELCOME */}
        <section className="welcome-section">
          <div>
            <p>YOUR FINANCIAL OVERVIEW</p>
            <h2>Hey Aayushi! 👋</h2>
            <h3>
              Let's make your money work smarter.
            </h3>
          </div>

          <div className="welcome-decoration">
            💸
          </div>
        </section>

        {/* SUMMARY CARDS */}
        <section className="summary-grid">

          <div className="summary-card balance-card">
            <div className="card-top">
              <span>Total Balance</span>
              <div className="card-icon">
                <Wallet />
              </div>
            </div>

            <h2>{formatMoney(balance)}</h2>
            <p>Available in your account</p>
          </div>

          <div className="summary-card income-card">
            <div className="card-top">
              <span>Total Income</span>
              <div className="card-icon">
                <ArrowUpRight />
              </div>
            </div>

            <h2>{formatMoney(totalIncome)}</h2>
            <p>Total money received</p>
          </div>

          <div className="summary-card expense-card">
            <div className="card-top">
              <span>Total Expenses</span>
              <div className="card-icon">
                <ArrowDownRight />
              </div>
            </div>

            <h2>{formatMoney(totalExpenses)}</h2>
            <p>Total money spent</p>
          </div>

        </section>
{/* MONTHLY SUMMARY */}
<section className="monthly-summary">
  <div className="monthly-heading">
    <div>
      <p>THIS MONTH</p>
      <h2>Monthly Overview</h2>
    </div>
    <span>📅 {new Date().toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    })}</span>
  </div>

  <div className="monthly-grid">
    <div className="monthly-card">
      <p>Monthly Income</p>
      <h3>{formatMoney(monthlyIncome)}</h3>
    </div>

    <div className="monthly-card">
      <p>Monthly Expenses</p>
      <h3>{formatMoney(monthlyExpenses)}</h3>
    </div>

    <div className="monthly-card">
      <p>Monthly Savings</p>
      <h3>{formatMoney(savings)}</h3>
      <span>{savingsPercentage}% savings rate</span>
    </div>
  </div>
</section>

{/* BUDGET TRACKER */}
<section className="budget-section">
  <div className="budget-heading">
    <div>
      <p>MONTHLY BUDGET</p>
      <h2>Budget Tracker</h2>
    </div>

    <div className="budget-input">
      <span>₹</span>
      <input
        type="number"
        min="0"
        value={monthlyBudget}
        onChange={(e) => saveBudget(e.target.value)}
      />
    </div>
  </div>

  <div className="budget-details">
    <div>
      <span>Spent</span>
      <strong>{formatMoney(budgetSpent)}</strong>
    </div>

    <div>
      <span>Remaining</span>
      <strong>{formatMoney(budgetRemaining)}</strong>
    </div>
  </div>

  <div className="budget-progress">
    <div
      className="budget-progress-fill"
      style={{ width: `${budgetPercentage}%` }}
    />
  </div>

  <p className="budget-message">
    {budgetRemaining >= 0
      ? `${formatMoney(budgetRemaining)} remaining this month`
      : `${formatMoney(Math.abs(budgetRemaining))} over budget`}
  </p>
</section>

{/* EXPENSE BREAKDOWN */}
<section className="chart-section">
  <div className="chart-heading">
    <div>
      <p>WHERE YOUR MONEY GOES</p>
      <h2>Expense Breakdown</h2>
    </div>
    <span>This Month</span>
  </div>

  {categoryExpenses.length === 0 ? (
    <p className="chart-empty">No expenses recorded this month.</p>
  ) : (
    <div className="chart-content">
     
<div className="donut-chart">
  <PieChart width={300} height={260}>
    <Pie
      data={categoryExpenses}
      dataKey="value"
      nameKey="name"
      cx="50%"
      cy="50%"
      innerRadius={65}
      outerRadius={100}
      paddingAngle={4}
    >
      {categoryExpenses.map((entry, index) => (
        <Cell
          key={entry.name}
          fill={chartColors[index % chartColors.length]}
        />
      ))}
    </Pie>

    <Tooltip formatter={(value) => formatMoney(value)} />
  </PieChart>
</div>

      <div className="chart-legend">
        {categoryExpenses.map((item, index) => (
          <div className="legend-item" key={item.name}>
            <span
              className="legend-dot"
              style={{
                backgroundColor:
                  chartColors[index % chartColors.length],
              }}
            />
            <span>{item.name}</span>
            <strong>{formatMoney(item.value)}</strong>
          </div>
        ))}
      </div>
    </div>
  )}
</section>
        {/* TRANSACTIONS */}
      <section className="transactions-section" id="transactions">

          <div className="section-heading">
            <div>
              <p>YOUR ACTIVITY</p>
              <h2>Recent Transactions</h2>
            </div>
<div className="filter-buttons">
  <button
    className={filter === "all" ? "filter-button active" : "filter-button"}
    onClick={() => setFilter("all")}
  >
    All
  </button>

  <button
    className={filter === "income" ? "filter-button active" : "filter-button"}
    onClick={() => setFilter("income")}
  >
    Income
  </button>

  <button
    className={filter === "expense" ? "filter-button active" : "filter-button"}
    onClick={() => setFilter("expense")}
  >
    Expenses
  </button>
</div>
            <span className="view-all">
              {transactions.length} transactions
            </span>
          </div>

          <div className="transaction-list">

            {filteredTransactions.length === 0 ? (
              <div className="empty-state">
                <Wallet size={38} />
                <h3>No transactions found!</h3>
<p>Try another filter or add a transaction.</p>
              </div>
            ) : (
             filteredTransactions.map((item) => {
                const Icon = getCategoryIcon(item.category);

                return (
                  <div
                    className="transaction"
                    key={item.id}
                  >
                    <div
                      className={`transaction-icon ${
                        item.type === "income"
                          ? "salary"
                          : item.category === "Food & Drinks"
                            ? "food"
                            : item.category === "Shopping"
                              ? "shopping"
                              : item.category === "Home"
                                ? "home"
                                : "dining"
                      }`}
                    >
                      <Icon size={20} />
                    </div>

                    <div className="transaction-info">
                      <h4>{item.title}</h4>
                      <p>
                        {item.category} · {formatDate(item.date)}
                      </p>
                    </div>

                    <strong
                      className={
                        item.type === "income"
                          ? "positive"
                          : "negative"
                      }
                    >
                      {item.type === "income" ? "+" : "−"}
                      {formatMoney(item.amount)}
                    </strong>
<button
  className="edit-button"
  onClick={() => editTransaction(item)}
  aria-label={`Edit ${item.title}`}
  title="Edit transaction"
>
  <Pencil size={16} />
</button>
                    <button
                      className="delete-button"
                    onClick={() => setDeleteConfirmId(item.id)}
                      aria-label={`Delete ${item.title}`}
                      title="Delete transaction"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })
            )}

                      </div>
        </section>
        </>
      )}
      </main>

      {/* NOTIFICATIONS PANEL */}
      <Notifications
        open={showNotifications}
        onClose={() => setShowNotifications(false)}
      />      
 {/* ADD TRANSACTION MODAL */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="transaction-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">
              <div>
                <p>MANAGE YOUR MONEY</p>
              <h2>
  {editingTransactionId !== null
    ? "Edit Transaction"
    : "Add Transaction"}
</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={addTransaction}>

              <label>Transaction Title</label>
              <input
                type="text"
                placeholder="e.g. Shopping, Salary..."
                value={formData.title}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    title: e.target.value,
                  })
                }
                required
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    amount: e.target.value,
                  })
                }
                required
              />

              <label>Transaction Type</label>

              <div className="type-selector">
                <button
                  type="button"
                  className={
                    formData.type === "expense"
                      ? "type-option selected-expense"
                      : "type-option"
                  }
                  onClick={() =>
                    setFormData({
                      ...formData,
                      type: "expense",
                    })
                  }
                >
                  <ArrowDownRight size={18} />
                  Expense
                </button>

                <button
                  type="button"
                  className={
                    formData.type === "income"
                      ? "type-option selected-income"
                      : "type-option"
                  }
                  onClick={() =>
                    setFormData({
                      ...formData,
                      type: "income",
                    })
                  }
                >
                  <ArrowUpRight size={18} />
                  Income
                </button>
              </div>

              <label>Category</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                  })
                }
              >
                <option>Food & Drinks</option>
                <option>Shopping</option>
                <option>Home</option>
                <option>Salary</option>
                <option>Education</option>
                <option>Transport</option>
                <option>Gift</option>
                <option>Other</option>
              </select>

              <label>Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    date: e.target.value,
                  })
                }
                required
              />

              <button
                type="submit"
                className="save-transaction"
              >
                <Plus size={18} />
               {editingTransactionId !== null
  ? "Update Transaction"
  : "Save Transaction"}
              </button>

            </form>
          </div>
        </div>
      )}
{deleteConfirmId !== null && (
  <div
    className="modal-overlay"
    onClick={() => setDeleteConfirmId(null)}
  >
    <div
      className="transaction-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modal-heading">
        <div>
          <p>PLEASE CONFIRM</p>
          <h2>Delete Transaction?</h2>
        </div>

        <button
          className="modal-close"
          onClick={() => setDeleteConfirmId(null)}
        >
          <X size={21} />
        </button>
      </div>

      <p>
        Are you sure you want to delete this transaction?
        This action cannot be undone.
      </p>

      <div className="delete-confirm-actions">
        <button
          type="button"
          onClick={() => setDeleteConfirmId(null)}
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => deleteTransaction(deleteConfirmId)}
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default App;
