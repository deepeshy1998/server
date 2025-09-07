// server/routes/authRoutes.js
const express = require("express");
const router = express.Router();

let users = []; // temporary in-memory array

// Register
router.post("/register", (req, res) => {
  const { email, password } = req.body;

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  users.push({ email, password });
  res.json({ message: "User registered successfully" });
});

// Login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  res.json({ token: "sample-token-123" }); // dummy token
});

module.exports = router;
