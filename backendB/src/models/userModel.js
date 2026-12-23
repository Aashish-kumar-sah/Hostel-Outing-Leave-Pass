import pool from "../config/db.js";
export async function createUsersTable() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'student',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(
      "ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check",
    );
    await client.query("UPDATE users SET role = 'warden' WHERE role = 'teacher'");
    await client.query(`
      ALTER TABLE users
      ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'warden', 'student'))
    `);
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS student_id VARCHAR(30) UNIQUE,
      ADD COLUMN IF NOT EXISTS phone VARCHAR(20)
    `);
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS password_reset_token_hash TEXT,
      ADD COLUMN IF NOT EXISTS password_reset_expires_at TIMESTAMP
    `);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export const PUBLIC_COLUMNS =
  "id, name, email, student_id, phone, role, created_at";
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function createUser(
  name,
  email,
  passwordHash,
  role,
  studentId,
  phone,
) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, student_id, phone)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role, studentId || null, phone || null],
  );
  return result.rows[0];
}

export async function setPasswordResetToken(userId, tokenHash, expiresAt) {
  await pool.query(
    "UPDATE users SET password_reset_token_hash = $2, password_reset_expires_at = $3 WHERE id = $1",
    [userId, tokenHash, expiresAt],
  );
}

export async function updatePasswordWithResetToken(tokenHash, passwordHash) {
  const result = await pool.query(
    `UPDATE users SET password_hash = $2, password_reset_token_hash = NULL,
      password_reset_expires_at = NULL
     WHERE password_reset_token_hash = $1 AND password_reset_expires_at > NOW()
     RETURNING id`,
    [tokenHash, passwordHash],
  );
  return result.rowCount > 0;
}
