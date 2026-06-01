import express from "express";
import pool from "../db.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Apply admin protection to all routes in this file
router.use(authenticateToken);
router.use(requireAdmin);

// Fetch all users
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email, role, full_name, seller_type, location, phone, is_approved, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Fetch users error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Approve/Reject Seller account
router.put("/:id/approve", async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body; // boolean

    const result = await pool.query(
      `UPDATE users 
       SET is_approved = $1 
       WHERE id = $2 
       RETURNING id, username, email, role, is_approved`,
      [is_approved, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User approval status updated", user: result.rows[0] });
  } catch (err) {
    console.error("Approve user error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Change user role
router.put("/:id/role", async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body; // 'ADMIN', 'SELLER', 'BUYER'

    if (!["ADMIN", "SELLER", "BUYER"].includes(role)) {
      return res.status(400).json({ error: "Invalid role value" });
    }

    const result = await pool.query(
      `UPDATE users 
       SET role = $1 
       WHERE id = $2 
       RETURNING id, username, email, role`,
      [role, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User role updated successfully", user: result.rows[0] });
  } catch (err) {
    console.error("Update role error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Delete user account
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User deleted successfully", id: result.rows[0].id });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
