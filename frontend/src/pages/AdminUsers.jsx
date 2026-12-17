import { useState } from "react";
import { Navigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import FormInput from "../components/FormInput.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import useAuth from "../context/useAuth.js";
import { createStaffAccount } from "../api/adminApi.js";

const initialValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "warden",
};

export default function AdminUsers() {
  const { user } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
      setError("Use at least 8 characters, including a letter and a number.");
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { user: created } = await createStaffAccount(values);
      setNotice(`${created.role} account created for ${created.email}.`);
      setValues(initialValues);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Administrator"
      title="Create a staff account"
      description="Assign administrator and warden access to authorized staff."
    >
      <form className="space-y-4" onSubmit={submit}>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
        {notice && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}
        <FormInput id="name" name="name" label="Full name" value={values.name} onChange={update} required />
        <FormInput id="email" name="email" label="Email address" type="email" autoComplete="email" value={values.email} onChange={update} required />
        <label className="block text-sm font-semibold text-slate-700" htmlFor="role">Staff role</label>
        <select id="role" name="role" value={values.role} onChange={update} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <option value="warden">Warden</option>
          <option value="admin">Administrator</option>
        </select>
        <FormInput id="password" name="password" label="Temporary password" type="password" autoComplete="new-password" value={values.password} onChange={update} required />
        <FormInput id="confirmPassword" name="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={update} required />
        <PrimaryButton type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating account…" : "Create staff account"}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
