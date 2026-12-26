
import { useState } from "react";
import {
  FileText,
  Download,
  Wallet,
  TrendingUp,
  TrendingDown,
  CalendarDays,
  Receipt,
  PieChart,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./Reports.css";

function Reports() {
  const [transactions] = useState(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem("spendly-transactions")
        ) || []
      );
    } catch {
      return [];
    }
  });

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
  });

  // Currency formatter for the website
  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  // PDF-safe currency formatter
  const formatPdfMoney = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

  const monthTransactions = transactions.filter((item) => {
    if (!item.date) return false;

    const date = new Date(item.date);

    if (Number.isNaN(date.getTime())) return false;

    const month = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    return month === selectedMonth;
  });

  const income = monthTransactions
    .filter((item) => item.type === "income")
    .reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

  const expenses = monthTransactions
    .filter((item) => item.type === "expense")
    .reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

  const savings = income - expenses;

  const categoryData = Object.entries(
    monthTransactions
      .filter((item) => item.type === "expense")
      .reduce((result, item) => {
        const category = item.category || "Other";

        result[category] =
          (result[category] || 0) +
          Number(item.amount || 0);

        return result;
      }, {})
  )
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const monthLabel = new Date(
    `${selectedMonth}-01T00:00:00`
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(23);
    doc.setTextColor(90, 65, 145);
    doc.text("Spendly", 14, 20);

    doc.setFontSize(17);
    doc.setTextColor(40, 35, 55);
    doc.text("Financial Report", 14, 33);

    doc.setFontSize(11);
    doc.setTextColor(110, 105, 120);
    doc.text(`Report Period: ${monthLabel}`, 14, 42);

    // Financial Summary
    autoTable(doc, {
      startY: 52,
      head: [["Financial Summary", "Amount"]],
      body: [
        ["Total Income", formatPdfMoney(income)],
        ["Total Expenses", formatPdfMoney(expenses)],
        ["Net Savings", formatPdfMoney(savings)],
      ],
      theme: "grid",
      headStyles: {
        fillColor: [128, 96, 201],
      },
    });

    // Category Breakdown
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 12,
      head: [["Category", "Total Spent"]],
      body:
        categoryData.length > 0
          ? categoryData.map((item) => [
              item.category,
              formatPdfMoney(item.amount),
            ])
          : [["No expenses recorded", "Rs. 0"]],
      theme: "striped",
      headStyles: {
        fillColor: [128, 96, 201],
      },
    });

    // Transaction Details
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 12,
      head: [
        ["Date", "Description", "Category", "Type", "Amount"],
      ],
      body:
        monthTransactions.length > 0
          ? monthTransactions.map((item) => [
              item.date || "-",
              item.title || item.description || "Transaction",
              item.category || "-",
              item.type || "-",
              formatPdfMoney(
                Number(item.amount || 0)
              ),
            ])
          : [["-", "No transactions", "-", "-", "Rs. 0"]],
      theme: "grid",
      styles: {
        fontSize: 8,
      },
      headStyles: {
        fillColor: [128, 96, 201],
      },
    });

    doc.save(`Spendly-Report-${selectedMonth}.pdf`);
  };

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">
            YOUR MONEY, SUMMARISED
          </span>
          <h1>Financial Reports</h1>
          <p>
            Track your financial progress with detailed monthly reports.
          </p>
        </div>

        <button
          className="reports-download-button"
          onClick={downloadPDF}
        >
          <Download size={18} />
          Download PDF
        </button>
      </div>

      <div className="reports-filter">
        <div>
          <CalendarDays size={19} />
          <span>Select Report Month</span>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
      </div>

      <div className="reports-summary-grid">
        <div className="reports-summary-card">
          <div className="reports-icon purple">
            <Wallet size={22} />
          </div>
          <span>Total Income</span>
          <h2>{formatMoney(income)}</h2>
          <small>Income during {monthLabel}</small>
        </div>

        <div className="reports-summary-card">
          <div className="reports-icon orange">
            <TrendingDown size={22} />
          </div>
          <span>Total Expenses</span>
          <h2>{formatMoney(expenses)}</h2>
          <small>Expenses during {monthLabel}</small>
        </div>

        <div className="reports-summary-card">
          <div className="reports-icon green">
            <TrendingUp size={22} />
          </div>
          <span>Net Savings</span>
          <h2>{formatMoney(savings)}</h2>
          <small>Income minus expenses</small>
        </div>

        <div className="reports-summary-card">
          <div className="reports-icon pink">
            <Receipt size={22} />
          </div>
          <span>Transactions</span>
          <h2>{monthTransactions.length}</h2>
          <small>Total recorded transactions</small>
        </div>
      </div>

      <div className="reports-content-grid">
        <section className="reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h2>Expense Breakdown</h2>
              <p>Category-wise spending for {monthLabel}</p>
            </div>
            <PieChart size={22} />
          </div>

          {categoryData.length === 0 ? (
            <div className="reports-empty">
              No expense data available for this month.
            </div>
          ) : (
            categoryData.map((item) => {
              const percentage =
                expenses > 0
                  ? (item.amount / expenses) * 100
                  : 0;

              return (
                <div
                  className="reports-category"
                  key={item.category}
                >
                  <div className="reports-category-top">
                    <strong>{item.category}</strong>
                    <span>{formatMoney(item.amount)}</span>
                  </div>

                  <div className="reports-progress">
                    <div
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>
                    {percentage.toFixed(1)}% of expenses
                  </small>
                </div>
              );
            })
          )}
        </section>

        <section className="reports-panel reports-savings-panel">
          <div className="reports-panel-heading">
            <div>
              <h2>Savings Overview</h2>
              <p>Your financial position this month</p>
            </div>
            <TrendingUp size={22} />
          </div>

          <div className="reports-savings-value">
            {formatMoney(savings)}
          </div>

          <span className="reports-savings-label">
            Net savings for {monthLabel}
          </span>

          <div className="reports-savings-details">
            <div>
              <span>Income</span>
              <strong>{formatMoney(income)}</strong>
            </div>
            <div>
              <span>Expenses</span>
              <strong>{formatMoney(expenses)}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="reports-panel reports-transactions">
        <div className="reports-panel-heading">
          <div>
            <h2>Transaction Summary</h2>
            <p>
              All transactions recorded during {monthLabel}
            </p>
          </div>
          <FileText size={22} />
        </div>

        {monthTransactions.length === 0 ? (
          <div className="reports-empty">
            No transactions found for this month.
          </div>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {monthTransactions.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>
                      {item.title ||
                        item.description ||
                        "Transaction"}
                    </td>
                    <td>{item.category || "-"}</td>
                    <td>{item.date || "-"}</td>
                    <td>
                      <span
                        className={
                          item.type === "income"
                            ? "report-income"
                            : "report-expense"
                        }
                      >
                        {item.type}
                      </span>
                    </td>
                    <td>
                      {formatMoney(
                        Number(item.amount || 0)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="reports-bottom-action">
        <div>
          <h3>Your report is ready!</h3>
          <p>
            Download a PDF copy of your monthly financial activity.
          </p>
        </div>

        <button onClick={downloadPDF}>
          <FileText size={18} />
          Generate PDF Report
        </button>
      </div>
    </div>
  );
}

export default Reports;
