import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import { resetPassword } from "../api/authApi.js";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!token) return setError("This reset link is missing or invalid. Request a new one.");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return setError("Use at least 8 characters, including a letter and a number.");
    }
    if (password !== confirmPassword) return setError("Passwords do not match.");
    setError("");
    setLoading(true);
    try {
      await resetPassword(token, password);
      navigate("/login", { replace: true, state: { success: "Password updated. You can now sign in." } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout eyebrow="Account help" title="Choose a new password" description="Use at least 8 characters, including a letter and a number.">
      <form className="space-y-5" onSubmit={submit} noValidate>
        {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
        <FormInput id="password" name="password" label="New password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <FormInput id="confirmPassword" name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        <PrimaryButton type="submit" className="w-full" disabled={loading}>{loading ? "Updating password…" : "Update password"}</PrimaryButton>
        <Link to="/forgot-password" className="block text-center text-sm font-bold text-brand hover:text-blue-800">Request another reset link</Link>
      </form>
    </AuthLayout>
  );
}
