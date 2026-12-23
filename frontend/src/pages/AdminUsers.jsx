import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import FormInput from "../components/FormInput.jsx";
import Navbar from "../components/Navbar.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import useAuth from "../context/useAuth.js";
import { createStaffAccount, deleteUser, getUsers, updateUser } from "../api/adminApi.js";
import ProfilePictureInput from "../components/ProfilePictureInput.jsx";

const initialValues = { name: "", email: "", password: "", confirmPassword: "", role: "warden", profilePicture: null };
const roleStyles = { student: "bg-blue-100 text-blue-800", warden: "bg-emerald-100 text-emerald-800", admin: "bg-violet-100 text-violet-800" };

export default function AdminUsers() {
  const { user } = useAuth();
  const [values, setValues] = useState(initialValues);
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const loadUsers = useCallback(async () => {
    setListLoading(true);
    try { setUsers(await getUsers()); setError(""); }
    catch (requestError) { setError(requestError.message); }
    finally { setListLoading(false); }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;

  function updateCreateForm(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitCreate(event) {
    event.preventDefault(); setError(""); setNotice("");
    if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) return setError("Use at least 8 characters, including a letter and a number.");
    if (values.password !== values.confirmPassword) return setError("Passwords do not match.");
    setLoading(true);
    try {
      const { user: created } = await createStaffAccount(values);
      setNotice(`${created.role} account created for ${created.email}.`);
      setValues(initialValues); await loadUsers();
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }

  function beginEdit(account) {
    setEditing({ id: account.id, name: account.name, email: account.email, studentId: account.student_id || "", phone: account.phone || "", role: account.role, profilePicture: account.profile_picture || null });
    setError(""); setNotice("");
  }

  async function saveEdit(event) {
    event.preventDefault(); setError(""); setNotice(""); setActionId(editing.id);
    try {
      const { user: updated } = await updateUser(editing.id, editing);
      setNotice(`Updated ${updated.email}.`); setEditing(null); await loadUsers();
    } catch (requestError) { setError(requestError.message); }
    finally { setActionId(null); }
  }

  async function removeAccount(account) {
    if (!window.confirm(`Delete ${account.name} (${account.email})? Their pass requests will also be deleted.`)) return;
    setError(""); setNotice(""); setActionId(account.id);
    try { await deleteUser(account.id); setNotice(`Deleted ${account.email}.`); if (editing?.id === account.id) setEditing(null); await loadUsers(); }
    catch (requestError) { setError(requestError.message); }
    finally { setActionId(null); }
  }

  return <>
    <Navbar />
    <main className="min-h-[calc(100vh-137px)] bg-slate-50 px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Hostel office / Access register</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">People &amp; permissions</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Create staff sign-ins, correct account details, and remove accounts that no longer need access.</p>
        {(error || notice) && <p className={`mt-5 rounded-xl px-4 py-3 text-sm ${error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`} role={error ? "alert" : "status"}>{error || notice}</p>}

        <section className="mt-7 border-y border-slate-200 bg-white p-5 sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-slate-900">Issue staff access</h2>
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submitCreate}>
            <FormInput id="createName" name="name" label="Full name" value={values.name} onChange={updateCreateForm} required />
            <FormInput id="createEmail" name="email" label="Email address" type="email" value={values.email} onChange={updateCreateForm} required />
            <div><label htmlFor="createRole" className="mb-2 block text-sm font-semibold text-slate-700">Staff role</label><select id="createRole" name="role" value={values.role} onChange={updateCreateForm} className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"><option value="warden">Warden</option><option value="admin">Administrator</option></select></div>
            <FormInput id="createPassword" name="password" label="Temporary password" type="password" autoComplete="new-password" value={values.password} onChange={updateCreateForm} required />
            <FormInput id="createConfirmPassword" name="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={updateCreateForm} required />
            <div className="sm:col-span-2"><ProfilePictureInput value={values.profilePicture} onChange={(profilePicture) => setValues((current) => ({ ...current, profilePicture }))} /></div>
            <div className="sm:col-span-2"><PrimaryButton type="submit" disabled={loading}>{loading ? "Creating…" : "Create staff account"}</PrimaryButton></div>
          </form>
        </section>

        <section className="mt-9 border-y border-slate-200 bg-white px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Directory</p><h2 className="mt-1 font-display text-xl font-extrabold text-slate-900">Active accounts</h2></div><button type="button" onClick={loadUsers} className="border-b border-brand px-1 py-2 text-sm font-bold text-brand hover:text-blue-800">Refresh list</button></div>
          {!listLoading && <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-y border-slate-100 py-3 text-xs font-semibold text-slate-600"><span>{users.length} total</span><span>{users.filter((item) => item.role === "student").length} students</span><span>{users.filter((item) => item.role === "warden").length} wardens</span><span>{users.filter((item) => item.role === "admin").length} administrators</span></div>}
          {listLoading ? <p className="py-8 text-sm text-slate-500" role="status">Loading accounts…</p> : users.length === 0 ? <p className="py-8 text-sm text-slate-500">No accounts found.</p> : (
            <div className="mt-5 divide-y divide-slate-100">
              {users.map((account) => <article key={account.id} className="py-5">
                {editing?.id === account.id ? <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveEdit}>
                  <FormInput id={`name-${account.id}`} name="name" label="Full name" value={editing.name} onChange={(event) => setEditing((current) => ({ ...current, name: event.target.value }))} required />
                  <FormInput id={`email-${account.id}`} name="email" label="Email" type="email" value={editing.email} onChange={(event) => setEditing((current) => ({ ...current, email: event.target.value }))} required />
                  <FormInput id={`student-${account.id}`} name="studentId" label="Student ID" value={editing.studentId} onChange={(event) => setEditing((current) => ({ ...current, studentId: event.target.value }))} />
                  <FormInput id={`phone-${account.id}`} name="phone" label="Phone" value={editing.phone} onChange={(event) => setEditing((current) => ({ ...current, phone: event.target.value }))} />
                  <div className="sm:col-span-2"><ProfilePictureInput value={editing.profilePicture} required={editing.role === "student"} onChange={(profilePicture) => setEditing((current) => ({ ...current, profilePicture }))} id={`picture-${account.id}`} /></div>
                  <div><label htmlFor={`role-${account.id}`} className="mb-2 block text-sm font-semibold text-slate-700">Role</label><select id={`role-${account.id}`} value={editing.role} onChange={(event) => setEditing((current) => ({ ...current, role: event.target.value }))} className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"><option value="student">Student</option><option value="warden">Warden</option><option value="admin">Administrator</option></select></div>
                  <div className="flex items-end gap-2"><PrimaryButton type="submit" disabled={actionId === account.id}>{actionId === account.id ? "Saving…" : "Save changes"}</PrimaryButton><button type="button" onClick={() => setEditing(null)} className="min-h-12 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-600">Cancel</button></div>
                </form> : <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">{account.profile_picture && <img src={account.profile_picture} alt="" className="size-12 rounded-full object-cover" />}<div><p className="font-bold text-slate-900">{account.name} {account.id === user.id && <span className="text-xs font-medium text-slate-500">(you)</span>}</p><p className="break-all text-sm text-slate-500">{account.email}</p><div className="mt-2 flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${roleStyles[account.role]}`}>{account.role}</span>{account.student_id && <span className="text-xs text-slate-500">ID: {account.student_id}</span>}{account.phone && <span className="text-xs text-slate-500">Phone: {account.phone}</span>}</div></div></div>
                  <div className="flex gap-2"><button type="button" onClick={() => beginEdit(account)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">Edit</button><button type="button" disabled={account.id === user.id || actionId === account.id} onClick={() => removeAccount(account)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">{actionId === account.id ? "Deleting…" : "Delete"}</button></div>
                </div>}
              </article>)}
            </div>
          )}
        </section>
      </div>
    </main>
    <Footer />
  </>;
}
