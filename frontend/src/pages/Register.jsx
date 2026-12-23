import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import useAuth from "../context/useAuth.js";
import ProfilePictureInput from "../components/ProfilePictureInput.jsx";

export default function Register() {
  const { register, authError } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    studentId: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    profilePicture: null,
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (values.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!values.studentId.trim()) {
      nextErrors.studentId = "Student ID is required.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (values.phone && !/^\d{7,15}$/.test(values.phone)) {
      nextErrors.phone = "Use 7 to 15 digits.";
    }
    if (
      values.password.length < 8 ||
      !/[A-Za-z]/.test(values.password) ||
      !/\d/.test(values.password)
    ) {
      nextErrors.password = "Use at least 8 characters, including a letter and a number.";
    }
    if (values.confirmPassword !== values.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!values.profilePicture) nextErrors.profilePicture = "Upload a profile picture to continue.";
    if (!acceptedTerms) nextErrors.terms = "You must agree before creating an account.";
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await register({
        ...values,
        studentId: values.studentId.trim(),
        name: values.name.trim(),
        email: values.email.trim(),
      });
      navigate("/login", {
        replace: true,
        state: { success: "Account created successfully. You can now sign in." },
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Join your campus"
      title="Create your account"
      description="Create a student account to request an outing or leave pass."
    >
      <form className="space-y-4" onSubmit={submit} noValidate>
        <p className="border-l-2 border-brand bg-blue-50/70 px-4 py-3 text-sm leading-6 text-blue-900">
          Student registration only. Hostel staff access is issued by an administrator. Your profile photo is required for identification.
        </p>
        {(serverError || authError) && (
          <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {serverError || authError}
          </p>
        )}
        <FormInput
          id="name"
          name="name"
          label="Full Name"
          placeholder="Your full name"
          autoComplete="name"
          value={values.name}
          onChange={update}
          error={errors.name}
        />
        <FormInput
          id="studentId"
          name="studentId"
          label="Student ID"
          placeholder="e.g. ST5007-001"
          value={values.studentId}
          onChange={update}
          error={errors.studentId}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            id="email"
            name="email"
            label="Email"
            type="email"
            placeholder="you@university.edu"
            autoComplete="email"
            value={values.email}
            onChange={update}
            error={errors.email}
          />
          <FormInput
            id="phone"
            name="phone"
            label="Phone (optional)"
            type="tel"
            placeholder="Digits only"
            autoComplete="tel"
            value={values.phone}
            onChange={update}
            error={errors.phone}
          />
        </div>
        <ProfilePictureInput
          value={values.profilePicture}
          required
          error={errors.profilePicture}
          onChange={(profilePicture) => setValues((current) => ({ ...current, profilePicture }))}
        />
        <FormInput
          id="password"
          name="password"
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={values.password}
          onChange={update}
          error={errors.password}
        />
        <FormInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          placeholder="Enter your password again"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={update}
          error={errors.confirmPassword}
        />
        <div>
          <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => setAcceptedTerms(event.target.checked)}
              className="mt-0.5 size-4 rounded border-slate-300 accent-brand"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="font-bold text-brand underline underline-offset-2">
                Terms of Service and Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && <p className="mt-1 text-xs font-medium text-red-600">{errors.terms}</p>}
        </div>
        <PrimaryButton type="submit" className="w-full" disabled={loading}>
          {loading && <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {loading ? "Creating account…" : "Create Account"}
        </PrimaryButton>
        <p className="text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-extrabold text-brand hover:text-blue-800">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
