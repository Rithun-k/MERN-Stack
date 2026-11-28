
import React, { useState } from 'react';

const Login = () => {

  const [user, setUser] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser({
      ...user,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      user.email.trim().toLowerCase() === "rithun@gmail.com" &&
      user.password === "12345"
    ) {
      alert("Login Successful ✔️");
      setMessage("Login Successful");
    } else {
      alert("Invalid Login ❌");
      setMessage("Invalid Login");
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>

        <label>Email:</label>
        <input
          type="email"
          placeholder="Enter the Email"
          name="email"
          value={user.email}
          onChange={handleChange}
          required
        />

        <br />

        <label>Password:</label>
        <input
          type="password"
          placeholder="Enter the Password"
          name="password"
          value={user.password}
          onChange={handleChange}
          required
        />

        <br />

        <button type="submit">Submit</button>

      </form>

      <h3>{message}</h3>
    </div>
  );
};

export default Login;
