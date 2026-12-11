import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import RoleTabs from "../components/RoleTabs.jsx";

export default function Login() {
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  function update(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!values.password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
  }

  return (
    <AuthLayout eyebrow="Welcome back" title="Sign in to your account" description="Choose your role and enter your account details to continue.">
      <form className="space-y-5" onSubmit={submit} noValidate>
        <RoleTabs roles={["student", "warden", "admin"]} selected={role} onChange={setRole} />
        <FormInput id="email" name="email" label="Email address" type="email" placeholder="you@university.edu" autoComplete="email" value={values.email} onChange={update} error={errors.email} />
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
          rightElement={<button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-3 text-xs font-bold text-slate-500 hover:text-brand">{showPassword ? "Hide" : "Show"}</button>}
        />
        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="flex items-center gap-2 text-slate-600">
            <input type="checkbox" className="size-4 rounded border-slate-300 accent-brand" />
            Remember me
          </label>
          <button type="button" className="font-bold text-brand hover:text-blue-800">Forgot Password?</button>
        </div>
        <PrimaryButton type="submit" className="w-full">Login</PrimaryButton>
        <p className="text-center text-sm text-slate-500">
          New to Hostel Pass? <Link to="/register" className="font-extrabold text-brand hover:text-blue-800">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
