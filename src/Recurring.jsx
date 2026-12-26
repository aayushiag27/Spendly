
import { useEffect, useState } from "react";
import {
  Repeat,
  Plus,
  CalendarDays,
  Trash2,
  CircleDollarSign,
  X,
  CheckCircle2,
} from "lucide-react";
import "./Recurring.css";

const initialRecurring = [
  {
    id: 1,
    title: "House Rent",
    amount: 12000,
    category: "Housing",
    frequency: "Monthly",
    nextDate: "2027-01-01",
    type: "expense",
  },
  {
    id: 2,
    title: "Netflix Subscription",
    amount: 499,
    category: "Entertainment",
    frequency: "Monthly",
    nextDate: "2027-01-05",
    type: "expense",
  },
  {
    id: 3,
    title: "Monthly Allowance",
    amount: 10000,
    category: "Income",
    frequency: "Monthly",
    nextDate: "2027-01-10",
    type: "income",
  },
];

const getLocalDate = (date = new Date()) => {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

// Calculate the next occurrence without skipping month-end dates.
const getNextDate = (dateString, frequency) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (frequency === "Weekly") {
    date.setUTCDate(date.getUTCDate() + 7);
  } else if (frequency === "Monthly") {
    const targetMonth = date.getUTCMonth() + 1;
    const targetYear =
      date.getUTCFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;
    const lastDay = new Date(
      Date.UTC(targetYear, normalizedMonth + 1, 0)
    ).getUTCDate();

    date.setUTCFullYear(
      targetYear,
      normalizedMonth,
      Math.min(day, lastDay)
    );
  } else if (frequency === "Yearly") {
    const targetYear = date.getUTCFullYear() + 1;
    const lastDay = new Date(
      Date.UTC(targetYear, month, 0)
    ).getUTCDate();

    date.setUTCFullYear(targetYear, month - 1, Math.min(day, lastDay));
  }

  return date.toISOString().slice(0, 10);
};

function Recurring({ onAddTransactions }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem("spendly-recurring");
      return saved ? JSON.parse(saved) : initialRecurring;
    } catch {
      return initialRecurring;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "Other",
    frequency: "Monthly",
    nextDate: "",
    type: "expense",
  });

  // Process all transactions that have become due.
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem("spendly-recurring");
      const currentItems = savedItems
        ? JSON.parse(savedItems)
        : items;

      const savedTransactions = JSON.parse(
        localStorage.getItem("spendly-transactions") || "[]"
      );

      const existingKeys = new Set(
        savedTransactions
          .filter((transaction) => transaction.recurringId)
          .map(
            (transaction) =>
              `${transaction.recurringId}-${transaction.date}`
          )
      );

      const today = getLocalDate();
      const generated = [];
      let changed = false;

      const updatedItems = currentItems.map((item) => {
        let nextDate = item.nextDate;
        let occurrences = 0;

        while (nextDate && nextDate <= today) {
          const occurrenceKey = `${item.id}-${nextDate}`;

          if (!existingKeys.has(occurrenceKey)) {
            generated.push({
              id: `recurring-${item.id}-${nextDate}`,
              recurringId: item.id,
              title: item.title,
              amount: Number(item.amount),
              category: item.category,
              type: item.type,
              date: nextDate,
            });

            existingKeys.add(occurrenceKey);
          }

          nextDate = getNextDate(nextDate, item.frequency);
          changed = true;
          occurrences += 1;

          // Safety limit against malformed recurring dates.
          if (occurrences > 1000) break;
        }

        return nextDate !== item.nextDate
          ? { ...item, nextDate }
          : item;
      });

      if (changed) {
        localStorage.setItem(
          "spendly-recurring",
          JSON.stringify(updatedItems)
        );
        setItems(updatedItems);
      }

      if (generated.length > 0) {
        onAddTransactions(generated);
        setNotice(
          `${generated.length} recurring transaction(s) added successfully!`
        );
      }
    } catch (error) {
      console.error("Recurring transaction error:", error);
    }
  }, [onAddTransactions]);

  const saveItems = (updated) => {
    setItems(updated);
    localStorage.setItem(
      "spendly-recurring",
      JSON.stringify(updated)
    );
  };

  const addRecurring = (e) => {
    e.preventDefault();

    const newItem = {
      ...formData,
      id: Date.now(),
      amount: Number(formData.amount),
      title: formData.title.trim(),
    };

    saveItems([...items, newItem]);

    setFormData({
      title: "",
      amount: "",
      category: "Other",
      frequency: "Monthly",
      nextDate: "",
      type: "expense",
    });

    setShowForm(false);
  };

  const deleteRecurring = (id) => {
    saveItems(items.filter((item) => item.id !== id));
  };

  const income = items
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expenses = items
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (date) =>
    new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="recurring-page">
      <div className="recurring-header">
        <div>
          <span className="recurring-eyebrow">
            SMART MONEY MANAGEMENT
          </span>
          <h1>Recurring Transactions</h1>
          <p>Keep track of your regular income and expenses.</p>
        </div>

        <button
          className="recurring-add-button"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Add Recurring
        </button>
      </div>

      {notice && (
        <div className="recurring-notice">
          <CheckCircle2 size={19} />
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="recurring-summary">
        <div className="recurring-summary-card">
          <span>Regular Income</span>
          <h2>{formatMoney(income)}</h2>
        </div>

        <div className="recurring-summary-card">
          <span>Regular Expenses</span>
          <h2>{formatMoney(expenses)}</h2>
        </div>

        <div className="recurring-summary-card">
          <span>Net Amount</span>
          <h2>{formatMoney(income - expenses)}</h2>
        </div>
      </div>

      {showForm && (
        <form className="recurring-form" onSubmit={addRecurring}>
          <div className="recurring-form-heading">
            <h2>New recurring transaction</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
            >
              <X size={19} />
            </button>
          </div>

          <div className="recurring-fields">
            <input
              placeholder="Transaction name"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />

            <input
              type="number"
              placeholder="Amount (₹)"
              min="1"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
            />

            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({ ...formData, type: e.target.value })
              }
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <select
              value={formData.frequency}
              onChange={(e) =>
                setFormData({ ...formData, frequency: e.target.value })
              }
            >
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Yearly</option>
            </select>

            <input
              placeholder="Category"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              required
            />

            <input
              type="date"
              value={formData.nextDate}
              onChange={(e) =>
                setFormData({ ...formData, nextDate: e.target.value })
              }
              required
            />
          </div>

          <button type="submit" className="recurring-save-button">
            Save Recurring Transaction
          </button>
        </form>
      )}

      <div className="recurring-list-section">
        <div className="recurring-list-heading">
          <div>
            <h2>Your scheduled transactions</h2>
            <p>{items.length} recurring transactions</p>
          </div>
          <Repeat size={23} />
        </div>

        {items.length === 0 ? (
          <div className="recurring-empty">
            <CalendarDays size={35} />
            <h3>No recurring transactions yet</h3>
            <p>Add your first recurring transaction to get started.</p>
          </div>
        ) : (
          <div className="recurring-list">
            {items.map((item) => (
              <div className="recurring-item" key={item.id}>
                <div className="recurring-item-icon">
                  <CircleDollarSign size={22} />
                </div>

                <div className="recurring-item-info">
                  <h3>{item.title}</h3>
                  <p>
                    {item.category} · {item.frequency}
                  </p>
                  <span>
                    <CalendarDays size={13} />
                    Next: {formatDate(item.nextDate)}
                  </span>
                </div>

                <div className="recurring-item-right">
                  <strong className={item.type}>
                    {item.type === "income" ? "+" : "−"}
                    {formatMoney(item.amount)}
                  </strong>

                  <button
                    onClick={() => deleteRecurring(item.id)}
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Recurring;
