
import { useMemo } from "react";
import {
  Wallet as WalletIcon,
  TrendingUp,
  Target,
  PiggyBank,
} from "lucide-react";
import "./Wallet.css";

function Wallet({ transactions, formatMoney }) {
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

  const categories = [
    { name: "Emergency Fund", target: 20000, saved: 8000 },
    { name: "New Laptop", target: 60000, saved: 15000 },
    { name: "Travel Fund", target: 15000, saved: 5000 },
  ];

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
          <span>{categories.length} goals</span>
        </div>

        <div className="wallet-goal-list">
          {categories.map((goal) => {
            const progress = Math.min(
              (goal.saved / goal.target) * 100,
              100
            );

            return (
              <div className="wallet-goal-card" key={goal.name}>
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
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Wallet;