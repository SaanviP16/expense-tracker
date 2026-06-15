import { useState, useEffect } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import "../styles/aiSearch.css";

function AISearch() {

  const [query, setQuery] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [response, setResponse] = useState("");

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

  const handleSearch = () => {

    const searchText = query.toLowerCase();

    // Food
    if (searchText.includes("food")) {

      const foodExpenses = expenses.filter(
        (e) => e.category.name.toLowerCase() === "food"
      );

      const total = foodExpenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`You spent ₹ ${total} on Food.`);
    }

    // Travel
    else if (searchText.includes("travel")) {

      const travelExpenses = expenses.filter(
        (e) => e.category.name.toLowerCase() === "travel"
      );

      const total = travelExpenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`You spent ₹ ${total} on Travel.`);
    }

    // Shopping
    else if (searchText.includes("shopping")) {

      const shoppingExpenses = expenses.filter(
        (e) => e.category.name.toLowerCase() === "shopping"
      );

      const total = shoppingExpenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`You spent ₹ ${total} on Shopping.`);
    }

    // Bills
    else if (searchText.includes("bill")) {

      const billExpenses = expenses.filter(
        (e) => e.category.name.toLowerCase() === "bills"
      );

      const total = billExpenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`You spent ₹ ${total} on Bills.`);
    }

    // Entertainment
    else if (searchText.includes("entertainment")) {

      const entertainmentExpenses = expenses.filter(
        (e) => e.category.name.toLowerCase() === "entertainment"
      );

      const total = entertainmentExpenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`You spent ₹ ${total} on Entertainment.`);
    }

    // Health
    else if (searchText.includes("health")) {

      const healthExpenses = expenses.filter(
        (e) => e.category.name.toLowerCase() === "health"
      );

      const total = healthExpenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`You spent ₹ ${total} on Health.`);
    }

    // Total expenses
    else if (
      searchText.includes("total") ||
      searchText.includes("overall")
    ) {

      const total = expenses.reduce(
        (sum, e) => sum + Number(e.amount),
        0
      );

      setResponse(`Your total expenses are ₹ ${total}.`);
    }

    // Normal search
    else {

      const filtered = expenses.filter(
        (expense) =>
          expense.description.toLowerCase().includes(searchText) ||
          expense.category.name.toLowerCase().includes(searchText)
      );

      if (filtered.length === 0) {

        setResponse("No matching expenses found.");

      } else {

        const total = filtered.reduce(
          (sum, expense) => sum + Number(expense.amount),
          0
        );

        setResponse(
          `Found ${filtered.length} expenses. Total amount spent = ₹ ${total}`
        );

      }

    }

  };

  return (
    <div style={{ display: "flex" }}>

      <Sidebar />

      <div className="ai-container">

        <div className="ai-card">

          <h1>AI Search</h1>

          <h3>Ask questions about your expenses</h3>

          <input
            type="text"
            placeholder="Example: How much did I spend on Food?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <button onClick={handleSearch}>
            Search
          </button>

          <div className="response-box">

            <h3>AI Response</h3>

            <p>{response}</p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default AISearch;