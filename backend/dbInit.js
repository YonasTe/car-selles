import pool from "./db.js";
import bcrypt from "bcrypt";

export async function initDb() {
  console.log("🔄 Starting database initialization and migration checks...");

  try {
    // 1. Create users table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Add columns to users table if they don't exist
    const userColumns = [
      { name: "role", type: "VARCHAR(20) DEFAULT 'BUYER'" },
      { name: "full_name", type: "VARCHAR(150)" },
      { name: "seller_type", type: "VARCHAR(20)" }, // 'PRIVATE', 'BROKER', 'DEALER'
      { name: "location", type: "VARCHAR(100)" },
      { name: "phone", type: "VARCHAR(30)" },
      { name: "is_approved", type: "BOOLEAN DEFAULT TRUE" }
    ];

    for (const col of userColumns) {
      await pool.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS ${col.name} ${col.type};
      `);
    }

    // 2. Create cars table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cars (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        year INTEGER NOT NULL,
        price INTEGER NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        image_url TEXT,
        type TEXT
      );
    `);

    // Add columns to cars table if they don't exist
    const carColumns = [
      { name: "condition", type: "VARCHAR(50) DEFAULT 'Used'" }, // 'New', 'Used', 'Like New'
      { name: "transmission", type: "VARCHAR(50) DEFAULT 'Manual'" }, // 'Automatic', 'Manual'
      { name: "fuel_type", type: "VARCHAR(50) DEFAULT 'Petrol'" }, // 'Petrol', 'Diesel', 'Hybrid', 'Electric'
      { name: "body_type", type: "VARCHAR(50) DEFAULT 'Sedan'" }, // 'SUV', 'Sedan', 'Hatchback', 'Pickup', etc.
      { name: "location", type: "VARCHAR(100) DEFAULT 'Addis Ababa'" },
      { name: "seller_id", type: "INTEGER REFERENCES users(id) ON DELETE CASCADE" },
      { name: "is_approved", type: "BOOLEAN DEFAULT FALSE" }, // Requires admin approval before going live
      { name: "is_featured", type: "BOOLEAN DEFAULT FALSE" },
      { name: "is_sold", type: "BOOLEAN DEFAULT FALSE" }
    ];

    for (const col of carColumns) {
      await pool.query(`
        ALTER TABLE cars ADD COLUMN IF NOT EXISTS ${col.name} ${col.type};
      `);
    }

    // 3. Create blogs table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS blogs (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        image_url VARCHAR(255),
        author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `);

    // 4. Create car_images table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS car_images (
        id SERIAL PRIMARY KEY,
        url TEXT NOT NULL,
        car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE
      );
    `);

    // 4. Create favorites table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        car_id INTEGER REFERENCES cars(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, car_id)
      );
    `);

    // 5. Create inquiries table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS inquiries (
        id SERIAL PRIMARY KEY,
        car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
        buyer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        message TEXT NOT NULL,
        handled BOOLEAN DEFAULT FALSE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `);

    // 6. Seed default Admin if not exists
    const adminCheck = await pool.query("SELECT * FROM users WHERE role = 'ADMIN' LIMIT 1");
    if (adminCheck.rows.length === 0) {
      console.log("👤 No Admin user found. Seeding default Admin...");
      const adminPasswordHash = await bcrypt.hash("admin123", 10);
      await pool.query(`
        INSERT INTO users (username, email, password_hash, role, full_name, is_approved, location, phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, ["admin", "admin@zemencars.com", adminPasswordHash, "ADMIN", "Super Admin", true, "Addis Ababa", "+251911000000"]);
      console.log("✅ Default admin user created: admin@zemencars.com / admin123");
    }

    // 7. Seed demo Seller if not exists
    const sellerCheck = await pool.query("SELECT * FROM users WHERE email = 'seller@zemencars.com' LIMIT 1");
    if (sellerCheck.rows.length === 0) {
      console.log("👤 No demo Seller found. Seeding demo Seller...");
      const sellerPasswordHash = await bcrypt.hash("seller123", 10);
      await pool.query(`
        INSERT INTO users (username, email, password_hash, role, full_name, seller_type, is_approved, location, phone)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, ["demoSeller", "seller@zemencars.com", sellerPasswordHash, "SELLER", "Demo Seller", "DEALER", true, "Addis Ababa", "+251922000000"]);
      console.log("✅ Demo seller created: seller@zemencars.com / seller123");
    }

    // 8. Create settings table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        id SERIAL PRIMARY KEY,
        key VARCHAR(255) NOT NULL UNIQUE,
        value TEXT NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Insert default hero banner if not exists
    const heroBannerCheck = await pool.query("SELECT * FROM settings WHERE key = 'hero_banner'");
    if (heroBannerCheck.rows.length === 0) {
      const defaultHeroBanner = {
        brand: "HYUNDAI",
        model: "TUCSON",
        tagline: "A Masterpiece of Design and Innovation",
        image: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=90&w=1920",
        fuel_type: "Hybrid / Electric",
        mileage: "28,000 km",
        transmission: "Automatic 8-Speed",
        year: "2024"
      };
      await pool.query(`
        INSERT INTO settings (key, value) VALUES ($1, $2)
      `, ["hero_banner", JSON.stringify(defaultHeroBanner)]);
      console.log("✅ Default hero banner setting created");
    }

    console.log("✅ Database initialization and migrations completed successfully!");

  } catch (err) {
    console.error("❌ Error running database initialization migrations:", err);
  }
}
