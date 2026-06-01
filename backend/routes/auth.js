import express from "express";
import pool from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role, fullName, sellerType, location, phone } = req.body;

    // Check if user already exists
    const checkUser = await pool.query(
      "SELECT * FROM users WHERE email = $1 OR username = $2",
      [email, username]
    );
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ error: "Username or Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    
    // Registration is restricted to Sellers only.
    const isApproved = true;
    const userRole = "SELLER";

    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, role, full_name, seller_type, location, phone, is_approved)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, username, email, role, full_name, seller_type, location, phone, is_approved, created_at`,
      [
        username,
        email,
        hashed,
        userRole,
        fullName || username,
        sellerType || "PRIVATE",
        location || null,
        phone || null,
        isApproved
      ]
    );

    const user = result.rows[0];

    // Generate token right after registration
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role, is_approved: user.is_approved },
      process.env.JWT_SECRET || "supersecretreplace_me",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query("SELECT * FROM users WHERE email = $1 OR username = $1", [email]);

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "User not found with matching email or username" });
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role, is_approved: user.is_approved },
      process.env.JWT_SECRET || "supersecretreplace_me",
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        seller_type: user.seller_type,
        location: user.location,
        phone: user.phone,
        is_approved: user.is_approved
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get Current User Profile
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, username, email, role, full_name, seller_type, location, phone, is_approved, created_at FROM users WHERE id = $1",
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User profile not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
