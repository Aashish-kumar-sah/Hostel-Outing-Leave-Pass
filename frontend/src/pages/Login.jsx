import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import RoleTabs from "../components/RoleTabs.jsx";
import useAuth from "../context/useAuth.js";

export default function Login() {
  const { login, authError } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!values.password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await login({
        email: values.email.trim(),
        password: values.password,
        role,
        remember,
      });
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Choose your role and enter your account details to continue."
    >
      <form className="space-y-5" onSubmit={submit} noValidate>
        <RoleTabs roles={["student", "warden", "admin"]} selected={role} onChange={setRole} />
        {(serverError || authError) && (
          <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {serverError || authError}
          </p>
        )}
        {location.state?.success && (
          <p className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
            {location.state.success}
          </p>
        )}
        <FormInput
          id="email"
          name="email"
          label="Email address"
          type="email"
          placeholder="you@university.edu"
          autoComplete="email"
          value={values.email}
          onChange={update}
          error={errors.email}
        />
        <FormInput
          id="password"
          name="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          autoComplete="current-password"
          value={values.password}
          onChange={update}
          error={errors.password}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute inset-y-0 right-3 text-xs font-bold text-slate-500 hover:text-brand"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          }
        />
        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="flex items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="size-4 rounded border-slate-300 accent-brand"
            />
            Remember me
          </label>
          <button type="button" className="font-bold text-brand hover:text-blue-800">
            Forgot Password?
          </button>
        </div>
        <PrimaryButton type="submit" className="w-full" disabled={loading}>
          {loading && <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {loading ? "Signing in…" : "Login"}
        </PrimaryButton>
        <p className="text-center text-sm text-slate-500">
          New to Hostel Pass?{" "}
          <Link to="/register" className="font-extrabold text-brand hover:text-blue-800">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
