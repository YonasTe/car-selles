import express from "express";
import pool from "../db.js";
import multer from "multer";
import path from "path";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// GET all blogs
router.get("/", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT b.*, u.full_name AS author_name FROM blogs b LEFT JOIN users u ON b.author_id = u.id ORDER BY b.created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /blogs error:", err);
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
});

// GET single blog
router.get("/:id", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT b.*, u.full_name AS author_name FROM blogs b LEFT JOIN users u ON b.author_id = u.id WHERE b.id = $1",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Blog not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("GET /blogs/:id error:", err);
    res.status(500).json({ error: "Failed to fetch blog" });
  }
});

// POST new blog (Admin Only)
router.post("/", authenticateToken, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }
    const imageUrl = req.file ? "/uploads/" + req.file.filename : null;
    
    const { rows } = await pool.query(
      "INSERT INTO blogs (title, content, image_url, author_id) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, content, imageUrl, req.user.id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("POST /blogs error:", err);
    res.status(500).json({ error: "Failed to create blog" });
  }
});

// PUT update blog (Admin Only)
router.put("/:id", authenticateToken, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const { title, content } = req.body;
    let query, params;
    
    if (req.file) {
      const imageUrl = "/uploads/" + req.file.filename;
      query = "UPDATE blogs SET title=$1, content=$2, image_url=$3, updated_at=NOW() WHERE id=$4 RETURNING *";
      params = [title, content, imageUrl, req.params.id];
    } else {
      query = "UPDATE blogs SET title=$1, content=$2, updated_at=NOW() WHERE id=$3 RETURNING *";
      params = [title, content, req.params.id];
    }

    const { rows } = await pool.query(query, params);
    if (rows.length === 0) return res.status(404).json({ error: "Blog not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("PUT /blogs error:", err);
    res.status(500).json({ error: "Failed to update blog" });
  }
});

// DELETE blog (Admin Only)
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query("DELETE FROM blogs WHERE id = $1 RETURNING *", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Blog not found" });
    res.json({ message: "Blog deleted successfully" });
  } catch (err) {
    console.error("DELETE /blogs error:", err);
    res.status(500).json({ error: "Failed to delete blog" });
  }
});

export default router;
