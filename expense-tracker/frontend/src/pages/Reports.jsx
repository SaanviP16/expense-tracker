import Sidebar from "../components/Sidebar";
import "../styles/report.css";
import API from "../services/api";
import { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

function Reports() {
  const [expenses, setExpenses] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await API.get(`/expenses?userId=${userId}`);
      setExpenses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteExpense = async (id) => {
    try {
      await API.delete(`/expenses/${id}`);
      fetchExpenses();
    } catch (error) {
      console.log(error);
    }
  };

  const updateExpense = async (id) => {
    try {
      await API.put(`/expenses/${id}`, {
        description: editDescription,
        amount: editAmount,
      });

      setEditId(null);
      fetchExpenses();

    } catch (error) {
      console.log(error);
    }
  };

  const chartData = expenses.map((e) => ({
    name: e.description,
    value: Number(e.amount),
  }));

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />

      <div className="report-container">
        <h1>Reports</h1>

        <div className="card">
          <h2>Expense Table</h2>

          <table border="1" cellPadding="10">
            <thead>
              <tr>
                <th>Description</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>
                    {editId === expense.id ? (
                      <input
                        value={editDescription}
                        onChange={(e) =>
                          setEditDescription(e.target.value)
                        }
                      />
                    ) : (
                      expense.description
                    )}
                  </td>

                  <td>
                    {editId === expense.id ? (
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) =>
                          setEditAmount(e.target.value)
                        }
                      />
                    ) : (
                      expense.amount
                    )}
                  </td>

                  <td>{expense.category.name}</td>

                  <td>{expense.expenseDate}</td>

                  <td>
                    {editId === expense.id ? (
                      <button
                        className="update-btn"
                        onClick={() => updateExpense(expense.id)}
                      >
                        Update
                      </button>
                    ) : (
                      <button
                        className="edit-btn"
                        onClick={() => {
                          setEditId(expense.id);
                          setEditDescription(expense.description);
                          setEditAmount(expense.amount);
                        }}
                      >
                        Edit
                      </button>
                    )}

                    <button
                      className="delete-btn"
                      onClick={() => deleteExpense(expense.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2>Pie Chart</h2>

          <div className="chart">
            <PieChart width={400} height={300}>
              <Pie
                data={chartData}
                dataKey="value"
                outerRadius={100}
                fill="#8884d8"
                label
              >
                {chartData.map((entry, index) => (
                  <Cell key={index} />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </div>
        </div>

        <div className="card">
          <h2>Bar Chart</h2>

          <div className="chart">
            <BarChart width={500} height={300} data={chartData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#82ca9d" />
            </BarChart>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;