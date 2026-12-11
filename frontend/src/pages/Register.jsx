import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import RoleTabs from "../components/RoleTabs.jsx";

export default function Register() {
  const [role, setRole] = useState("student");
  const [values, setValues] = useState({
    name: "",
    studentId: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});

  function update(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (values.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (role === "student" && !values.studentId.trim()) nextErrors.studentId = "Student ID is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (values.phone && !/^\d{7,15}$/.test(values.phone)) nextErrors.phone = "Use 7 to 15 digits.";
    if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
      nextErrors.password = "Use at least 8 characters, including a letter and a number.";
    }
    if (values.confirmPassword !== values.password) nextErrors.confirmPassword = "Passwords do not match.";
    if (!acceptedTerms) nextErrors.terms = "You must agree before creating an account.";
    setErrors(nextErrors);
  }

  return (
    <AuthLayout eyebrow="Join your campus" title="Create your account" description="A few details are all you need to get started.">
      <form className="space-y-4" onSubmit={submit} noValidate>
        <RoleTabs roles={["student", "warden"]} selected={role} onChange={setRole} />
        <FormInput id="name" name="name" label="Full Name" placeholder="Your full name" autoComplete="name" value={values.name} onChange={update} error={errors.name} />
        {role === "student" && <FormInput id="studentId" name="studentId" label="Student ID" placeholder="e.g. ST5007-001" value={values.studentId} onChange={update} error={errors.studentId} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput id="email" name="email" label="Email" type="email" placeholder="you@university.edu" autoComplete="email" value={values.email} onChange={update} error={errors.email} />
          <FormInput id="phone" name="phone" label="Phone (optional)" type="tel" placeholder="Digits only" autoComplete="tel" value={values.phone} onChange={update} error={errors.phone} />
        </div>
        <FormInput id="password" name="password" label="Password" type="password" placeholder="At least 8 characters" autoComplete="new-password" value={values.password} onChange={update} error={errors.password} />
        <FormInput id="confirmPassword" name="confirmPassword" label="Confirm Password" type="password" placeholder="Enter your password again" autoComplete="new-password" value={values.confirmPassword} onChange={update} error={errors.confirmPassword} />
        <div>
          <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600">
            <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-0.5 size-4 rounded border-slate-300 accent-brand" />
            <span>I agree to the <Link to="/terms" className="font-bold text-brand underline underline-offset-2">Terms of Service and Privacy Policy</Link>.</span>
          </label>
          {errors.terms && <p className="mt-1 text-xs font-medium text-red-600">{errors.terms}</p>}
        </div>
        <PrimaryButton type="submit" className="w-full">Create Account</PrimaryButton>
        <p className="text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="font-extrabold text-brand hover:text-blue-800">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
