import express from "express";
import pool from "../db.js";

const router = express.Router();

// Get setting by key
router.get("/:key", async (req, res) => {
  try {
    const { key } = req.params;
    const result = await pool.query("SELECT value FROM settings WHERE key = $1", [key]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Setting not found" });
    }
    res.json({ value: JSON.parse(result.rows[0].value) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});

// Update setting by key
router.put("/:key", async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;
    
    // Check if exists
    const check = await pool.query("SELECT * FROM settings WHERE key = $1", [key]);
    if (check.rows.length === 0) {
      await pool.query(
        "INSERT INTO settings (key, value) VALUES ($1, $2)",
        [key, JSON.stringify(value)]
      );
    } else {
      await pool.query(
        "UPDATE settings SET value = $1, updated_at = NOW() WHERE key = $2",
        [JSON.stringify(value), key]
      );
    }
    res.json({ message: "Setting updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});

export default router;
