import { useEffect, useMemo, useState } from "react";
import StaffLayout from "../layouts/StaffLayout.jsx";
import { createStudent, deleteStudent, getStudents, updateStudent } from "../api/studentsApi.js";
import useAuth from "../context/useAuth.js";
import { Dialog, IconAction, KpiCard, Pagination, SearchField, StatusBadge, Tabs } from "../components/staff/StaffUi.jsx";
import { exportCsv } from "../utils/exportCsv.js";

const EMPTY = { student_id: "", name: "", email: "", room: "", block: "A", course: "", year: "", guardian: "", guardian_phone: "", status: "In Hostel" };
const PAGE_SIZE = 8;

export default function StaffStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [block, setBlock] = useState("all");
  const [course, setCourse] = useState("all");
  const [status, setStatus] = useState("all");
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    try { setStudents(await getStudents()); setError(""); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { document.title = "Students - Hostel Pass"; Promise.resolve().then(refresh); }, []);

  const blocks = [...new Set(students.map((student) => student.block).filter(Boolean))].sort();
  const courses = [...new Set(students.map((student) => student.course).filter(Boolean))].sort();
  const counts = {
    all: students.length,
    hostel: students.filter((student) => student.status === "In Hostel").length,
    outing: students.filter((student) => student.status === "Out on Outing").length,
    leave: students.filter((student) => student.status === "On Leave").length,
  };
  const filtered = useMemo(() => students.filter((student) => {
    const search = `${student.name} ${student.student_id} ${student.room} ${student.email} ${student.guardian}`.toLowerCase();
    const tabStatus = tab === "hostel" ? student.status === "In Hostel" : tab === "outing" ? student.status === "Out on Outing" : tab === "leave" ? student.status === "On Leave" : true;
    return search.includes(query.toLowerCase()) && tabStatus && (block === "all" || student.block === block) && (course === "all" || student.course === course) && (status === "all" || student.status === status);
  }), [students, query, tab, block, course, status]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function filterChange(setter, value) { setter(value); setPage(1); setSelected([]); }

  function clearFilters() { setQuery(""); setTab("all"); setBlock("all"); setCourse("all"); setStatus("all"); }
  function toggleRow(id) { setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); }
  function togglePage() { setSelected((current) => pageRows.every((student) => current.includes(student.id)) ? current.filter((id) => !pageRows.some((student) => student.id === id)) : [...new Set([...current, ...pageRows.map((student) => student.id)])]); }
  function openAdd() { setForm(EMPTY); setDialog({ kind: "form" }); setError(""); }
  function openEdit(student) { setForm({ ...EMPTY, ...student }); setDialog({ kind: "form", student }); setError(""); }
  async function saveStudent(event) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const details = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]));
    try {
      if (dialog.student) { await updateStudent(dialog.student.id, details); setNotice("Student record updated."); }
      else { await createStudent(details); setNotice("Student record added."); }
      setDialog(null); await refresh();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  async function removeStudent(student) {
    if (!window.confirm(`Delete ${student.name}'s student record?`)) return;
    setBusy(true); setError(""); setNotice("");
    try { await deleteStudent(student.id); setNotice("Student record deleted."); setSelected((ids) => ids.filter((id) => id !== student.id)); await refresh(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function exportStudents() {
    const rows = selected.length ? filtered.filter((student) => selected.includes(student.id)) : filtered;
    exportCsv("hostel-students.csv", rows, [["student_id", "Student ID"], ["name", "Student"], ["email", "Email"], ["room", "Room"], ["block", "Block"], ["course", "Course"], ["year", "Year"], ["guardian", "Guardian"], ["guardian_phone", "Guardian phone"], ["status", "Status"]]);
  }

  return <StaffLayout title="Students">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-slate-500">Dashboard <span className="px-1">/</span><span className="text-brand">Students</span></p><h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Students</h1></div><div className="flex gap-2"><button type="button" onClick={exportStudents} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50">⇩ Export</button><button type="button" onClick={openAdd} className="min-h-10 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700">＋ Add Student</button></div></div>
    {(error || notice) && <div role={error ? "alert" : "status"} className={`mb-4 rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error || notice}</div>}
    <section className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="Total students" value={counts.all} icon="♟" /><KpiCard label="Currently in hostel" value={counts.hostel} icon="⌂" tone="green" /><KpiCard label="Out on outing" value={counts.outing} icon="➤" tone="amber" /><KpiCard label="On leave" value={counts.leave} icon="▤" tone="violet" /></section>
    <section className="overflow-hidden rounded-xl border border-[#eef2f7] bg-white shadow-sm">
      <Tabs value={tab} onChange={(value) => filterChange(setTab, value)} items={[{ value: "all", label: "All Students", count: counts.all }, { value: "hostel", label: "In Hostel", count: counts.hostel }, { value: "outing", label: "Out on Outing", count: counts.outing }, { value: "leave", label: "On Leave", count: counts.leave }]} />
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3 sm:p-4"><SearchField value={query} onChange={(value) => filterChange(setQuery, value)} placeholder="Search by name, ID or room…" /><select aria-label="Filter by block" value={block} onChange={(event) => filterChange(setBlock, event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600"><option value="all">▦ Block: All</option>{blocks.map((item) => <option key={item} value={item}>Block {item}</option>)}</select><select aria-label="Filter by course" value={course} onChange={(event) => filterChange(setCourse, event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600"><option value="all">◇ Course: All</option>{courses.map((item) => <option key={item} value={item}>{item}</option>)}</select><select aria-label="Filter by status" value={status} onChange={(event) => filterChange(setStatus, event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600"><option value="all">◷ Status: All</option><option>In Hostel</option><option>Out on Outing</option><option>On Leave</option></select><button type="button" onClick={clearFilters} className="ml-auto px-2 py-2 text-xs font-bold text-brand hover:text-blue-800">Clear Filters</button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-xs"><thead className="bg-blue-50/70 font-bold text-slate-600"><tr><th className="w-10 px-3 py-3"><input aria-label="Select current page" type="checkbox" checked={pageRows.length > 0 && pageRows.every((student) => selected.includes(student.id))} onChange={togglePage} className="size-4 accent-blue-600" /></th>{["Student", "Student ID", "Room", "Course", "Guardian Contact", "Status", "Actions"].map((heading) => <th key={heading} className="px-3 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{pageRows.map((student, index) => <tr key={student.id} className="hover:bg-slate-50/70"><td className="px-3 py-2.5"><input aria-label={`Select ${student.name}`} type="checkbox" checked={selected.includes(student.id)} onChange={() => toggleRow(student.id)} className="size-4 accent-blue-600" /></td><td className="px-3 py-2.5"><div className="flex items-center gap-2.5"><span className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${["bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-violet-100 text-violet-700"][index % 4]}`}>{student.name?.slice(0, 1).toUpperCase()}</span><span className="min-w-36"><span className="block font-bold text-slate-800">{student.name}</span><span className="mt-0.5 block text-[10px] text-slate-400">{student.email || "Student account"}</span></span></div></td><td className="whitespace-nowrap px-3 py-2.5 font-semibold text-slate-600">{student.student_id || "—"}</td><td className="whitespace-nowrap px-3 py-2.5"><span className="block font-semibold text-slate-700">Room {student.room || "—"}</span><span className="text-[10px] text-slate-400">Block {student.block || "—"}</span></td><td className="px-3 py-2.5"><span className="block font-semibold text-slate-700">{student.course || "—"}</span><span className="text-[10px] text-slate-400">{student.year}</span></td><td className="px-3 py-2.5"><span className="block font-semibold text-slate-700">{student.guardian || "Not provided"}</span><span className="text-[10px] text-slate-400">{student.guardian_phone}</span></td><td className="px-3 py-2.5"><StatusBadge status={student.status || "In Hostel"} /></td><td className="px-3 py-2.5"><div className="flex gap-1"><IconAction label={`View ${student.name}`} tone="blue" onClick={() => setDialog({ kind: "view", student })}><span aria-hidden="true">◉</span></IconAction><IconAction label={`Edit ${student.name}`} tone="green" onClick={() => openEdit(student)}><span aria-hidden="true">✎</span></IconAction><div className="group relative"><IconAction label={`More actions for ${student.name}`}><span aria-hidden="true">•••</span></IconAction><div className="absolute right-0 top-8 z-10 hidden w-28 rounded-lg border border-slate-200 bg-white p-1 shadow-lg group-focus-within:block group-hover:block"><button onClick={() => setDialog({ kind: "view", student })} className="block w-full rounded px-2 py-1.5 text-left text-xs hover:bg-slate-50">View</button>{user.role === "admin" && <button onClick={() => removeStudent(student)} className="block w-full rounded px-2 py-1.5 text-left text-xs text-rose-700 hover:bg-rose-50">Delete</button>}</div></div></div></td></tr>)}</tbody></table>{pageRows.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No student records match those filters.</p>}</div>
      <Pagination page={page} pages={pages} onChange={setPage} start={filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0} end={Math.min(page * PAGE_SIZE, filtered.length)} total={filtered.length} noun="students" />
    </section>

    {dialog?.kind === "view" && <Dialog title="Student details" onClose={() => setDialog(null)}><div className="mb-5 flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full bg-blue-100 text-lg font-bold text-brand">{dialog.student.name.slice(0, 1)}</span><div><p className="font-bold text-slate-900">{dialog.student.name}</p><p className="text-sm text-slate-500">{dialog.student.student_id}</p></div></div><dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">{[["Email", "email"], ["Course", "course"], ["Year", "year"], ["Room", "room"], ["Block", "block"], ["Status", "status"], ["Guardian", "guardian"], ["Guardian contact", "guardian_phone"]].map(([label, key]) => <div key={key}><dt className="text-xs font-semibold text-slate-400">{label}</dt><dd className="mt-1 font-medium text-slate-700">{dialog.student[key] || "—"}</dd></div>)}</dl><div className="mt-6 flex justify-end gap-2"><button onClick={() => openEdit(dialog.student)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">Edit student</button></div></Dialog>}
    {dialog?.kind === "form" && <Dialog title={dialog.student ? "Edit student" : "Add student"} onClose={() => setDialog(null)} width="max-w-2xl"><form onSubmit={saveStudent} className="grid gap-3 sm:grid-cols-2">{[["name", "Student name", true], ["student_id", "Student ID", false], ["email", "Email", false], ["room", "Room", false], ["course", "Course", true], ["year", "Year", false], ["guardian", "Guardian name", false], ["guardian_phone", "Guardian contact", false]].map(([key, label, required]) => <label key={key} className="text-xs font-bold text-slate-600">{label}<input required={required} value={form[key] || ""} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-brand" /></label>)}<label className="text-xs font-bold text-slate-600">Block<select value={form.block} onChange={(event) => setForm({ ...form, block: event.target.value })} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal">{["A", "B", "C", "D"].map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-xs font-bold text-slate-600">Current status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"><option>In Hostel</option><option>Out on Outing</option><option>On Leave</option></select></label><div className="mt-2 flex justify-end gap-2 sm:col-span-2"><button type="button" onClick={() => setDialog(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">Cancel</button><button disabled={busy} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving…" : dialog.student ? "Save changes" : "Add student"}</button></div></form></Dialog>}
  </StaffLayout>;
}
