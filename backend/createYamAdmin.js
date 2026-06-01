import bcrypt from "bcrypt";
import pool from "./db.js";

async function createYamAdmin() {
  try {
    const email = "yam@gmail.com";
    const plainPassword = "1234";

    // Hash the password
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // Insert or update the user
    const res = await pool.query(
      `INSERT INTO users (full_name, username, email, password_hash, role, is_approved)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) 
       DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, is_approved = EXCLUDED.is_approved
       RETURNING *`,
      ["Yam Admin", "yamadmin", email, hashedPassword, "ADMIN", true]
    );

    console.log("Admin user created/updated successfully:", res.rows[0].email);
    process.exit(0);
  } catch (err) {
    console.error("Error creating admin:", err);
    process.exit(1);
  }
}

createYamAdmin();
