import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import FormInput from "../components/FormInput.jsx";
import Navbar from "../components/Navbar.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import useAuth from "../context/useAuth.js";
import { deleteAccount, updateProfile } from "../api/authApi.js";
import ProfilePictureInput from "../components/ProfilePictureInput.jsx";

export default function Account() {
  const { user, setCurrentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name || "", email: user.email || "", studentId: user.student_id || "", phone: user.phone || "", profilePicture: user.profile_picture || null,
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function change(event) {
    setForm((value) => ({ ...value, [event.target.name]: event.target.value }));
  }

  async function save(event) {
    event.preventDefault();
    setError(""); setNotice(""); setSaving(true);
    try {
      const result = await updateProfile(form);
      setCurrentUser(result.user);
      setNotice("Your account details were updated.");
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }

  async function remove(event) {
    event.preventDefault();
    if (!window.confirm("Delete your account and all associated pass requests? This cannot be undone.")) return;
    setError(""); setNotice(""); setDeleting(true);
    try {
      await deleteAccount(currentPassword);
      setCurrentUser(null);
      navigate("/", { replace: true, state: { success: "Your account was deleted." } });
    } catch (requestError) { setError(requestError.message); }
    finally { setDeleting(false); }
  }

  return <>
    <Navbar />
    <main className="min-h-[calc(100vh-137px)] bg-slate-50 px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">Your account</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">Account settings</h1>
        {location.state?.needsProfilePicture && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">Upload a profile picture to continue using your student account.</p>}
        {(error || notice) && <p className={`mt-5 rounded-xl px-4 py-3 text-sm ${error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`} role={error ? "alert" : "status"}>{error || notice}</p>}
        <form onSubmit={save} className="mt-7 space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-slate-900">Profile details</h2>
          <FormInput id="name" name="name" label="Full name" value={form.name} onChange={change} required />
          <FormInput id="email" name="email" label="Email address" type="email" value={form.email} onChange={change} required />
          {user.role === "student" && <FormInput id="studentId" name="studentId" label="Student ID" value={form.studentId} onChange={change} />}
          <FormInput id="phone" name="phone" label="Phone (optional)" type="tel" value={form.phone} onChange={change} />
          <ProfilePictureInput value={form.profilePicture} required={user.role === "student"} onChange={(profilePicture) => setForm((current) => ({ ...current, profilePicture }))} />
          <PrimaryButton type="submit" disabled={saving}>{saving ? "Saving…" : "Save account details"}</PrimaryButton>
        </form>
        <form onSubmit={remove} className="mt-6 space-y-4 rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-red-800">Delete account</h2>
          <p className="text-sm leading-6 text-slate-600">Deleting your account also permanently deletes your pass requests. Enter your current password to confirm.</p>
          <FormInput id="currentPassword" name="currentPassword" label="Current password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
          <button type="submit" disabled={deleting} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60">{deleting ? "Deleting…" : "Delete my account"}</button>
        </form>
      </div>
    </main>
    <Footer />
  </>;
}
