
import { useEffect, useMemo, useState } from "react";
import {
  Wallet as WalletIcon,
  TrendingUp,
  Target,
  PiggyBank,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import "./Wallet.css";

const defaultGoals = [
  { id: 1, name: "Emergency Fund", target: 20000, saved: 8000 },
  { id: 2, name: "New Laptop", target: 60000, saved: 15000 },
  { id: 3, name: "Travel Fund", target: 15000, saved: 5000 },
];

function Wallet({ transactions, formatMoney }) {
  const [goals, setGoals] = useState(() => {
    try {
      const stored = localStorage.getItem("spendly-savings-goals");
      return stored ? JSON.parse(stored) : defaultGoals;
    } catch {
      return defaultGoals;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    target: "",
    saved: "",
  });

  useEffect(() => {
    localStorage.setItem("spendly-savings-goals", JSON.stringify(goals));
  }, [goals]);

  const income = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const expenses = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const balance = income - expenses;
  const savingsRate =
    income > 0 ? Math.max(0, (balance / income) * 100) : 0;

  const openAddForm = () => {
    setEditingId(null);
    setFormData({ name: "", target: "", saved: "" });
    setShowForm(true);
  };

  const openEditForm = (goal) => {
    setEditingId(goal.id);
    setFormData({
      name: goal.name,
      target: String(goal.target),
      saved: String(goal.saved),
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const target = Number(formData.target);
    const saved = Number(formData.saved);

    if (
      !formData.name.trim() ||
      !Number.isFinite(target) ||
      !Number.isFinite(saved) ||
      target <= 0 ||
      saved < 0
    ) {
      alert("Please enter valid goal details.");
      return;
    }

    const updatedGoal = {
      id: editingId ?? Date.now(),
      name: formData.name.trim(),
      target,
      saved,
    };

    if (editingId !== null) {
      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingId ? updatedGoal : goal
        )
      );
    } else {
      setGoals((previous) => [...previous, updatedGoal]);
    }

    setShowForm(false);
    setEditingId(null);
  };

  const deleteGoal = (id) => {
    if (window.confirm("Are you sure you want to delete this goal?")) {
      setGoals((previous) => previous.filter((goal) => goal.id !== id));
    }
  };

  return (
    <div className="wallet-page">
      <header className="wallet-header">
        <div>
          <p>YOUR MONEY, YOUR FUTURE</p>
          <h1>My Wallet</h1>
          <span>Keep track of your money and savings goals.</span>
        </div>
      </header>

      <section className="wallet-balance-card">
        <div className="wallet-balance-top">
          <div>
            <p>Total Available Balance</p>
            <h2>{formatMoney(balance)}</h2>
          </div>
          <div className="wallet-main-icon">
            <WalletIcon size={28} />
          </div>
        </div>
        <div className="wallet-balance-footer">
          <span>Income: {formatMoney(income)}</span>
          <span>Expenses: {formatMoney(expenses)}</span>
        </div>
      </section>

      <section className="wallet-stats">
        <div className="wallet-stat-card">
          <TrendingUp />
          <p>Total Income</p>
          <h3>{formatMoney(income)}</h3>
        </div>

        <div className="wallet-stat-card">
          <PiggyBank />
          <p>Net Savings</p>
          <h3>{formatMoney(balance)}</h3>
        </div>

        <div className="wallet-stat-card">
          <Target />
          <p>Savings Rate</p>
          <h3>{savingsRate.toFixed(1)}%</h3>
        </div>
      </section>

      <section className="wallet-goals">
        <div className="wallet-section-heading">
          <div>
            <p>PLAN SOMETHING GREAT</p>
            <h2>Your Savings Goals</h2>
          </div>

          <button type="button" onClick={openAddForm}>
            <Plus size={17} />
            Add Goal
          </button>
        </div>

        <p>{goals.length} goals</p>

        {goals.length === 0 ? (
          <p>No savings goals yet. Add your first goal!</p>
        ) : (
          <div className="wallet-goal-list">
            {goals.map((goal) => {
              const progress = Math.min(
                (goal.saved / goal.target) * 100,
                100
              );

              return (
                <div className="wallet-goal-card" key={goal.id}>
                  <div className="wallet-goal-heading">
                    <h3>{goal.name}</h3>
                    <span>{progress.toFixed(0)}%</span>
                  </div>

                  <div className="wallet-progress-track">
                    <div
                      className="wallet-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="wallet-goal-amounts">
                    <span>{formatMoney(goal.saved)} saved</span>
                    <span>Target: {formatMoney(goal.target)}</span>
                  </div>

                  <div className="wallet-goal-actions">
                    <button type="button" onClick={() => openEditForm(goal)}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button type="button" onClick={() => deleteGoal(goal.id)}>
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showForm && (
        <div className="wallet-modal-overlay">
          <form className="wallet-goal-form" onSubmit={handleSubmit}>
            <div className="wallet-form-heading">
              <h2>{editingId !== null ? "Edit Goal" : "Create New Goal"}</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label>Goal Name</label>
            <input
              type="text"
              placeholder="e.g. New Laptop"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />

            <label>Target Amount (₹)</label>
            <input
              type="number"
              min="1"
              placeholder="e.g. 50000"
              value={formData.target}
              onChange={(e) =>
                setFormData({ ...formData, target: e.target.value })
              }
              required
            />

            <label>Amount Saved (₹)</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 5000"
              value={formData.saved}
              onChange={(e) =>
                setFormData({ ...formData, saved: e.target.value })
              }
              required
            />

            <div className="wallet-form-actions">
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit">
                {editingId !== null ? "Save Changes" : "Create Goal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Wallet;
