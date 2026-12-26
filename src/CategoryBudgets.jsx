
import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Utensils,
  ShoppingBag,
  Car,
  Home,
  HeartPulse,
  GraduationCap,
  Receipt,
  Wallet,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import "./CategoryBudgets.css";

const categories = [
  { name: "Food", icon: Utensils, color: "#ffad9e" },
  { name: "Shopping", icon: ShoppingBag, color: "#b69ae8" },
  { name: "Travel", icon: Car, color: "#91a9e8" },
  { name: "Utilities", icon: Home, color: "#8ac9b8" },
  { name: "Health", icon: HeartPulse, color: "#e69acb" },
  { name: "Education", icon: GraduationCap, color: "#f5cf70" },
  { name: "Other", icon: Receipt, color: "#a8b4c2" },
];

function CategoryBudgets() {
  const [budgets, setBudgets] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendly-category-budgets")
      ) || [];
    } catch {
      return [];
    }
  });

  const [transactions] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendly-transactions")
      ) || [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const emptyForm = {
    category: "Food",
    limit: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  const saveBudgets = (updated) => {
    setBudgets(updated);
    localStorage.setItem(
      "spendly-category-budgets",
      JSON.stringify(updated)
    );
  };

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const getSpent = (category) => {
    const now = new Date();

    return transactions
      .filter((item) => {
        const itemDate = new Date(item.date);
        return (
          item.type === "expense" &&
          item.category?.toLowerCase() === category.toLowerCase() &&
          itemDate.getMonth() === now.getMonth() &&
          itemDate.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, item) => sum + Number(item.amount), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const existing = budgets.find(
      (item) =>
        item.category === formData.category &&
        item.id !== editingId
    );

    if (existing) {
      alert("A budget for this category already exists.");
      return;
    }

    const updatedBudget = {
      id: editingId || Date.now(),
      category: formData.category,
      limit: Number(formData.limit),
    };

    if (editingId) {
      saveBudgets(
        budgets.map((item) =>
          item.id === editingId ? updatedBudget : item
        )
      );
    } else {
      saveBudgets([...budgets, updatedBudget]);
    }

    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const editBudget = (budget) => {
    setFormData({
      category: budget.category,
      limit: String(budget.limit),
    });
    setEditingId(budget.id);
    setShowForm(true);
  };

  const confirmDelete = () => {
    saveBudgets(
      budgets.filter((item) => item.id !== deleteConfirmId)
    );
    setDeleteConfirmId(null);
  };

  const totalLimit = budgets.reduce(
    (sum, item) => sum + item.limit,
    0
  );

  const totalSpent = budgets.reduce(
    (sum, item) => sum + getSpent(item.category),
    0
  );

  const remaining = totalLimit - totalSpent;

  return (
    <div className="category-budgets-page">
      <div className="category-budgets-header">
        <div>
          <span className="category-budgets-eyebrow">
            PLAN SMARTER, SPEND BETTER
          </span>
          <h1>Category Budgets</h1>
          <p>Set spending limits and stay in control of your money.</p>
        </div>

        <button
          className="category-budget-add"
          onClick={() => {
            setFormData(emptyForm);
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Budget
        </button>
      </div>

      <div className="category-budget-summary">
        <div className="category-budget-summary-card">
          <div className="category-budget-summary-icon purple">
            <Wallet size={21} />
          </div>
          <span>Total Budget</span>
          <h2>{formatMoney(totalLimit)}</h2>
        </div>

        <div className="category-budget-summary-card">
          <div className="category-budget-summary-icon orange">
            <Receipt size={21} />
          </div>
          <span>Total Spent</span>
          <h2>{formatMoney(totalSpent)}</h2>
        </div>

        <div className="category-budget-summary-card">
          <div className="category-budget-summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <span>Remaining</span>
          <h2>{formatMoney(remaining)}</h2>
        </div>
      </div>

      {showForm && (
        <form
          className="category-budget-form"
          onSubmit={handleSubmit}
        >
          <div className="category-budget-form-heading">
            <h2>{editingId ? "Edit Budget" : "Create Budget"}</h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData(emptyForm);
              }}
            >
              <X size={19} />
            </button>
          </div>

          <div className="category-budget-form-fields">
            <label>
              Category
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value,
                  })
                }
              >
                {categories.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Monthly Limit (₹)
              <input
                type="number"
                min="1"
                placeholder="Enter budget amount"
                value={formData.limit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    limit: e.target.value,
                  })
                }
                required
              />
            </label>
          </div>

          <button type="submit" className="category-budget-save">
            {editingId ? "Update Budget" : "Save Budget"}
          </button>
        </form>
      )}

      <div className="category-budget-list-heading">
        <div>
          <h2>Your Monthly Budgets</h2>
          <p>Monitor spending across your categories.</p>
        </div>
      </div>

      {budgets.length === 0 ? (
        <div className="category-budget-empty">
          <Wallet size={38} />
          <h3>No budgets created yet</h3>
          <p>Create your first category budget to get started.</p>
        </div>
      ) : (
        <div className="category-budget-grid">
          {budgets.map((budget) => {
            const category = categories.find(
              (item) => item.name === budget.category
            );

            const Icon = category?.icon || Receipt;
            const color = category?.color || "#8060c9";
            const spent = getSpent(budget.category);
            const percentage =
              budget.limit > 0
                ? (spent / budget.limit) * 100
                : 0;
            const isOver = percentage > 100;

            return (
              <div className="category-budget-card" key={budget.id}>
                <div className="category-budget-card-top">
                  <div
                    className="category-budget-icon"
                    style={{ background: color }}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="category-budget-actions">
                    <button
                      onClick={() => editBudget(budget)}
                      title="Edit budget"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(budget.id)}
                      title="Delete budget"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{budget.category}</h3>

                <div className="category-budget-amounts">
                  <strong>{formatMoney(spent)}</strong>
                  <span>of {formatMoney(budget.limit)}</span>
                </div>

                <div className="category-budget-progress">
                  <div
                    className={isOver ? "over-budget" : ""}
                    style={{
                      width: `${Math.min(percentage, 100)}%`,
                      background: isOver ? "#e77c7c" : color,
                    }}
                  />
                </div>

                <div className="category-budget-footer">
                  <span>{Math.round(percentage)}% used</span>
                  <span>
                    {formatMoney(Math.max(0, budget.limit - spent))} left
                  </span>
                </div>

                {isOver && (
                  <div className="category-budget-warning">
                    <AlertTriangle size={15} />
                    Budget exceeded by {formatMoney(spent - budget.limit)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {deleteConfirmId !== null && (
        <div
          className="category-budget-modal-overlay"
          onClick={() => setDeleteConfirmId(null)}
        >
          <div
            className="category-budget-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Delete Budget?</h2>
            <p>
              Are you sure you want to delete this category budget?
              This action cannot be undone.
            </p>

            <div>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>
              <button type="button" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryBudgets;
