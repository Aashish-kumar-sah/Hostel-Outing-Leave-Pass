import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import { requestPasswordReset, resetPassword } from "../api/authApi.js";

export default function ForgotPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || "");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [developmentResetUrl, setDevelopmentResetUrl] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetting, setResetting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await requestPasswordReset(email.trim());
      setDevelopmentResetUrl(result.developmentResetUrl || "");
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitDevelopmentReset(event) {
    event.preventDefault();
    const token = new URL(developmentResetUrl).searchParams.get("token");
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError("Use at least 8 characters, including a letter and a number.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setResetting(true);
    try {
      await resetPassword(token, newPassword);
      navigate("/login", { replace: true, state: { success: "Password updated. You can now sign in." } });
    } catch (resetError) {
      setError(resetError.message);
    } finally {
      setResetting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Account help"
      title="Reset your password"
      description="Enter your account email and we’ll send you a secure reset link."
    >
      {submitted ? (
        <div className="space-y-5">
          <p className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900" role="status">
            {developmentResetUrl
              ? <>This local development reset was created for <strong>{email.trim()}</strong>. Email delivery is not configured.</>
              : <>If an account exists for <strong>{email.trim()}</strong>, a password reset link has been sent. Check your inbox and spam folder. The link expires in 30 minutes.</>}
          </p>
          {developmentResetUrl && (
            <form className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-4" onSubmit={submitDevelopmentReset}>
              <p className="text-sm leading-6 text-amber-900" role="status">Email isn’t configured. Set a new password here for local development.</p>
              {error && <p className="text-sm font-medium text-red-700" role="alert">{error}</p>}
              <FormInput id="newPassword" name="newPassword" label="New password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
              <FormInput id="confirmPassword" name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
              <PrimaryButton type="submit" className="w-full" disabled={resetting}>{resetting ? "Updating password…" : "Set new password"}</PrimaryButton>
            </form>
          )}
          <Link to="/login" className="block text-center text-sm font-bold text-brand hover:text-blue-800">Back to sign in</Link>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={submit} noValidate>
          <FormInput
            id="email"
            name="email"
            label="Email address"
            type="email"
            placeholder="you@university.edu"
            autoComplete="email"
            value={email}
            onChange={(event) => { setEmail(event.target.value); setError(""); }}
            error={error}
          />
          <PrimaryButton type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending link…" : "Send reset link"}
          </PrimaryButton>
          <Link to="/login" className="block text-center text-sm font-bold text-brand hover:text-blue-800">Back to sign in</Link>
        </form>
      )}
    </AuthLayout>
  );
}
