import pool from "../config/db.js";

const PASS_COLUMNS = `
  p.id,
  p.user_id,
  p.pass_type,
  p.destination,
  p.reason,
  p.attachments,
  p.departure_at,
  p.expected_return_at,
  p.status,
  p.reviewer_id,
  p.reviewed_at,
  p.created_at,
  p.updated_at,
  u.name AS student_name,
  u.email AS student_email,
  u.student_id
`;

export async function createPassesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS passes (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      pass_type VARCHAR(10) NOT NULL CHECK (pass_type IN ('outing', 'leave')),
      destination VARCHAR(200) NOT NULL,
      reason VARCHAR(1000) NOT NULL,
      attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
      departure_at TIMESTAMPTZ NOT NULL,
      expected_return_at TIMESTAMPTZ NOT NULL,
      status VARCHAR(10) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
      reviewer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK (expected_return_at > departure_at)
    )
  `);
  await pool.query("ALTER TABLE passes ADD COLUMN IF NOT EXISTS attachments JSONB NOT NULL DEFAULT '[]'::jsonb");
  await pool.query(`
    CREATE INDEX IF NOT EXISTS passes_user_created_idx
    ON passes (user_id, created_at DESC)
  `);
}

export async function findPasses(user) {
  const studentFilter = user.role === "student" ? "WHERE p.user_id = $1" : "";
  const values = user.role === "student" ? [user.id] : [];
  const result = await pool.query(
    `SELECT ${PASS_COLUMNS}
     FROM passes p
     JOIN users u ON u.id = p.user_id
     ${studentFilter}
     ORDER BY p.created_at DESC`,
    values,
  );
  return result.rows;
}

export async function findPassById(id) {
  const result = await pool.query(
    `SELECT ${PASS_COLUMNS}
     FROM passes p
     JOIN users u ON u.id = p.user_id
     WHERE p.id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createPass(userId, pass) {
  const result = await pool.query(
    `INSERT INTO passes
       (user_id, pass_type, destination, reason, departure_at, expected_return_at, attachments)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
     RETURNING id`,
    [
      userId,
      pass.passType,
      pass.destination,
      pass.reason,
      pass.departureAt,
      pass.expectedReturnAt,
      JSON.stringify(pass.attachments || []),
    ],
  );
  return findPassById(result.rows[0].id);
}

export async function updatePendingPass(id, userId, pass) {
  const result = await pool.query(
    `UPDATE passes
     SET pass_type = $3,
         destination = $4,
         reason = $5,
         departure_at = $6,
         expected_return_at = $7,
         attachments = $8::jsonb,
         updated_at = NOW()
     WHERE id = $1 AND user_id = $2 AND status = 'pending'
     RETURNING id`,
    [
      id,
      userId,
      pass.passType,
      pass.destination,
      pass.reason,
      pass.departureAt,
      pass.expectedReturnAt,
      JSON.stringify(pass.attachments || []),
    ],
  );
  return result.rowCount ? findPassById(result.rows[0].id) : null;
}

export async function appendPassAttachments(id, attachments) {
  const result = await pool.query(
    `UPDATE passes
     SET attachments = attachments || $2::jsonb, updated_at = NOW()
     WHERE id = $1 AND jsonb_array_length(attachments) + jsonb_array_length($2::jsonb) <= 3
     RETURNING id`,
    [id, JSON.stringify(attachments)],
  );
  return result.rowCount ? findPassById(result.rows[0].id) : null;
}

export async function deletePendingPass(id, userId) {
  const result = await pool.query(
    "DELETE FROM passes WHERE id = $1 AND user_id = $2 AND status = 'pending' RETURNING id",
    [id, userId],
  );
  return result.rowCount > 0;
}

export async function deletePass(id) {
  const result = await pool.query(
    "DELETE FROM passes WHERE id = $1 RETURNING id",
    [id],
  );
  return result.rowCount > 0;
}

export async function reviewPendingPass(id, reviewerId, status) {
  const result = await pool.query(
    `UPDATE passes
     SET status = $3, reviewer_id = $2, reviewed_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND status = 'pending'
     RETURNING id`,
    [id, reviewerId, status],
  );
  return result.rowCount ? findPassById(result.rows[0].id) : null;
}
