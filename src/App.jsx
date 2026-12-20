
import { useState } from "react";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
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
  Utensils,
  CircleDollarSign,
  X,
  Trash2,
  Gift,
  GraduationCap,
  Car,
  BriefcaseBusiness,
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
  const [transactions, setTransactions] = useState(initialTransactions);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food & Drinks",
    date: new Date().toLocaleDateString("en-CA"),
  });

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpenses;

  const formatMoney = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const addTransaction = (e) => {
    e.preventDefault();

    const newTransaction = {
      id: Date.now(),
      title: formData.title.trim(),
      amount: Number(formData.amount),
      type: formData.type,
      category: formData.category,
      date: formData.date,
    };

    setTransactions((previous) => [newTransaction, ...previous]);

    setFormData({
      title: "",
      amount: "",
      type: "expense",
      category: "Food & Drinks",
      date: new Date().toLocaleDateString("en-CA"),
    });

    setShowModal(false);
  };

  const deleteTransaction = (id) => {
    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const getCategoryIcon = (category) => {
    return categoryIcons[category] || BriefcaseBusiness;
  };

  const formatDate = (date) => {
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <Wallet size={25} />
          </div>
          <h2>Spendly<span>.</span></h2>
        </div>

        <p className="menu-heading">MENU</p>

        <nav className="navigation">
          <a className="nav-item active" href="#">
            <LayoutDashboard size={20} />
            Dashboard
          </a>

          <a className="nav-item" href="#">
            <ArrowLeftRight size={20} />
            Transactions
          </a>

          <a className="nav-item" href="#">
            <Wallet size={20} />
            My Wallet
          </a>

          <a className="nav-item" href="#">
            <ChartNoAxesCombined size={20} />
            Analytics
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#">
            <Settings size={20} />
            Settings
          </a>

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

        <header className="topbar">
          <div>
            <p className="date-label">SUNDAY, 20 DECEMBER 2026</p>
            <h1>Dashboard</h1>
          </div>

          <div className="topbar-actions">
            <button className="icon-button" aria-label="Search">
              <Search size={19} />
            </button>

            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <button
              className="add-button"
              onClick={() => setShowModal(true)}
            >
              <Plus size={19} />
              Add Transaction
            </button>
          </div>
        </header>

        {/* WELCOME */}
        <section className="welcome-section">
          <div>
            <p>YOUR FINANCIAL OVERVIEW</p>
            <h2>Hey Aayushi! 👋</h2>
            <h3>Let's make your money work smarter.</h3>
          </div>
          <div className="welcome-decoration">💸</div>
        </section>

        {/* SUMMARY CARDS */}
        <section className="summary-grid">

          <div className="summary-card balance-card">
            <div className="card-top">
              <span>Total Balance</span>
              <div className="card-icon"><Wallet /></div>
            </div>
            <h2>{formatMoney(balance)}</h2>
            <p>Available in your account</p>
          </div>

          <div className="summary-card income-card">
            <div className="card-top">
              <span>Total Income</span>
              <div className="card-icon"><ArrowUpRight /></div>
            </div>
            <h2>{formatMoney(totalIncome)}</h2>
            <p>Total money received</p>
          </div>

          <div className="summary-card expense-card">
            <div className="card-top">
              <span>Total Expenses</span>
              <div className="card-icon"><ArrowDownRight /></div>
            </div>
            <h2>{formatMoney(totalExpenses)}</h2>
            <p>Total money spent</p>
          </div>

        </section>

        {/* TRANSACTIONS */}
        <section className="transactions-section">

          <div className="section-heading">
            <div>
              <p>YOUR ACTIVITY</p>
              <h2>Recent Transactions</h2>
            </div>

            <span className="view-all">
              {transactions.length} transactions
            </span>
          </div>

          <div className="transaction-list">

            {transactions.length === 0 ? (
              <div className="empty-state">
                <Wallet size={38} />
                <h3>No transactions yet!</h3>
                <p>Add your first transaction to get started.</p>
              </div>
            ) : (
              transactions.map((item) => {
                const Icon = getCategoryIcon(item.category);

                return (
                  <div className="transaction" key={item.id}>
                    <div className={`transaction-icon ${
                      item.type === "income"
                        ? "salary"
                        : item.category === "Food & Drinks"
                          ? "food"
                          : item.category === "Shopping"
                            ? "shopping"
                            : item.category === "Home"
                              ? "home"
                              : "dining"
                    }`}>
                      <Icon size={20} />
                    </div>

                    <div className="transaction-info">
                      <h4>{item.title}</h4>
                      <p>
                        {item.category} · {formatDate(item.date)}
                      </p>
                    </div>

                    <strong className={
                      item.type === "income" ? "positive" : "negative"
                    }>
                      {item.type === "income" ? "+" : "−"}
                      {formatMoney(item.amount)}
                    </strong>

                    <button
                      className="delete-button"
                      onClick={() => deleteTransaction(item.id)}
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

      </main>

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
                <h2>Add Transaction</h2>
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

              <button type="submit" className="save-transaction">
                <Plus size={18} />
                Save Transaction
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
