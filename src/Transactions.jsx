
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  ArrowUpDown,
  ArrowUpRight,
  ArrowDownRight,
  Coffee,
  ShoppingBag,
  Home,
  CircleDollarSign,
  GraduationCap,
  Car,
  Gift,
  BriefcaseBusiness,
  Pencil,
  Trash2,
  ArrowLeftRight,
  X,
} from "lucide-react";

import "./Transactions.css";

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

function Transactions({
  transactions,
  formatMoney,
  onAdd,
  onEdit,
  onDelete,
  onExport,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const categories = [
    ...new Set(transactions.map((item) => item.category)),
  ];

  const filteredTransactions = useMemo(() => {
    const filtered = transactions.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType =
        typeFilter === "all" || item.type === typeFilter;

      const matchesCategory =
        categoryFilter === "all" ||
        item.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.date) - new Date(a.date);
      }

      if (sortBy === "oldest") {
        return new Date(a.date) - new Date(b.date);
      }

      if (sortBy === "highest") {
        return b.amount - a.amount;
      }

      if (sortBy === "lowest") {
        return a.amount - b.amount;
      }

      return 0;
    });
  }, [transactions, searchTerm, typeFilter, categoryFilter, sortBy]);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="transactions-page">
      <header className="transactions-header">
        <div>
          <p>TRACK EVERY LITTLE THING</p>
          <h1>Transactions</h1>
          <span>
            Your complete financial activity, all in one place.
          </span>
        </div>

        <div className="transactions-header-actions">
          <button className="transactions-export" onClick={onExport}>
            <Download size={17} />
            Export CSV
          </button>

          <button className="transactions-add" onClick={onAdd}>
            <Plus size={18} />
            Add Transaction
          </button>
        </div>
      </header>

      <section className="transactions-overview">
        <div className="transactions-overview-card">
          <div className="transactions-overview-icon">
            <ArrowLeftRight size={20} />
          </div>
          <p>Total Transactions</p>
          <h2>{transactions.length}</h2>
        </div>

        <div className="transactions-overview-card">
          <div className="transactions-overview-icon income-icon">
            <ArrowUpRight size={20} />
          </div>
          <p>Total Income</p>
          <h2>{formatMoney(totalIncome)}</h2>
        </div>

        <div className="transactions-overview-card">
          <div className="transactions-overview-icon expense-icon">
            <ArrowDownRight size={20} />
          </div>
          <p>Total Expenses</p>
          <h2>{formatMoney(totalExpenses)}</h2>
        </div>
      </section>

      <section className="transactions-table-section">
        <div className="transactions-table-heading">
          <div>
            <h2>All Transactions</h2>
            <p>
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </p>
          </div>
        </div>

        <div className="transactions-toolbar">
          <div className="transactions-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by title or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")}>
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

        <div className="transactions-table">
          <div className="transactions-table-row transactions-table-labels">
            <span>TRANSACTION</span>
            <span>CATEGORY</span>
            <span>DATE</span>
            <span>TYPE</span>
            <span>AMOUNT</span>
            <span>ACTIONS</span>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="transactions-empty">
              <ArrowLeftRight size={35} />
              <h3>No transactions found</h3>
              <p>Try changing your filters or add a new transaction.</p>
            </div>
          ) : (
            filteredTransactions.map((item) => {
              const Icon = categoryIcons[item.category] || BriefcaseBusiness;

              return (
                <div className="transactions-table-row" key={item.id}>
                  <div className="transactions-name">
                    <div className="transactions-category-icon">
                      <Icon size={19} />
                    </div>
                    <strong>{item.title}</strong>
                  </div>

                  <span className="transactions-category">
                    {item.category}
                  </span>

                  <span className="transactions-date">
                    {new Date(item.date + "T00:00:00").toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>

                  <span
                    className={`transactions-type ${
                      item.type === "income" ? "type-income" : "type-expense"
                    }`}
                  >
                    {item.type === "income" ? "Income" : "Expense"}
                  </span>

                  <strong
                    className={
                      item.type === "income"
                        ? "transactions-positive"
                        : "transactions-negative"
                    }
                  >
                    {item.type === "income" ? "+" : "−"}
                    {formatMoney(item.amount)}
                  </strong>

                  <div className="transactions-actions">
                    <button
                      onClick={() => onEdit(item)}
                      title="Edit transaction"
                      aria-label={`Edit ${item.title}`}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => onDelete(item.id)}
                      title="Delete transaction"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export default Transactions;
