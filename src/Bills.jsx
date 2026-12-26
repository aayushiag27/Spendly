
import { useState } from "react";
import {
  Plus,
  X,
  Pencil,
  Trash2,
  CalendarDays,
  Receipt,
  CheckCircle2,
  Clock,
  CircleDollarSign,
} from "lucide-react";
import "./Bills.css";

const initialBills = [
  {
    id: 1,
    title: "Electricity Bill",
    category: "Utilities",
    amount: 1800,
    dueDate: "2026-12-28",
    status: "Pending",
  },
  {
    id: 2,
    title: "Wi-Fi Subscription",
    category: "Internet",
    amount: 999,
    dueDate: "2027-01-05",
    status: "Pending",
  },
  {
    id: 3,
    title: "Mobile Recharge",
    category: "Mobile",
    amount: 599,
    dueDate: "2027-01-10",
    status: "Paid",
  },
];

function Bills() {
  const [bills, setBills] = useState(() => {
    try {
      const saved = localStorage.getItem("spendly-bills");
      return saved ? JSON.parse(saved) : initialBills;
    } catch {
      return initialBills;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");
const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const emptyForm = {
    title: "",
    category: "Utilities",
    amount: "",
    dueDate: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  const saveBills = (updatedBills) => {
    setBills(updatedBills);
    localStorage.setItem("spendly-bills", JSON.stringify(updatedBills));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newBill = {
      ...formData,
      id: editingId || Date.now(),
      amount: Number(formData.amount),
      status: editingId
        ? bills.find((bill) => bill.id === editingId)?.status || "Pending"
        : "Pending",
    };

    if (editingId) {
      saveBills(
        bills.map((bill) =>
          bill.id === editingId ? newBill : bill
        )
      );
    } else {
      saveBills([...bills, newBill]);
    }

    resetForm();
  };

  const editBill = (bill) => {
    setFormData({
      title: bill.title,
      category: bill.category,
      amount: String(bill.amount),
      dueDate: bill.dueDate,
    });
    setEditingId(bill.id);
    setShowForm(true);
  };
const deleteBill = (id) => {
  setDeleteConfirmId(id);
};

const confirmDeleteBill = () => {
  saveBills(bills.filter((bill) => bill.id !== deleteConfirmId));
  setDeleteConfirmId(null);
};
  

  const toggleStatus = (id) => {
    saveBills(
      bills.map((bill) =>
        bill.id === id
          ? {
              ...bill,
              status: bill.status === "Paid" ? "Pending" : "Paid",
            }
          : bill
      )
    );
  };

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const totalBills = bills.length;
  const pendingBills = bills.filter(
    (bill) => bill.status === "Pending"
  );
  const paidBills = bills.filter(
    (bill) => bill.status === "Paid"
  );

  const pendingAmount = pendingBills.reduce(
    (sum, bill) => sum + bill.amount,
    0
  );

  const paidAmount = paidBills.reduce(
    (sum, bill) => sum + bill.amount,
    0
  );

  const filteredBills = bills
    .filter((bill) => {
      if (filter === "Pending") return bill.status === "Pending";
      if (filter === "Paid") return bill.status === "Paid";
      return true;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const getDueLabel = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(`${date}T00:00:00`);
    const difference = Math.ceil(
      (due - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) return `${Math.abs(difference)} days overdue`;
    if (difference === 0) return "Due today";
    if (difference === 1) return "Due tomorrow";
    return `Due in ${difference} days`;
  };

  return (
    <div className="bills-page">
      <div className="bills-header">
        <div>
          <span className="bills-eyebrow">STAY ON TOP OF PAYMENTS</span>
          <h1>Bill Reminders</h1>
          <p>Never miss a payment. Keep your bills organized.</p>
        </div>

        <button
          className="bills-add-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Add New Bill
        </button>
      </div>

      <div className="bills-summary">
        <div className="bills-summary-card">
          <div className="bills-summary-icon purple">
            <Receipt size={21} />
          </div>
          <span>Total Bills</span>
          <h2>{totalBills}</h2>
        </div>

        <div className="bills-summary-card">
          <div className="bills-summary-icon orange">
            <Clock size={21} />
          </div>
          <span>Pending Amount</span>
          <h2>{formatMoney(pendingAmount)}</h2>
        </div>

        <div className="bills-summary-card">
          <div className="bills-summary-icon green">
            <CheckCircle2 size={21} />
          </div>
          <span>Paid Amount</span>
          <h2>{formatMoney(paidAmount)}</h2>
        </div>
      </div>

      {showForm && (
        <form className="bills-form" onSubmit={handleSubmit}>
          <div className="bills-form-heading">
            <h2>{editingId ? "Edit Bill" : "Add New Bill"}</h2>
            <button type="button" onClick={resetForm}>
              <X size={19} />
            </button>
          </div>

          <div className="bills-form-fields">
            <input
              placeholder="Bill name"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />

            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
            >
              <option value="Utilities">Utilities</option>
              <option value="Internet">Internet</option>
              <option value="Mobile">Mobile</option>
              <option value="Rent">Rent</option>
              <option value="Subscriptions">Subscriptions</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="number"
              min="1"
              placeholder="Amount (₹)"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
            />

            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) =>
                setFormData({ ...formData, dueDate: e.target.value })
              }
              required
            />
          </div>

          <button type="submit" className="bills-save-button">
            {editingId ? "Update Bill" : "Save Bill"}
          </button>
        </form>
      )}

      <div className="bills-list-heading">
        <div>
          <h2>Your Bills</h2>
          <p>Track upcoming and completed payments.</p>
        </div>
        <CalendarDays size={23} />
      </div>

      <div className="bills-filters">
        {["All", "Pending", "Paid"].map((item) => (
          <button
            key={item}
            className={filter === item ? "active" : ""}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filteredBills.length === 0 ? (
        <div className="bills-empty">
          <Receipt size={38} />
          <h3>No bills found</h3>
          <p>Add a bill or choose another filter.</p>
        </div>
      ) : (
        <div className="bills-list">
          {filteredBills.map((bill) => (
            <div className="bill-card" key={bill.id}>
              <div className="bill-icon">
                <CircleDollarSign size={23} />
              </div>

              <div className="bill-details">
                <h3>{bill.title}</h3>
                <p>
                  {bill.category} · Due{" "}
                  {new Date(`${bill.dueDate}T12:00:00`).toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </p>
                <span
                  className={
                    bill.status === "Paid"
                      ? "bill-due paid"
                      : "bill-due pending"
                  }
                >
                  {bill.status === "Paid"
                    ? "Payment completed"
                    : getDueLabel(bill.dueDate)}
                </span>
              </div>

              <div className="bill-right">
                <strong>{formatMoney(bill.amount)}</strong>
                <span className={`bill-status ${bill.status.toLowerCase()}`}>
                  {bill.status}
                </span>
              </div>

              <div className="bill-actions">
                <button
                  onClick={() => toggleStatus(bill.id)}
                  title={bill.status === "Paid" ? "Mark pending" : "Mark paid"}
                >
                  <CheckCircle2 size={17} />
                </button>
                <button
                  onClick={() => editBill(bill)}
                  title="Edit bill"
                >
                  <Pencil size={17} />
                </button>
                <button
                  onClick={() => deleteBill(bill.id)}
                  title="Delete bill"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
          )}

      {deleteConfirmId !== null && (
        <div
          className="bills-modal-overlay"
          onClick={() => setDeleteConfirmId(null)}
        >
          <div
            className="bills-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bills-delete-modal-heading">
              <div>
                <p>PLEASE CONFIRM</p>
                <h2>Delete Bill?</h2>
              </div>

              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                aria-label="Close confirmation"
              >
                <X size={21} />
              </button>
            </div>

            <p className="bills-delete-message">
              Are you sure you want to delete this bill?
              This action cannot be undone.
            </p>

            <div className="bills-delete-actions">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteBill}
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
export default Bills;
