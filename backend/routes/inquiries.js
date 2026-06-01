import express from "express";
import pool from "../db.js";
import { authenticateToken, requireSeller, requireAdmin } from "../middleware/auth.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// Helper to optionally extract user from token (for public route POST /)
function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET || "supersecretreplace_me", (err, user) => {
    if (err) {
      req.user = null; // ignore invalid token, treat as guest
    } else {
      req.user = user;
    }
    next();
  });
}

// 1. Submit an Inquiry (Public/Guest or logged-in buyer)
router.post("/", optionalAuthenticate, async (req, res) => {
  try {
    const { car_id, name, email, phone, message } = req.body;
    const buyerId = req.user ? req.user.id : null;

    if (!car_id || !name || !email || !message) {
      return res.status(400).json({ error: "Missing required inquiry fields" });
    }

    const result = await pool.query(
      `INSERT INTO inquiries (car_id, buyer_id, name, email, phone, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [car_id, buyerId, name, email, phone || null, message]
    );

    res.status(201).json({ message: "Inquiry submitted successfully", inquiry: result.rows[0] });
  } catch (err) {
    console.error("Submit inquiry error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 2. Fetch inquiries for Seller's listings (Seller role)
router.get("/seller", authenticateToken, requireSeller, async (req, res) => {
  try {
    // If Admin, they should use /admin endpoint, but if they hit /seller we can filter or redirect
    const sellerId = req.user.id;
    const result = await pool.query(
      `SELECT i.*, c.name AS car_name, c.price AS car_price, c.image_url AS car_image, c.id AS car_id
       FROM inquiries i
       JOIN cars c ON i.car_id = c.id
       WHERE c.seller_id = $1
       ORDER BY i.created_at DESC`,
      [sellerId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Fetch seller inquiries error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 3. Fetch all inquiries (Admin role)
router.get("/admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.*, c.name AS car_name, c.price AS car_price, c.image_url AS car_image, 
              u.full_name AS seller_name, u.email AS seller_email
       FROM inquiries i
       JOIN cars c ON i.car_id = c.id
       LEFT JOIN users u ON c.seller_id = u.id
       ORDER BY i.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Fetch admin inquiries error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 4. Update inquiry handled status (Seller or Admin)
router.put("/:id/handle", authenticateToken, requireSeller, async (req, res) => {
  try {
    const { id } = req.params;
    const { handled } = req.body; // boolean

    // If seller, make sure they own the car for this inquiry
    if (req.user.role !== "ADMIN") {
      const checkResult = await pool.query(
        `SELECT i.id 
         FROM inquiries i
         JOIN cars c ON i.car_id = c.id
         WHERE i.id = $1 AND c.seller_id = $2`,
        [id, req.user.id]
      );
      if (checkResult.rows.length === 0) {
        return res.status(403).json({ error: "Access denied. You do not own the car associated with this inquiry." });
      }
    }

    const result = await pool.query(
      `UPDATE inquiries 
       SET handled = $1 
       WHERE id = $2 
       RETURNING *`,
      [handled, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Inquiry not found" });
    }

    res.json({ message: "Inquiry status updated", inquiry: result.rows[0] });
  } catch (err) {
    console.error("Update inquiry status error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
