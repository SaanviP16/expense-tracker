import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/addExpense.css";
import API from "../services/api";

function AddExpense() {
   const userId = localStorage.getItem("userId");

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {

    try {

      const res = await API.get("/categories");

      setCategories(res.data);

    } catch (error) {

      console.log(error);

    }

  };

  const addExpense = async () => {

    if (!description || !amount || !expenseDate || !categoryId) {
      alert("Fill all fields");
      return;
    }
try {

 await API.post("/expenses", {
  userId,
  categoryId: Number(categoryId),
  amount,
  description,
  expenseDate
});
  alert("Expense Added Successfully");

  setDescription("");
  setAmount("");
  setExpenseDate("");
  setCategoryId("");

}
     catch (error) {

  console.log(error);

  if (error.response) {
    console.log(error.response.data);
  }

  alert("Failed to add expense");

}

  };

  return (
    <div style={{ display: "flex" }}>

      <Sidebar />

      <div className="add-container">

        <div className="add-card">

          <h1>Add Expense</h1>

          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >

            <option value="">Select Category</option>

            {categories.map((category) => (

              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>

            ))}

          </select>

          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
          />

          <button onClick={addExpense}>
            Add Expense
          </button>

        </div>

      </div>

    </div>
  );
}

export default AddExpense;