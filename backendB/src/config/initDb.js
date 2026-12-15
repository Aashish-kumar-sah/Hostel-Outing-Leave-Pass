import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createPassesTable } from "../models/passModel.js";
export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPassesTable();
}