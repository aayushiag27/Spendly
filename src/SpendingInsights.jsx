
import { useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Receipt,
  CalendarDays,
  Lightbulb,
  ShoppingBag,
  Coffee,
  Home,
  Car,
  HeartPulse,
  GraduationCap,
  CircleDollarSign,
  ArrowUpRight,
} from "lucide-react";
import "./SpendingInsights.css";

const categoryIcons = {
  "Food & Drinks": Coffee,
  Food: Coffee,
  Shopping: ShoppingBag,
  Home: Home,
  Travel: Car,
  Health: HeartPulse,
  Education: GraduationCap,
  Other: CircleDollarSign,
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function SpendingInsights() {
  const transactions = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendly-transactions")
      ) || [];
    } catch {
      return [];
    }
  }, []);

  const now = new Date();

  const currentMonthTransactions = transactions.filter((item) => {
    const date = new Date(item.date);

    return (
      !Number.isNaN(date.getTime()) &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const previousMonthTransactions = transactions.filter((item) => {
    const date = new Date(item.date);
    const previousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    return (
      !Number.isNaN(date.getTime()) &&
      date.getMonth() === previousMonth.getMonth() &&
      date.getFullYear() === previousMonth.getFullYear() &&
      item.type === "expense"
    );
  });

  const expenses = currentMonthTransactions.filter(
    (item) => item.type === "expense"
  );

  const totalSpent = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const totalIncome = currentMonthTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const previousSpent = previousMonthTransactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const spendingChange =
    previousSpent > 0
      ? ((totalSpent - previousSpent) / previousSpent) * 100
      : null;

  const categoryTotals = expenses.reduce((result, item) => {
    const category = item.category || "Other";
    result[category] =
      (result[category] || 0) + Number(item.amount || 0);
    return result;
  }, {});

  const categoryList = Object.entries(categoryTotals)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const highestCategory = categoryList[0];

  const averageDaily =
    totalSpent / Math.max(now.getDate(), 1);

  const savings = totalIncome - totalSpent;

  const insights = [];

  if (highestCategory) {
    insights.push(
      `Your highest spending category is ${highestCategory.name}. You have spent ${formatMoney(highestCategory.amount)} here this month.`
    );
  }

  if (spendingChange !== null) {
    insights.push(
      spendingChange > 0
        ? `Your spending is ${Math.round(spendingChange)}% higher than last month. Review your non-essential purchases.`
        : `Your spending is ${Math.round(Math.abs(spendingChange))}% lower than last month. Great progress!`
    );
  }

  if (savings > 0) {
    insights.push(
      `You have a positive balance of ${formatMoney(savings)} this month. Consider putting some of it towards your financial goals.`
    );
  } else if (savings < 0) {
    insights.push(
      "Your expenses are higher than your income this month. Review your spending and adjust your budget."
    );
  }

  if (insights.length === 0) {
    insights.push(
      "Add some transactions to unlock personalized spending insights."
    );
  }

  return (
    <div className="spending-insights-page">
      <div className="spending-insights-header">
        <div>
          <span className="insights-eyebrow">
            UNDERSTAND YOUR MONEY
          </span>
          <h1>Spending Insights</h1>
          <p>
            Discover patterns, understand habits and make smarter
            financial decisions.
          </p>
        </div>
        <div className="insights-date">
          <CalendarDays size={17} />
          {now.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>

      <div className="insights-summary-grid">
        <div className="insights-summary-card">
          <div className="insights-icon purple">
            <Wallet size={21} />
          </div>
          <span>Total Spent</span>
          <h2>{formatMoney(totalSpent)}</h2>
          <small>This month's expenses</small>
        </div>

        <div className="insights-summary-card">
          <div className="insights-icon orange">
            <Receipt size={21} />
          </div>
          <span>Daily Average</span>
          <h2>{formatMoney(averageDaily)}</h2>
          <small>Average spending per day</small>
        </div>

        <div className="insights-summary-card">
          <div className="insights-icon green">
            <TrendingUp size={21} />
          </div>
          <span>Income</span>
          <h2>{formatMoney(totalIncome)}</h2>
          <small>Income this month</small>
        </div>

        <div className="insights-summary-card">
          <div className="insights-icon pink">
            <TrendingDown size={21} />
          </div>
          <span>Net Savings</span>
          <h2>{formatMoney(savings)}</h2>
          <small>Income minus expenses</small>
        </div>
      </div>

      <div className="insights-content-grid">
        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <h2>Spending by Category</h2>
              <p>Where your money goes this month</p>
            </div>
            <ShoppingBag size={21} />
          </div>

          {categoryList.length === 0 ? (
            <div className="insights-empty">
              No expense data available yet.
            </div>
          ) : (
            categoryList.map((category) => {
              const Icon =
                categoryIcons[category.name] || CircleDollarSign;
              const percentage =
                totalSpent > 0
                  ? (category.amount / totalSpent) * 100
                  : 0;

              return (
                <div
                  className="insights-category"
                  key={category.name}
                >
                  <div className="insights-category-top">
                    <div className="insights-category-name">
                      <Icon size={18} />
                      <span>{category.name}</span>
                    </div>
                    <strong>{formatMoney(category.amount)}</strong>
                  </div>

                  <div className="insights-progress">
                    <div
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{Math.round(percentage)}% of total expenses</small>
                </div>
              );
            })
          )}
        </section>

        <section className="insights-panel">
          <div className="insights-panel-heading">
            <div>
              <h2>Smart Insights</h2>
              <p>Suggestions based on your activity</p>
            </div>
            <Lightbulb size={22} />
          </div>

          <div className="smart-insights-list">
            {insights.map((insight, index) => (
              <div className="smart-insight-item" key={index}>
                <div className="smart-insight-icon">
                  <ArrowUpRight size={18} />
                </div>
                <p>{insight}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="insights-comparison">
        <div>
          <h2>Month-over-Month Spending</h2>
          <p>Compare your expenses with the previous month.</p>
        </div>

        {spendingChange === null ? (
          <span className="comparison-neutral">
            Not enough previous-month data
          </span>
        ) : (
          <div
            className={
              spendingChange > 0
                ? "comparison-change negative"
                : "comparison-change positive"
            }
          >
            {spendingChange > 0 ? (
              <TrendingUp size={20} />
            ) : (
              <TrendingDown size={20} />
            )}
            {Math.abs(spendingChange).toFixed(1)}%
            <span>
              {spendingChange > 0 ? "more spent" : "less spent"}
            </span>
          </div>
        )}

        <div className="comparison-amounts">
          <div>
            <span>This month</span>
            <strong>{formatMoney(totalSpent)}</strong>
          </div>
          <div>
            <span>Previous month</span>
            <strong>{formatMoney(previousSpent)}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SpendingInsights;
