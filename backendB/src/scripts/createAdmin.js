import bcrypt from "bcryptjs";
import pool, { ensureDatabase, testConnection } from "../config/db.js";
import { createUsersTable, createUser, findByEmail } from "../models/userModel.js";

const name = process.env.ADMIN_NAME?.trim();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

try {
  if (!name || !email || !password) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD before running this command.");
  }
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters and contain a letter and a number.");
  }

  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  if (await findByEmail(email)) {
    throw new Error("That email already has an account.");
  }
  const existingAdmin = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (existingAdmin.rowCount > 0) {
    throw new Error("An administrator already exists. Create additional staff accounts from the admin page.");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await createUser(name, email, passwordHash, "admin");
  console.log(`Initial administrator created for ${email}.`);
} finally {
  await pool.end();
}
