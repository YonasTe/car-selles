import express from "express";
import pool from "../db.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticateToken, requireSeller } from "../middleware/auth.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const p = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
    cb(null, p);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// PUBLIC: Search listings
router.get("/", async (req, res) => {
  try {
    const { search, brand, model, year, condition, transmission, fuelType, bodyType, location, minPrice, maxPrice, minYear, maxYear, page = 1, limit = 12 } = req.query;
    let q = "SELECT c.*, u.full_name AS seller_name, u.seller_type, u.phone AS seller_phone FROM cars c LEFT JOIN users u ON c.seller_id = u.id WHERE c.is_approved = TRUE AND c.is_sold = FALSE";
    const params = [];
    let idx = 1;
    const add = (clause, val) => { q += " AND " + clause; params.push(val); idx++; };
    if (search)       add("(c.name ILIKE $" + idx + " OR c.brand ILIKE $" + idx + " OR c.model ILIKE $" + idx + ")", "%" + search + "%");
    if (brand)        add("c.brand ILIKE $" + idx, "%" + brand + "%");
    if (model)        add("c.model ILIKE $" + idx, "%" + model + "%");
    if (year)         add("c.year = $" + idx, parseInt(year, 10));
    if (condition)    add("c.condition = $" + idx, condition);
    if (transmission) add("c.transmission = $" + idx, transmission);
    if (fuelType)     add("c.fuel_type = $" + idx, fuelType);
    if (bodyType)     add("c.body_type = $" + idx, bodyType);
    if (location)     add("c.location ILIKE $" + idx, "%" + location + "%");
    if (minPrice)     add("c.price >= $" + idx, parseInt(minPrice, 10));
    if (maxPrice)     add("c.price <= $" + idx, parseInt(maxPrice, 10));
    if (minYear)      add("c.year >= $" + idx, parseInt(minYear, 10));
    if (maxYear)      add("c.year <= $" + idx, parseInt(maxYear, 10));
    const countRes = await pool.query("SELECT COUNT(*) FROM (" + q + ") t", params);
    const total = parseInt(countRes.rows[0].count, 10);
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 12, 1);
    params.push(limitNum, (pageNum - 1) * limitNum);
    q += " ORDER BY c.is_featured DESC, c.created_at DESC LIMIT $" + idx + " OFFSET $" + (idx + 1);
    const { rows } = await pool.query(q, params);
    res.json({ cars: rows, total, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error("GET /car-listings error:", err);
    res.status(500).json({ error: "Failed to fetch listings" });
  }
});

// SELLER: My own listings
router.get("/my", authenticateToken, requireSeller, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT c.*, u.full_name AS seller_name FROM cars c LEFT JOIN users u ON c.seller_id = u.id WHERE c.seller_id = $1 ORDER BY c.created_at DESC",
      [req.user.id]
    );
    res.json({ cars: rows });
  } catch (err) {
    console.error("GET /car-listings/my error:", err);
    res.status(500).json({ error: "Failed to fetch your listings" });
  }
});

// SELLER: Create listing
router.post("/", authenticateToken, requireSeller, upload.array("images", 8), async (req, res) => {
  try {
    const { name, brand, model, year, price, condition, transmission, fuel_type, body_type, location, description } = req.body;
    if (!name || !brand || !model || !year || !price) {
      return res.status(400).json({ error: "name, brand, model, year and price are required" });
    }
    const files = req.files || [];
    const mainImageUrl = files.length > 0 ? "/uploads/" + files[0].filename : "/uploads/placeholder.jpg";
    const { rows } = await pool.query(
      "INSERT INTO cars (name, brand, model, year, price, condition, transmission, fuel_type, body_type, location, description, image_url, seller_id, is_approved, is_featured, is_sold) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, FALSE, FALSE, FALSE) RETURNING *",
      [name, brand, model, parseInt(year, 10), parseInt(price, 10), condition || "Used", transmission || "Manual", fuel_type || "Petrol", body_type || "Sedan", location || "Addis Ababa", description || "", mainImageUrl, req.user.id]
    );
    const car = rows[0];
    for (const file of files) {
      await pool.query("INSERT INTO car_images (url, car_id) VALUES ($1, $2)", ["/uploads/" + file.filename, car.id]);
    }
    res.status(201).json(car);
  } catch (err) {
    console.error("POST /car-listings error:", err);
    res.status(500).json({ error: "Failed to create listing" });
  }
});

// OWNER/ADMIN: Update listing
router.put("/:id", authenticateToken, upload.array("images", 8), async (req, res) => {
  try {
    const { id } = req.params;
    const { rows: existing } = await pool.query("SELECT seller_id, image_url FROM cars WHERE id = $1", [id]);
    if (existing.length === 0) return res.status(404).json({ error: "Listing not found" });
    const car = existing[0];
    if (req.user.role !== "ADMIN" && car.seller_id !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }
    const { name, brand, model, year, price, condition, transmission, fuel_type, body_type, location, description, is_sold, is_approved, is_featured } = req.body;
    const files = req.files || [];
    const newImageUrl = files.length > 0 ? "/uploads/" + files[0].filename : car.image_url;
    const { rows } = await pool.query(
      "UPDATE cars SET name=$1, brand=$2, model=$3, year=$4, price=$5, condition=$6, transmission=$7, fuel_type=$8, body_type=$9, location=$10, description=$11, image_url=$12, is_sold=$13, is_approved=$14, is_featured=$15, updated_at=NOW() WHERE id=$16 RETURNING *",
      [name, brand, model, parseInt(year, 10), parseInt(price, 10), condition, transmission, fuel_type, body_type, location, description, newImageUrl, is_sold === "true" || is_sold === true, is_approved === "true" || is_approved === true, is_featured === "true" || is_featured === true, id]
    );
    for (const file of files) {
      await pool.query("INSERT INTO car_images (url, car_id) VALUES ($1, $2)", ["/uploads/" + file.filename, id]);
    }
    res.json(rows[0]);
  } catch (err) {
    console.error("PUT /car-listings/:id error:", err);
    res.status(500).json({ error: "Failed to update listing" });
  }
});

// OWNER/ADMIN: Delete listing
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query("SELECT seller_id FROM cars WHERE id = $1", [id]);
    if (rows.length === 0) return res.status(404).json({ error: "Listing not found" });
    if (req.user.role !== "ADMIN" && rows[0].seller_id !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }
    await pool.query("DELETE FROM cars WHERE id = $1", [id]);
    res.json({ message: "Listing deleted" });
  } catch (err) {
    console.error("DELETE /car-listings/:id error:", err);
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

export default router;
