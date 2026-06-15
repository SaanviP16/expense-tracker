import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/dashboard.css";
import axios from "axios";

function Dashboard() {
  const username = localStorage.getItem("username");
  const userId = localStorage.getItem("userId");

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem("token");

      console.log("User ID:", userId);
      console.log("Token:", token);

      const res = await axios.get(
        `http://localhost:8000/api/expenses/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Expenses Response:", res.data);

      setExpenses(res.data);
    } catch (err) {
      console.error("Error fetching expenses:", err);
      setError("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  const totalExpense = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const totalTransactions = expenses.length;

  const totalCategories = [
    ...new Set(expenses.map((expense) => expense.category?.name)),
  ].filter(Boolean).length;

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />

      <div className="dashboard-container">
        <div className="welcome-card">
          <h1>Expense Dashboard</h1>
          <h2>Welcome, {username}</h2>
          <p>Manage and track your expenses.</p>
        </div>

        <div className="cards">
          <div className="info-card">
            <h3>💰 Total Expense</h3>
            <p>₹ {totalExpense.toFixed(2)}</p>
          </div>

          <div className="info-card">
            <h3>📝 Transactions</h3>
            <p>{totalTransactions}</p>
          </div>

          <div className="info-card">
            <h3>👤 User</h3>
            <p>{username}</p>
          </div>

          <div className="info-card">
            <h3>📊 Categories</h3>
            <p>{totalCategories}</p>
          </div>
        </div>

        <div className="expense-table-container">
          <h2>Recent Expenses</h2>

          {loading ? (
            <p>Loading expenses...</p>
          ) : error ? (
            <p>{error}</p>
          ) : expenses.length === 0 ? (
            <p>No expenses found.</p>
          ) : (
            <table className="expense-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Expense Date</th>
                </tr>
              </thead>

              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.id}</td>
                    <td>{expense.category?.name}</td>
                    <td>{expense.description}</td>
                    <td>₹ {expense.amount}</td>
                    <td>{expense.expenseDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;