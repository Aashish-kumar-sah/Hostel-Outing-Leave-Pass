import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  findByEmail,
  findById,
  setPasswordResetToken,
  updatePasswordWithResetToken,
} from "../models/userModel.js";

const hashResetToken = (token) => createHash("sha256").update(token).digest("hex");

async function sendPasswordResetEmail(email, resetUrl) {
  const { RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    if (process.env.NODE_ENV !== "production") return false;
    throw new AppError("Password reset email is not configured. Contact your administrator.", 503);
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: [email],
      subject: "Reset your Hostel Pass password",
      html: `<p>We received a request to reset your Hostel Pass password.</p><p><a href="${resetUrl}">Choose a new password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
    }),
  });
  if (!response.ok) {
    const details = await response.text();
    console.error("Resend password reset email failed:", response.status, details);
    throw new AppError("Could not send the reset email right now. Please try again later.", 502);
  }
  return true;
}

export async function requestPasswordReset(req, res) {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Enter a valid email address.", 400);
  }
  const user = await findByEmail(email);
  let developmentResetUrl;
  if (user) {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await setPasswordResetToken(user.id, hashResetToken(token), expiresAt);
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${clientUrl}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      const emailSent = await sendPasswordResetEmail(user.email, resetUrl);
      if (!emailSent && process.env.NODE_ENV !== "production") {
        developmentResetUrl = resetUrl;
        console.info(`Local password reset link for ${user.email}: ${resetUrl}`);
      }
    } catch (error) {
      await setPasswordResetToken(user.id, null, null);
      throw error;
    }
  }
  res.json({
    message: "If an account exists for that email, a password reset link has been sent.",
    ...(developmentResetUrl ? { developmentResetUrl } : {}),
  });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (typeof token !== "string" || !token || typeof password !== "string") {
    throw new AppError("The reset link is invalid or expired. Request a new one.", 400);
  }
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new AppError("Use at least 8 characters, including a letter and a number.", 400);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const updated = await updatePasswordWithResetToken(hashResetToken(token), passwordHash);
  if (!updated) throw new AppError("The reset link is invalid or expired. Request a new one.", 400);
  res.json({ message: "Password updated. You can now sign in." });
}

export async function register(req, res) {
  const role = "student";
  const error = validateRegister({ ...req.body, role });
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(
    name,
    email,
    passwordHash,
    role,
    req.body.studentId?.trim(),
    req.body.phone?.trim(),
  );
  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      student_id: user.student_id,
      phone: user.phone,
      role: user.role,
      created_at: user.created_at,
    },
  });
}
export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
