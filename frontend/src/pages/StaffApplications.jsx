import { useEffect, useMemo, useState } from "react";
import StaffLayout from "../layouts/StaffLayout.jsx";
import { getPasses, reviewPass } from "../api/passesApi.js";

const statusClass = { pending: "bg-amber-100 text-amber-800", approved: "bg-emerald-100 text-emerald-800", rejected: "bg-rose-100 text-rose-700" };
const shortDate = (value) => new Date(value).toLocaleDateString("en-CA");
const when = (value) => new Date(value).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export default function StaffApplications() {
  const [passes, setPasses] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    try { setPasses(await getPasses()); setError(""); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { document.title = "Applications - Hostel Pass"; refresh(); }, []);

  const visible = useMemo(() => passes.filter((pass) => {
    const matchesText = `${pass.student_name || ""} ${pass.student_id || ""} ${pass.destination || ""}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (status === "all" || pass.status === status) && (type === "all" || pass.pass_type === type);
  }), [passes, query, status, type]);

  async function decide(pass, nextStatus) {
    setBusy(pass.id); setError(""); setNotice("");
    try { await reviewPass(pass.id, nextStatus); setNotice(`Request ${nextStatus}.`); await refresh(); }
    catch (err) { setError(err.message); }
    finally { setBusy(null); }
  }

  const counts = { all: passes.length, pending: passes.filter((p) => p.status === "pending").length, approved: passes.filter((p) => p.status === "approved").length, rejected: passes.filter((p) => p.status === "rejected").length };
  return <StaffLayout title="Applications">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-slate-500">Dashboard / Applications</p><h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Applications</h1><p className="mt-1 text-sm text-slate-500">Review outing and leave requests from residents.</p></div><button type="button" onClick={refresh} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">↻ Refresh</button></div>
    {(error || notice) && <div role={error ? "alert" : "status"} className={`mb-5 rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error || notice}</div>}
    <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[["Total applications", counts.all, "▤", "bg-blue-100 text-blue-700"], ["Pending applications", counts.pending, "➤", "bg-amber-100 text-amber-700"], ["Approved applications", counts.approved, "✓", "bg-emerald-100 text-emerald-700"], ["Rejected applications", counts.rejected, "×", "bg-rose-100 text-rose-700"]].map(([label, count, icon, color]) => <article key={label} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm"><span className={`grid size-10 place-items-center rounded-full text-lg font-bold ${color}`}>{icon}</span><div><p className="text-xl font-extrabold leading-none text-slate-900">{count}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div></article>)}
    </section>
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap gap-2 border-b border-slate-100 px-4 pt-3"><button onClick={() => setStatus("all")} className={`border-b-2 px-3 py-2 text-sm font-bold ${status === "all" ? "border-brand text-brand" : "border-transparent text-slate-500"}`}>All applications <span className="ml-1 rounded-full bg-blue-50 px-1.5 text-xs">{counts.all}</span></button>{["outing", "leave"].map((value) => <button key={value} onClick={() => setType(type === value ? "all" : value)} className={`border-b-2 px-3 py-2 text-sm font-bold capitalize ${type === value ? "border-brand text-brand" : "border-transparent text-slate-500"}`}>{value} passes</button>)}</div>
      <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4"><input aria-label="Search applications" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by student or ID…" className="min-h-10 min-w-52 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand"/><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm"><option value="all">Status: All</option>{["pending", "approved", "rejected"].map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select><select aria-label="Filter by request type" value={type} onChange={(event) => setType(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm"><option value="all">Pass type: All</option><option value="outing">Outing pass</option><option value="leave">Leave pass</option></select><button onClick={() => { setQuery(""); setStatus("all"); setType("all"); }} className="px-2 text-sm font-bold text-brand">Clear filters</button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-blue-50/70 text-xs font-bold text-slate-500"><tr>{["Student", "Type", "Duration", "Reason", "Applied on", "Status", "Actions"].map((heading) => <th key={heading} className="px-4 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{visible.map((pass) => <tr key={pass.id} className="hover:bg-slate-50/70"><td className="px-4 py-3"><p className="font-bold text-slate-800">{pass.student_name || "Student"}</p><p className="text-xs text-slate-500">{pass.student_id || pass.student_email || `Request #${pass.id}`}</p></td><td className="px-4 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold capitalize text-blue-700">{pass.pass_type} pass</span></td><td className="px-4 py-3"><p className="whitespace-nowrap font-semibold">{when(pass.departure_at)}</p><p className="mt-0.5 whitespace-nowrap text-xs text-slate-500">to {when(pass.expected_return_at)}</p></td><td className="max-w-48 px-4 py-3 text-slate-600">{pass.reason}</td><td className="whitespace-nowrap px-4 py-3 text-slate-600">{shortDate(pass.created_at)}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusClass[pass.status]}`}>{pass.status}</span></td><td className="px-4 py-3"><div className="flex gap-1.5">{pass.status === "pending" ? <><button disabled={busy === pass.id} onClick={() => decide(pass, "approved")} className="rounded-lg bg-emerald-100 px-2.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-200 disabled:opacity-50">Approve</button><button disabled={busy === pass.id} onClick={() => decide(pass, "rejected")} className="rounded-lg bg-rose-100 px-2.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-200 disabled:opacity-50">Reject</button></> : <span className="text-xs text-slate-400">Reviewed</span>}</div></td></tr>)}</tbody></table>{visible.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No applications match those filters.</p>}</div>
      <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">Showing {visible.length} of {passes.length} applications</div>
    </section>
  </StaffLayout>;
}
