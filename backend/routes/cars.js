import express from "express";
import pool from "../db.js";
import multer from "multer";
import path from "path";
import { authenticateToken, requireSeller, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // make sure "uploads" folder exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ======================= ROUTES =======================

// 1. Fetch all cars with optional advanced filters
router.get("/", async (req, res) => {
  try {
    let { 
      type, search, page = 1, limit = 16,
      minPrice, maxPrice, minYear, maxYear, brand, year, condition,
      transmission, fuelType, bodyType, location,
      sellerType, isFeatured, sellerId, isApproved
    } = req.query;

    page = Math.max(parseInt(page, 10) || 1, 1);
    limit = Math.max(parseInt(limit, 10) || 16, 1);
    const offset = (page - 1) * limit;

    let baseQuery = `
      SELECT c.*, u.full_name AS seller_name, u.seller_type, u.phone AS seller_phone
      FROM cars c
      LEFT JOIN users u ON c.seller_id = u.id
      WHERE 1=1
    `;

    const params = [];

    // Filter by seller ID (e.g., for dashboard)
    if (sellerId) {
      params.push(sellerId);
      baseQuery += ` AND c.seller_id = $${params.length}`;
    } else {
      // Admin passes isApproved=all to see everything
      if (isApproved === "all") {
        // No approval filter — show all cars for admin
      } else if (isApproved === "false") {
        baseQuery += ` AND c.is_approved = FALSE`;
        baseQuery += ` AND c.is_sold = FALSE`;
      } else {
        // Default: public view only sees approved + unsold
        baseQuery += ` AND c.is_approved = TRUE`;
        baseQuery += ` AND c.is_sold = FALSE`;
      }
    }


    if (type) {
      params.push(type);
      baseQuery += ` AND c.type ILIKE $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      baseQuery += ` AND (c.name ILIKE $${params.length} OR c.brand ILIKE $${params.length} OR c.model ILIKE $${params.length} OR c.description ILIKE $${params.length})`;
    }

    if (minPrice) {
      params.push(parseInt(minPrice, 10));
      baseQuery += ` AND c.price >= $${params.length}`;
    }

    if (maxPrice) {
      params.push(parseInt(maxPrice, 10));
      baseQuery += ` AND c.price <= $${params.length}`;
    }

    if (minYear) {
      params.push(parseInt(minYear, 10));
      baseQuery += ` AND c.year >= $${params.length}`;
    }

    if (maxYear) {
      params.push(parseInt(maxYear, 10));
      baseQuery += ` AND c.year <= $${params.length}`;
    }

    if (brand) {
      params.push(brand);
      baseQuery += ` AND c.brand ILIKE $${params.length}`;
    }

    if (year) {
      params.push(parseInt(year, 10));
      baseQuery += ` AND c.year = $${params.length}`;
    }

    if (condition) {
      params.push(condition);
      baseQuery += ` AND c.condition = $${params.length}`;
    }

    if (transmission) {
      params.push(transmission);
      baseQuery += ` AND c.transmission = $${params.length}`;
    }

    if (fuelType) {
      params.push(fuelType);
      baseQuery += ` AND c.fuel_type = $${params.length}`;
    }

    if (bodyType) {
      params.push(bodyType);
      baseQuery += ` AND c.body_type = $${params.length}`;
    }

    if (location) {
      params.push(location);
      baseQuery += ` AND c.location = $${params.length}`;
    }

    if (sellerType) {
      params.push(sellerType);
      baseQuery += ` AND u.seller_type = $${params.length}`;
    }

    if (isFeatured === "true") {
      baseQuery += ` AND c.is_featured = TRUE`;
    }

    // Count total matching rows
    const countQuery = `SELECT COUNT(*) FROM (${baseQuery}) AS count_table`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count, 10) || 0;

    // Add ordering, limit, offset
    params.push(limit, offset);
    const finalQuery = `${baseQuery} ORDER BY c.is_featured DESC, c.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;
    const result = await pool.query(finalQuery, params);

    res.json({ cars: result.rows, total });
  } catch (err) {
    console.error("Error fetching cars:", err);
    res.status(500).json({ error: err.message });
  }
});

// 2. Fetch single car with all its photos
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT c.*, u.full_name AS seller_name, u.seller_type, u.phone AS seller_phone, u.email AS seller_email, u.location AS seller_location
       FROM cars c
       LEFT JOIN users u ON c.seller_id = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    const car = result.rows[0];

    // Fetch extra images
    const imagesResult = await pool.query(
      "SELECT id, url FROM car_images WHERE car_id = $1 ORDER BY id ASC",
      [id]
    );
    car.images = imagesResult.rows;

    res.json(car);
  } catch (err) {
    console.error("Error fetching car:", err);
    res.status(500).json({ error: err.message });
  }
});

// 3. Add a car listing (Sellers & Admins, with multi-image upload)
router.post("/", authenticateToken, requireSeller, upload.array("images", 10), async (req, res) => {
  try {
    // Verify seller is approved
    const userCheck = await pool.query("SELECT is_approved FROM users WHERE id = $1", [req.user.id]);
    if (userCheck.rows.length === 0 || !userCheck.rows[0].is_approved) {
      return res.status(403).json({ error: "Your seller account is pending admin approval. You cannot post cars yet." });
    }

    const { name, brand, model, year, price, condition, transmission, fuel_type, body_type, location, description } = req.body;

    const files = req.files || [];
    let mainImageUrl = null;
    if (files.length > 0) {
      mainImageUrl = `/uploads/${files[0].filename}`;
    } else {
      // placeholder if no image provided
      mainImageUrl = "/uploads/placeholder.jpg";
    }

    const result = await pool.query(
      `INSERT INTO cars (name, brand, model, year, price, condition, transmission, fuel_type, body_type, location, description, image_url, seller_id, is_approved)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        name, brand, model, parseInt(year, 10), parseInt(price, 10),
        condition || "Used", transmission || "Manual", fuel_type || "Petrol", body_type || "Sedan",
        location || "Addis Ababa", description || "", mainImageUrl, req.user.id,
        true // Listing defaults to approved, but Admin can reject it
      ]
    );

    const car = result.rows[0];

    // Insert all uploaded files into car_images
    if (files.length > 0) {
      for (const file of files) {
        const fileUrl = `/uploads/${file.filename}`;
        await pool.query(
          "INSERT INTO car_images (url, car_id) VALUES ($1, $2)",
          [fileUrl, car.id]
        );
      }
    }

    res.status(201).json(car);
  } catch (err) {
    console.error("Error adding car:", err);
    res.status(500).json({ error: "Failed to add car listing" });
  }
});

// 4. Update a car listing
router.put("/:id", authenticateToken, requireSeller, upload.array("images", 10), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, brand, model, year, price, condition, transmission, fuel_type, body_type, location, description, is_sold } = req.body;

    // Verify ownership
    const checkResult = await pool.query("SELECT seller_id, image_url FROM cars WHERE id = $1", [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    const carRecord = checkResult.rows[0];
    if (carRecord.seller_id !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "You do not have permission to edit this listing" });
    }

    const files = req.files || [];
    let mainImageUrl = carRecord.image_url;
    
    // If new files uploaded, update main image to be the first of new files
    if (files.length > 0) {
      mainImageUrl = `/uploads/${files[0].filename}`;
    }

    const result = await pool.query(
      `UPDATE cars 
       SET name = $1, brand = $2, model = $3, year = $4, price = $5, condition = $6, transmission = $7, 
           fuel_type = $8, body_type = $9, location = $10, description = $11, 
           image_url = $12, is_sold = $13
       WHERE id = $14 RETURNING *`,
      [
        name, brand, model, parseInt(year, 10), parseInt(price, 10),
        condition, transmission, fuel_type, body_type, location, description,
        mainImageUrl, is_sold === "true" || is_sold === true, id
      ]
    );

    // If new images were uploaded, append them to car_images
    if (files.length > 0) {
      for (const file of files) {
        const fileUrl = `/uploads/${file.filename}`;
        await pool.query(
          "INSERT INTO car_images (url, car_id) VALUES ($1, $2)",
          [fileUrl, id]
        );
      }
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating car:", err);
    res.status(500).json({ error: "Failed to update car listing" });
  }
});

// 5. Admin Approve/Reject listing
router.put("/:id/approve", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body; // boolean

    const result = await pool.query(
      "UPDATE cars SET is_approved = $1 WHERE id = $2 RETURNING *",
      [is_approved, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    res.json({ message: "Listing approval status updated", car: result.rows[0] });
  } catch (err) {
    console.error("Error approving car:", err);
    res.status(500).json({ error: "Failed to update listing approval" });
  }
});

// 6. Admin Feature/Unfeature listing
router.put("/:id/feature", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_featured } = req.body; // boolean

    const result = await pool.query(
      "UPDATE cars SET is_featured = $1 WHERE id = $2 RETURNING *",
      [is_featured, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    res.json({ message: "Listing featured status updated", car: result.rows[0] });
  } catch (err) {
    console.error("Error featuring car:", err);
    res.status(500).json({ error: "Failed to update listing featured status" });
  }
});

// 7. Delete listing image
router.delete("/:id/images/:imageId", authenticateToken, requireSeller, async (req, res) => {
  try {
    const { id, imageId } = req.params;

    // Verify ownership
    const checkResult = await pool.query("SELECT seller_id FROM cars WHERE id = $1", [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    const carRecord = checkResult.rows[0];
    if (carRecord.seller_id !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "You do not have permission to delete this image" });
    }

    await pool.query("DELETE FROM car_images WHERE id = $1 AND car_id = $2", [imageId, id]);
    res.sendStatus(204);
  } catch (err) {
    console.error("Error deleting image:", err);
    res.status(500).json({ error: "Failed to delete image" });
  }
});

// 8. Delete a car listing
router.delete("/:id", authenticateToken, requireSeller, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const checkResult = await pool.query("SELECT seller_id FROM cars WHERE id = $1", [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: "Car not found" });
    }

    const carRecord = checkResult.rows[0];
    if (carRecord.seller_id !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "You do not have permission to delete this listing" });
    }

    await pool.query("DELETE FROM cars WHERE id = $1", [id]);
    res.sendStatus(204);
  } catch (err) {
    console.error("Error deleting car:", err);
    res.status(500).json({ error: "Failed to delete car listing" });
  }
});

export default router;
