
import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";
import "./Analytics.css";

function Analytics({ transactions, formatMoney }) {
  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const key = date.toISOString().slice(0, 7);

      const monthTransactions = transactions.filter(
        (item) => item.date.startsWith(key)
      );

      months.push({
        month: date.toLocaleDateString("en-IN", { month: "short" }),
        income: monthTransactions
          .filter((item) => item.type === "income")
          .reduce((sum, item) => sum + item.amount, 0),
        expenses: monthTransactions
          .filter((item) => item.type === "expense")
          .reduce((sum, item) => sum + item.amount, 0),
      });
    }

    return months;
  }, [transactions]);

  const expensesByCategory = useMemo(() => {
    return Object.values(
      transactions
        .filter((item) => item.type === "expense")
        .reduce((result, item) => {
          result[item.category] ??= {
            name: item.category,
            value: 0,
          };
          result[item.category].value += item.amount;
          return result;
        }, {})
    );
  }, [transactions]);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const highestCategory = [...expensesByCategory].sort(
    (a, b) => b.value - a.value
  )[0];

  const colors = [
    "#8060c9",
    "#ffad9e",
    "#f5cf70",
    "#8ac9b8",
    "#91a9e8",
    "#d69acb",
    "#a8b4c2",
  ];

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        <div>
          <p>YOUR FINANCIAL INSIGHTS</p>
          <h1>Analytics</h1>
          <span>Understand your spending habits and make smarter decisions.</span>
        </div>
      </header>

      <section className="analytics-summary">
        <div className="analytics-card">
          <div className="analytics-card-icon income-icon">
            <ArrowUpRight />
          </div>
          <p>Total Income</p>
          <h2>{formatMoney(totalIncome)}</h2>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-icon expense-icon">
            <ArrowDownRight />
          </div>
          <p>Total Expenses</p>
          <h2>{formatMoney(totalExpenses)}</h2>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-icon balance-icon">
            <Wallet />
          </div>
          <p>Net Savings</p>
          <h2>{formatMoney(totalIncome - totalExpenses)}</h2>
        </div>
      </section>

      <section className="analytics-panel">
        <div className="analytics-panel-heading">
          <div>
            <p>LAST SIX MONTHS</p>
            <h2>Income vs Expenses</h2>
          </div>
          <span>Monthly comparison</span>
        </div>

        <div className="analytics-bar-chart">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatMoney(value)} />
              <Bar dataKey="income" name="Income" fill="#8ac9b8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#ffad9e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="analytics-panel">
        <div className="analytics-panel-heading">
          <div>
            <p>SPENDING HABITS</p>
            <h2>Category Analysis</h2>
          </div>
          <span>All recorded expenses</span>
        </div>

        {expensesByCategory.length === 0 ? (
          <p className="analytics-empty">No expense data available yet.</p>
        ) : (
          <div className="analytics-category-layout">
            <div className="analytics-pie-chart">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {expensesByCategory.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="analytics-category-list">
              {expensesByCategory.map((item, index) => (
                <div className="analytics-category-item" key={item.name}>
                  <span
                    className="analytics-category-dot"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  <span>{item.name}</span>
                  <strong>{formatMoney(item.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="analytics-insight">
        <span>💡 YOUR INSIGHT</span>
        <h2>
          {highestCategory
            ? `${highestCategory.name} is your highest spending category.`
            : "Start adding transactions to discover your spending habits."}
        </h2>
        <p>
          Keep tracking your money regularly to understand where it goes.
        </p>
      </section>
    </div>
  );
}

export default Analytics;
