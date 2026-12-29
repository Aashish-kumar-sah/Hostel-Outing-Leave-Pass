import { useEffect, useMemo, useState } from "react";
import StaffLayout from "../layouts/StaffLayout.jsx";
import { createStudent, deleteStudent, getStudents, updateStudent } from "../api/studentsApi.js";
import useAuth from "../context/useAuth.js";

const EMPTY = { name: "", course: "" };

export default function StaffStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("all");
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    try { setStudents(await getStudents()); setError(""); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { document.title = "Students - Hostel Pass"; refresh(); }, []);

  const courses = [...new Set(students.map((student) => student.course).filter(Boolean))];
  const filtered = useMemo(() => students.filter((student) => `${student.name} ${student.course}`.toLowerCase().includes(query.toLowerCase()) && (course === "all" || student.course === course)), [students, query, course]);

  function startEdit(student) {
    setEditing(student.id); setForm({ name: student.name, course: student.course }); setFormOpen(true); setNotice(""); setError("");
  }
  function startCreate() {
    setEditing(null); setForm(EMPTY); setFormOpen(true); setNotice(""); setError("");
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if (editing) { await updateStudent(editing, form); setNotice("Student record updated."); }
      else { await createStudent(form); setNotice("Student record added."); }
      setForm(EMPTY); setEditing(null); setFormOpen(false); await refresh();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function remove(student) {
    if (!window.confirm(`Delete ${student.name}'s student record?`)) return;
    setBusy(true); setError(""); setNotice("");
    try { await deleteStudent(student.id); setNotice("Student record deleted."); await refresh(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <StaffLayout title="Students">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-slate-500">Dashboard / Students</p><h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Students</h1><p className="mt-1 text-sm text-slate-500">Manage student records and course information.</p></div><div className="flex gap-2"><button type="button" onClick={refresh} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">↻ Refresh</button><button type="button" onClick={startCreate} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800">＋ Add student</button></div></div>
    {(error || notice) && <div role={error ? "alert" : "status"} className={`mb-5 rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error || notice}</div>}
    {formOpen && <section className="mb-5 rounded-xl border border-blue-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="font-display text-lg font-extrabold text-slate-900">{editing ? "Edit student" : "Add student"}</h2><p className="mt-1 text-xs text-slate-500">Enter the student name and course.</p></div><button type="button" aria-label="Close form" onClick={() => setFormOpen(false)} className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100">×</button></div><form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]"><label className="text-xs font-bold text-slate-600">Student name<input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-brand" placeholder="Full name" /></label><label className="text-xs font-bold text-slate-600">Course<input required maxLength={100} value={form.course} onChange={(event) => setForm({ ...form, course: event.target.value })} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-brand" placeholder="e.g. BSc CSIT" /></label><button disabled={busy} className="self-end rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving…" : editing ? "Save changes" : "Add student"}</button><button type="button" onClick={() => { setFormOpen(false); setEditing(null); setForm(EMPTY); }} className="self-end rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button></form></section>}
    <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"><p className="text-2xl font-extrabold text-slate-900">{students.length}</p><p className="mt-1 text-xs text-slate-500">Total student records</p></article><article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm"><p className="text-2xl font-extrabold text-slate-900">{courses.length}</p><p className="mt-1 text-xs text-slate-500">Courses represented</p></article><article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:col-span-2"><p className="text-sm font-bold text-slate-800">Student directory</p><p className="mt-1 text-xs text-slate-500">Search and edit the records available to your hostel office.</p></article></section>
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-wrap gap-3 border-b border-slate-100 p-4"><input aria-label="Search students" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or course…" className="min-h-10 min-w-52 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand"/><select aria-label="Filter by course" value={course} onChange={(event) => setCourse(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm"><option value="all">Course: All</option>{courses.map((item) => <option key={item} value={item}>{item}</option>)}</select><button onClick={() => { setQuery(""); setCourse("all"); }} className="px-2 text-sm font-bold text-brand">Clear filters</button></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-blue-50/70 text-xs font-bold text-slate-500"><tr><th className="w-12 px-4 py-3">#</th><th className="px-4 py-3">Student</th><th className="px-4 py-3">Student ID</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((student, index) => <tr key={student.id} className="hover:bg-slate-50/70"><td className="px-4 py-3 text-slate-400">{index + 1}</td><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-blue-100 font-bold text-brand">{student.name?.slice(0, 1).toUpperCase()}</span><span className="font-bold text-slate-800">{student.name}</span></div></td><td className="px-4 py-3 text-slate-500">—</td><td className="px-4 py-3 font-medium text-slate-700">{student.course}</td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => startEdit(student)} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100">Edit</button>{user.role === "admin" && <button disabled={busy} onClick={() => remove(student)} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50">Delete</button>}</div></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No student records match those filters.</p>}</div><div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">Showing {filtered.length} of {students.length} students</div></section>
  </StaffLayout>;
}
