const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROFILE_PICTURE_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export function validateProfilePicture(value, required = false) {
  if (!value) return required ? "A profile picture is required" : null;
  if (typeof value !== "string" || !PROFILE_PICTURE_REGEX.test(value)) {
    return "Use a PNG, JPG, or WebP profile picture";
  }
  const base64 = value.slice(value.indexOf(",") + 1);
  if (Buffer.from(base64, "base64").length > 2 * 1024 * 1024) {
    return "Profile picture must be 2 MB or smaller";
  }
  return null;
}

export function validateRegister(body) {
  const { name, email, password, confirmPassword, role, studentId, phone, profilePicture } =
    body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  if (confirmPassword !== password) {
    return "Passwords do not match";
  }
  const pictureError = validateProfilePicture(profilePicture, role === "student");
  if (pictureError) return pictureError;
  if (
    role === "student" &&
    (typeof studentId !== "string" || !studentId.trim())
  ) {
    return "Student ID is required for student accounts";
  }
  if (
    phone !== undefined &&
    phone !== "" &&
    (typeof phone !== "string" || !/^\d{7,15}$/.test(phone))
  ) {
    return "Phone must contain 7 to 15 digits";
  }
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}
