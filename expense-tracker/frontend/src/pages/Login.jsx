import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {

  try {

    const res = await API.post("/auth/login", {
      username,
      password
    });
    console.log(res.data);

    localStorage.clear();

    localStorage.setItem("username", username);
localStorage.setItem("userId", res.data.userId);
localStorage.setItem("token", res.data.token);

    alert("Login Successful");

    navigate("/dashboard");

  } catch (error) {
  console.log(error);
  alert("Invalid Username or Password");
}
};
  return (
    <div className="container">
      <h1>Expense Tracker Login</h1>

      <input
      type="text"
      placeholder="Enter Username"
      value={username}
       onChange={(e) => setUsername(e.target.value)}
       />

      <br />
      <br />

      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br />
      <br />

      <button onClick={handleLogin}>Login</button>

      <br />
      <br />

      <Link to="/register">New User? Register</Link>
    </div>
  );
}

export default Login;