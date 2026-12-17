import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister } from "../utils/validator.js";
import { createUser, findByEmail } from "../models/userModel.js";

export async function createStaffAccount(req, res) {
  const role = req.body?.role;
  if (!["admin", "warden"].includes(role)) {
    throw new AppError("Role must be admin or warden", 400);
  }

  const error = validateRegister({ ...req.body, role });
  if (error) throw new AppError(error, 400);

  const email = req.body.email.trim().toLowerCase();
  if (await findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(
    req.body.name.trim(),
    email,
    passwordHash,
    role,
    req.body.studentId?.trim(),
    req.body.phone?.trim(),
  );
  res.status(201).json({ message: "Staff account created", user });
}
