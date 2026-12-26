
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  TrendingUp,
  TrendingDown,
  Receipt,
  Wallet,
} from "lucide-react";
import "./FinancialCalendar.css";

function FinancialCalendar() {
  const [transactions] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendly-transactions")
      ) || [];
    } catch {
      return [];
    }
  });

  const [bills] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendly-bills")
      ) || [];
    } catch {
      return [];
    }
  });

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
  });

  const formatDateKey = (date) => {
    return `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;
  };

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthLabel = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const monthTransactions = transactions.filter(
    (item) => item.date?.slice(0, 7) === formatDateKey(
      new Date(year, month, 1)
    ).slice(0, 7)
  );

  const monthBills = bills.filter(
    (bill) => bill.dueDate?.slice(0, 7) === formatDateKey(
      new Date(year, month, 1)
    ).slice(0, 7)
  );

  const totalIncome = monthTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalExpenses = monthTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const firstDay = new Date(year, month, 1).getDay();
  const startingOffset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(startingOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(formatDateKey(today));
  };

  const selectedTransactions = transactions.filter(
    (item) => item.date === selectedDate
  );

  const selectedBills = bills.filter(
    (bill) => bill.dueDate === selectedDate
  );

  const getDayData = (day) => {
    const dateKey = formatDateKey(new Date(year, month, day));

    const dayTransactions = transactions.filter(
      (item) => item.date === dateKey
    );

    const dayBills = bills.filter(
      (bill) => bill.dueDate === dateKey
    );

    return {
      hasIncome: dayTransactions.some(
        (item) => item.type === "income"
      ),
      hasExpense: dayTransactions.some(
        (item) => item.type === "expense"
      ),
      hasBill: dayBills.length > 0,
    };
  };

  return (
    <div className="financial-calendar-page">
      <div className="financial-calendar-header">
        <div>
          <span className="calendar-eyebrow">
            PLAN YOUR FINANCES
          </span>
          <h1>Financial Calendar</h1>
          <p>
            Your transactions, bills and financial activity in one place.
          </p>
        </div>

        <div className="calendar-header-icon">
          <CalendarDays size={30} />
        </div>
      </div>

      <div className="calendar-summary-grid">
        <div className="calendar-summary-card">
          <div className="calendar-summary-icon income">
            <TrendingUp size={21} />
          </div>
          <span>Total Income</span>
          <h2>{formatMoney(totalIncome)}</h2>
          <small>{monthLabel}</small>
        </div>

        <div className="calendar-summary-card">
          <div className="calendar-summary-icon expense">
            <TrendingDown size={21} />
          </div>
          <span>Total Expenses</span>
          <h2>{formatMoney(totalExpenses)}</h2>
          <small>{monthLabel}</small>
        </div>

        <div className="calendar-summary-card">
          <div className="calendar-summary-icon savings">
            <Wallet size={21} />
          </div>
          <span>Net Savings</span>
          <h2>{formatMoney(totalIncome - totalExpenses)}</h2>
          <small>Income minus expenses</small>
        </div>

        <div className="calendar-summary-card">
          <div className="calendar-summary-icon bills">
            <Receipt size={21} />
          </div>
          <span>Scheduled Bills</span>
          <h2>{monthBills.length}</h2>
          <small>Due this month</small>
        </div>
      </div>

      <div className="calendar-main-grid">
        <section className="calendar-panel">
          <div className="calendar-panel-header">
            <div>
              <h2>{monthLabel}</h2>
              <p>Monthly financial activity</p>
            </div>

            <div className="calendar-navigation">
              <button onClick={goToPreviousMonth}>
                <ChevronLeft size={20} />
              </button>

              <button onClick={goToToday}>
                Today
              </button>

              <button onClick={goToNextMonth}>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (day) => (
                <div key={day}>{day}</div>
              )
            )}
          </div>

          <div className="calendar-days">
            {calendarDays.map((day, index) => {
              if (!day) {
                return (
                  <div
                    className="calendar-day empty"
                    key={`empty-${index}`}
                  />
                );
              }

              const dateKey = formatDateKey(
                new Date(year, month, day)
              );

              const data = getDayData(day);

              const isSelected = selectedDate === dateKey;
              const isToday = formatDateKey(new Date()) === dateKey;

              return (
                <button
                  key={dateKey}
                  className={`calendar-day ${
                    isSelected ? "selected" : ""
                  } ${isToday ? "today" : ""}`}
                  onClick={() => setSelectedDate(dateKey)}
                >
                  <span className="calendar-day-number">
                    {day}
                  </span>

                  <div className="calendar-day-indicators">
                    {data.hasIncome && (
                      <span className="income-dot" />
                    )}
                    {data.hasExpense && (
                      <span className="expense-dot" />
                    )}
                    {data.hasBill && (
                      <span className="bill-dot" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span><i className="income-dot" /> Income</span>
            <span><i className="expense-dot" /> Expense</span>
            <span><i className="bill-dot" /> Bill due</span>
          </div>
        </section>

        <section className="calendar-panel selected-date-panel">
          <div className="calendar-panel-header">
            <div>
              <h2>Daily Activity</h2>
              <p>
                {new Date(
                  `${selectedDate}T00:00:00`
                ).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="daily-activity-list">
            {selectedTransactions.length === 0 &&
            selectedBills.length === 0 ? (
              <div className="calendar-empty">
                <CalendarDays size={34} />
                <h3>No activity yet</h3>
                <p>No transactions or bills on this date.</p>
              </div>
            ) : (
              <>
                {selectedTransactions.map((item, index) => (
                  <div
                    className="daily-activity-item"
                    key={item.id || index}
                  >
                    <div className={`activity-icon ${
                      item.type === "income" ? "income" : "expense"
                    }`}>
                      {item.type === "income" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="activity-details">
                      <strong>
                        {item.title || item.description || "Transaction"}
                      </strong>
                      <small>{item.category || "Other"}</small>
                    </div>

                    <span className={
                      item.type === "income"
                        ? "activity-income"
                        : "activity-expense"
                    }>
                      {item.type === "income" ? "+" : "−"}
                      {formatMoney(item.amount)}
                    </span>
                  </div>
                ))}

                {selectedBills.map((bill, index) => (
                  <div
                    className="daily-activity-item"
                    key={bill.id || index}
                  >
                    <div className="activity-icon bill">
                      <Receipt size={19} />
                    </div>

                    <div className="activity-details">
                      <strong>{bill.title}</strong>
                      <small>
                        {bill.category || "Bill"} · {bill.status}
                      </small>
                    </div>

                    <span className="activity-expense">
                      {formatMoney(bill.amount)}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="daily-activity-footer">
            <span>
              {selectedTransactions.length + selectedBills.length}
              {" "}activities on this date
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

export default FinancialCalendar;
