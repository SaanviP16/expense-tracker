import { Link } from "react-router-dom";
import "../styles/sidebar.css";

function Sidebar() {
  return (
    <div className="sidebar">

      <h2>Expense Tracker</h2>

      <Link to="/dashboard">Dashboard</Link>

      <Link to="/add-expense">Add Expense</Link>

      <Link to="/ai-search">AI Search</Link>

      <Link to="/reports">Reports</Link>

      <button
        className="logout-btn"
        onClick={() => {
          localStorage.clear();
          window.location.href = "/";
        }}
      >
        Logout
      </button>

    </div>
  );
}

export default Sidebar;