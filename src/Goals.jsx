
import { useState } from "react";
import {
  Target,
  Plus,
  X,
  Trash2,
  Pencil,
  Wallet,
  Trophy,
} from "lucide-react";
import "./Goals.css";

const initialGoals = [
  {
    id: 1,
    title: "New Laptop",
    target: 60000,
    saved: 18000,
    deadline: "2027-06-30",
    icon: "💻",
  },
  {
    id: 2,
    title: "Dream Vacation",
    target: 40000,
    saved: 12000,
    deadline: "2027-12-31",
    icon: "✈️",
  },
  {
    id: 3,
    title: "Emergency Fund",
    target: 50000,
    saved: 25000,
    deadline: "2027-08-31",
    icon: "🛟",
  },
];

function Goals() {
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem("spendly-goals");
      return saved ? JSON.parse(saved) : initialGoals;
    } catch {
      return initialGoals;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addingMoneyId, setAddingMoneyId] = useState(null);
  const [amountToAdd, setAmountToAdd] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    target: "",
    saved: "0",
    deadline: "",
    icon: "🎯",
  });

  const saveGoals = (updatedGoals) => {
    setGoals(updatedGoals);
    localStorage.setItem("spendly-goals", JSON.stringify(updatedGoals));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      target: "",
      saved: "0",
      deadline: "",
      icon: "🎯",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const goal = {
      ...formData,
      id: editingId || Date.now(),
      target: Number(formData.target),
      saved: Number(formData.saved),
    };

    if (editingId) {
      saveGoals(goals.map((item) => item.id === editingId ? goal : item));
    } else {
      saveGoals([...goals, goal]);
    }

    resetForm();
  };

  const editGoal = (goal) => {
    setFormData({
      title: goal.title,
      target: String(goal.target),
      saved: String(goal.saved),
      deadline: goal.deadline,
      icon: goal.icon,
    });
    setEditingId(goal.id);
    setShowForm(true);
  };

  const deleteGoal = (id) => {
    if (window.confirm("Delete this savings goal?")) {
      saveGoals(goals.filter((goal) => goal.id !== id));
    }
  };

  const addMoney = (id) => {
    const amount = Number(amountToAdd);

    if (!amount || amount <= 0) return;

    saveGoals(
      goals.map((goal) =>
        goal.id === id
          ? { ...goal, saved: Math.min(goal.saved + amount, goal.target) }
          : goal
      )
    );

    setAmountToAdd("");
    setAddingMoneyId(null);
  };

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const totalTarget = goals.reduce((sum, goal) => sum + goal.target, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.saved, 0);
  const completedGoals = goals.filter(
    (goal) => goal.saved >= goal.target
  ).length;

  return (
    <div className="goals-page">
      <div className="goals-header">
        <div>
          <span className="goals-eyebrow">YOUR FUTURE, YOUR PLAN</span>
          <h1>Financial Goals</h1>
          <p>Small savings today, big achievements tomorrow.</p>
        </div>

        <button
          className="goals-add-button"
          onClick={() => {
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Create Goal
        </button>
      </div>

      <div className="goals-summary">
        <div className="goals-summary-card">
          <div className="goals-summary-icon purple">
            <Target size={21} />
          </div>
          <span>Total Target</span>
          <h2>{formatMoney(totalTarget)}</h2>
        </div>

        <div className="goals-summary-card">
          <div className="goals-summary-icon green">
            <Wallet size={21} />
          </div>
          <span>Total Saved</span>
          <h2>{formatMoney(totalSaved)}</h2>
        </div>

        <div className="goals-summary-card">
          <div className="goals-summary-icon yellow">
            <Trophy size={21} />
          </div>
          <span>Goals Completed</span>
          <h2>{completedGoals} / {goals.length}</h2>
        </div>
      </div>

      {showForm && (
        <form className="goals-form" onSubmit={handleSubmit}>
          <div className="goals-form-heading">
            <h2>{editingId ? "Edit Goal" : "Create a New Goal"}</h2>
            <button type="button" onClick={resetForm}>
              <X size={19} />
            </button>
          </div>

          <div className="goals-form-fields">
            <input
              placeholder="Goal name (e.g. New Laptop)"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />

            <input
              type="number"
              min="1"
              placeholder="Target amount (₹)"
              value={formData.target}
              onChange={(e) =>
                setFormData({ ...formData, target: e.target.value })
              }
              required
            />

            <input
              type="number"
              min="0"
              placeholder="Already saved (₹)"
              value={formData.saved}
              onChange={(e) =>
                setFormData({ ...formData, saved: e.target.value })
              }
              required
            />

            <input
              type="date"
              value={formData.deadline}
              onChange={(e) =>
                setFormData({ ...formData, deadline: e.target.value })
              }
              required
            />

            <select
              value={formData.icon}
              onChange={(e) =>
                setFormData({ ...formData, icon: e.target.value })
              }
            >
              <option value="🎯">🎯 General</option>
              <option value="💻">💻 Laptop</option>
              <option value="📱">📱 Phone</option>
              <option value="✈️">✈️ Travel</option>
              <option value="🏠">🏠 Home</option>
              <option value="🛟">🛟 Emergency</option>
              <option value="🎓">🎓 Education</option>
            </select>
          </div>

          <button type="submit" className="goals-save-button">
            {editingId ? "Update Goal" : "Save Goal"}
          </button>
        </form>
      )}

      <div className="goals-list-heading">
        <div>
          <h2>Your Savings Goals</h2>
          <p>Keep moving closer to what matters.</p>
        </div>
        <Target size={23} />
      </div>

      {goals.length === 0 ? (
        <div className="goals-empty">
          <Target size={38} />
          <h3>No goals yet</h3>
          <p>Create your first financial goal and start saving!</p>
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const percentage = Math.min(
              Math.round((goal.saved / goal.target) * 100),
              100
            );

            return (
              <div className="goal-card" key={goal.id}>
                <div className="goal-card-top">
                  <div className="goal-icon">{goal.icon}</div>
                  <div className="goal-actions">
                    <button onClick={() => editGoal(goal)} aria-label="Edit goal">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => deleteGoal(goal.id)} aria-label="Delete goal">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{goal.title}</h3>
                <p className="goal-deadline">
                  Target date: {new Date(`${goal.deadline}T12:00:00`).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>

                <div className="goal-amounts">
                  <strong>{formatMoney(goal.saved)}</strong>
                  <span>of {formatMoney(goal.target)}</span>
                </div>

                <div className="goal-progress-track">
                  <div
                    className="goal-progress-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="goal-progress-label">
                  <span>{percentage}% completed</span>
                  <span>
                    {formatMoney(Math.max(goal.target - goal.saved, 0))} left
                  </span>
                </div>

                {goal.saved >= goal.target ? (
                  <div className="goal-completed">🎉 Goal achieved!</div>
                ) : addingMoneyId === goal.id ? (
                  <div className="goal-add-money-form">
                    <input
                      type="number"
                      min="1"
                      placeholder="Amount (₹)"
                      value={amountToAdd}
                      onChange={(e) => setAmountToAdd(e.target.value)}
                    />
                    <button onClick={() => addMoney(goal.id)}>
                      Add
                    </button>
                    <button onClick={() => {
                      setAddingMoneyId(null);
                      setAmountToAdd("");
                    }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    className="goal-contribute-button"
                    onClick={() => setAddingMoneyId(goal.id)}
                  >
                    <Plus size={16} />
                    Add Savings
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Goals;
