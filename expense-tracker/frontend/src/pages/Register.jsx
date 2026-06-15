import { useState } from "react";
import API from "../services/api";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
  try {
    if (name && email && password) {
      const res = await API.post("/auth/register", {
        username: name,
        email: email,
        password: password
      });

      console.log(res.data);
      
      localStorage.setItem("username", name);

      alert("Registration Successful");
      navigate("/");
    } else {
      alert("Please fill all fields");
    }
  } catch (error) {
    console.log(error);
    alert("Registration Failed");
  }
};
  return (
    <div style={{ padding: "30px" }}>
      <h1>Register</h1>

      <input
        type="text"
        placeholder="Enter Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <br />
      <br />

      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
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

      <button onClick={handleRegister}>Register</button>

      <br />
      <br />

      <Link to="/">Already have account? Login</Link>
    </div>
  );
}

export default Register;