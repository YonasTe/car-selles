// backend/routes/checkout.js
import express from "express";
import pool from "../db.js";

const router = express.Router();

// Customer purchase a car
router.post("/", async (req, res) => {
  try {
    const { user_id, car_id } = req.body;
    const result = await pool.query(
      "INSERT INTO purchases (user_id, car_id) VALUES ($1,$2) RETURNING *",
      [user_id, car_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin view all purchases
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, u.name AS customer, c.name AS car, p.status, p.purchase_date
      FROM purchases p
      JOIN users u ON p.user_id = u.id
      JOIN cars c ON p.car_id = c.id
      ORDER BY p.purchase_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
