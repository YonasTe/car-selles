import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import pool from "./db.js";
import { initDb } from "./dbInit.js";

// Import routers
import carsRouter from "./routes/cars.js";
import authRouter from "./routes/auth.js";
import inquiriesRouter from "./routes/inquiries.js";
import usersRouter from "./routes/users.js";
import checkoutRouter from "./routes/checkout.js";
import blogsRouter from "./routes/blogs.js";
import carListingsRouter from "./routes/carListings.js";
import settingsRouter from "./routes/settings.js";

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads folder exists
const uploadDir = path.join(path.resolve(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("📁 Created uploads directory");
}

// Serve uploaded images
app.use("/uploads", express.static(uploadDir));

// Register routers
app.use("/api/cars", carsRouter);
app.use("/api/car-listings", carListingsRouter);
app.use("/api/auth", authRouter);
app.use("/api/inquiries", inquiriesRouter);
app.use("/api/users", usersRouter);
app.use("/api/checkout", checkoutRouter);
app.use("/api/blogs", blogsRouter);
app.use("/api/settings", settingsRouter);

const PORT = 5000;

// Initialize database schema and then start the server
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error("❌ Failed to initialize database schema", err);
  // Still start the server but log the critical error
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT} (Database Offline)`);
  });
});

export default pool;
