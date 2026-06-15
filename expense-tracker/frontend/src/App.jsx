import { BrowserRouter, Routes, Route } from "react-router-dom";
import AISearch from "./pages/AISearch";
import Reports from "./pages/Reports";
import AddExpense from "./pages/AddExpense";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/ai-search" element={<AISearch />} />

        <Route path="/reports" element={<Reports />} />

        <Route path="/add-expense" element={<AddExpense />} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;