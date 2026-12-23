import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateProfilePicture } from "../utils/validator.js";
import {
  countAdministrators,
  createUser,
  deleteUserAccount,
  findByEmail,
  listUsers,
  updateUserAccount,
} from "../models/userModel.js";

export async function getUsers(req, res) {
  res.json({ users: await listUsers() });
}

export async function updateUser(req, res) {
  const { name, email, studentId, phone, role } = req.body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) throw new AppError("Name must be at least 2 characters", 400);
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new AppError("Enter a valid email address", 400);
  if (!['student', 'warden', 'admin'].includes(role)) throw new AppError("Choose a valid account role", 400);
  if (phone && !/^\d{7,15}$/.test(phone)) throw new AppError("Phone must contain 7 to 15 digits", 400);
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new AppError("User not found", 404);
  const current = (await listUsers()).find((user) => user.id === id);
  if (!current) throw new AppError("User not found", 404);
  const profilePicture = req.body.profilePicture ?? current.profile_picture ?? null;
  const pictureError = validateProfilePicture(profilePicture, role === "student");
  if (pictureError) throw new AppError(pictureError, 400);
  const existing = await findByEmail(email.trim().toLowerCase());
  if (existing && existing.id !== id) throw new AppError("Email already registered", 409);
  if (current.id === req.user.id && role !== "admin") throw new AppError("You cannot remove your own administrator role", 409);
  if (current.role === "admin" && role !== "admin" && await countAdministrators() <= 1) {
    throw new AppError("The last administrator cannot be demoted", 409);
  }
  const user = await updateUserAccount(id, {
    name: name.trim(), email: email.trim().toLowerCase(),
    studentId: typeof studentId === "string" ? studentId.trim() : "",
    phone: typeof phone === "string" ? phone.trim() : "", role, profilePicture,
  });
  res.json({ user });
}

export async function removeUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new AppError("User not found", 404);
  if (id === req.user.id) throw new AppError("You cannot delete your own account here", 409);
  const users = await listUsers();
  const target = users.find((user) => user.id === id);
  if (!target) throw new AppError("User not found", 404);
  if (target.role === "admin" && await countAdministrators() <= 1) {
    throw new AppError("The last administrator cannot be deleted", 409);
  }
  await deleteUserAccount(id);
  res.json({ message: "User account deleted" });
}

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
    req.body.profilePicture,
  );
  res.status(201).json({ message: "Staff account created", user });
}
