
const express = require("express");

const app = express();

const PORT = 5001;
// Temporary transactions data
let transactions = [
  {
    id: 1,
    title: "Coffee & Snacks",
    amount: 250,
    type: "expense",
    category: "Food & Drinks",
  },
  {
    id: 2,
    title: "Monthly Allowance",
    amount: 32000,
    type: "income",
    category: "Salary",
  },
  {
    id: 3,
    title: "Shopping",
    amount: 1200,
    type: "expense",
    category: "Shopping",
  },
];

// Middleware to understand JSON data
app.use(express.json());

// Home API
app.get("/", (req, res) => {
  res.send("Welcome to Spendly Backend!");
});

// Test API - returns JSON
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Spendly backend is running successfully!",
    project: "Spendly Expense Tracker",
  });
});
// GET API - Fetch all transactions
app.get("/api/transactions", (req, res) => {
  res.json({
    success: true,
    count: transactions.length,
    data: transactions,
  });
});
// Start server
app.listen(PORT, () => {
  console.log(`Spendly server is running on port ${PORT}`);
});
// POST API - Add a new transaction
app.post("/api/transactions", (req, res) => {
  const newTransaction = {
    id: Date.now(),
    title: req.body.title,
    amount: req.body.amount,
    type: req.body.type,
    category: req.body.category,
  };

  transactions.push(newTransaction);

  res.status(201).json({
    success: true,
    message: "Transaction added successfully!",
    data: newTransaction,
  });
});
// DELETE API - Delete a transaction
app.delete("/api/transactions/:id", (req, res) => {
  const transactionId = Number(req.params.id);

  const transactionExists = transactions.some(
    (transaction) => transaction.id === transactionId
  );

  if (!transactionExists) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found!",
    });
  }

  transactions = transactions.filter(
    (transaction) => transaction.id !== transactionId
  );

  res.json({
    success: true,
    message: "Transaction deleted successfully!",
  });
});
// PUT API - Update a transaction
app.put("/api/transactions/:id", (req, res) => {
  const transactionId = Number(req.params.id);

  const transactionIndex = transactions.findIndex(
    (transaction) => transaction.id === transactionId
  );

  if (transactionIndex === -1) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found!",
    });
  }

  transactions[transactionIndex] = {
    ...transactions[transactionIndex],
    ...req.body,
  };

  res.json({
    success: true,
    message: "Transaction updated successfully!",
    data: transactions[transactionIndex],
  });
});