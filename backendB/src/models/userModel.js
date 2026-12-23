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
      ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS profile_picture TEXT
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
  "id, name, email, student_id, phone, profile_picture, role, created_at";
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
export async function findByIdWithPassword(id) {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0];
}
export async function listUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY created_at DESC, id DESC`,
  );
  return result.rows;
}

export async function updateUserAccount(id, fields) {
  const result = await pool.query(
    `UPDATE users SET name = $2, email = $3, student_id = $4, phone = $5, role = $6, profile_picture = $7
     WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id, fields.name, fields.email, fields.studentId || null, fields.phone || null, fields.role, fields.profilePicture || null],
  );
  return result.rows[0];
}

export async function updateOwnProfile(id, fields) {
  const result = await pool.query(
    `UPDATE users SET name = $2, email = $3, student_id = $4, phone = $5, profile_picture = $6
     WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id, fields.name, fields.email, fields.studentId || null, fields.phone || null, fields.profilePicture || null],
  );
  return result.rows[0];
}

export async function countAdministrators() {
  const result = await pool.query("SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin'");
  return result.rows[0].count;
}

export async function deleteUserAccount(id) {
  const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);
  return result.rowCount > 0;
}
export async function createUser(
  name,
  email,
  passwordHash,
  role,
  studentId,
  phone,
  profilePicture,
) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, student_id, phone, profile_picture)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role, studentId || null, phone || null, profilePicture || null],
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
