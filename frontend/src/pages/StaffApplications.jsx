import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import StaffLayout from "../layouts/StaffLayout.jsx";
import { getPasses, reviewPass } from "../api/passesApi.js";
import { Dialog, IconAction, KpiCard, Pagination, SearchField, StatusBadge, Tabs } from "../components/staff/StaffUi.jsx";
import { exportCsv } from "../utils/exportCsv.js";

const PAGE_SIZE = 8;
const dateText = (value) => new Date(value).toLocaleDateString("en-CA");
const dateTime = (value) => new Date(value).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export default function StaffApplications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [passes, setPasses] = useState([]);
  const [query, setQuery] = useState("");
  const status = searchParams.get("status") || "all";
  const type = searchParams.get("type") || "all";
  const [destination, setDestination] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    try { setPasses(await getPasses()); setError(""); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { document.title = "Applications - Hostel Pass"; Promise.resolve().then(refresh); }, []);
  const counts = {
    all: passes.length,
    pending: passes.filter((pass) => pass.status === "pending").length,
    approved: passes.filter((pass) => pass.status === "approved").length,
    rejected: passes.filter((pass) => pass.status === "rejected").length,
    outing: passes.filter((pass) => pass.pass_type === "outing").length,
    leave: passes.filter((pass) => pass.pass_type === "leave").length,
  };
  const destinations = [...new Set(passes.map((pass) => pass.destination).filter(Boolean))].sort();
  const filtered = useMemo(() => passes.filter((pass) => {
    const searchable = `${pass.student_name || ""} ${pass.student_id || ""} ${pass.student_email || ""} ${pass.destination || ""} ${pass.reason || ""}`.toLowerCase();
    const created = dateText(pass.created_at);
    return searchable.includes(query.toLowerCase()) && (status === "all" || pass.status === status) && (type === "all" || pass.pass_type === type) && (destination === "all" || pass.destination === destination) && (!fromDate || created >= fromDate) && (!toDate || created <= toDate);
  }), [passes, query, status, type, destination, fromDate, toDate]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function clearSelectionAndPage() { setPage(1); setSelected([]); }
  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
    clearSelectionAndPage();
  }
  function changeType(value) { updateParam("type", value); }
  function changeStatus(value) { updateParam("status", value); }
  function clearFilters() { setQuery(""); setDestination("all"); setFromDate(""); setToDate(""); setSearchParams({}); clearSelectionAndPage(); }
  function toggleRow(id) { setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); }
  function togglePage() { setSelected((current) => pageRows.every((pass) => current.includes(pass.id)) ? current.filter((id) => !pageRows.some((pass) => pass.id === id)) : [...new Set([...current, ...pageRows.map((pass) => pass.id)])]); }
  async function decide(pass, nextStatus) {
    setBusy(pass.id); setError(""); setNotice("");
    try { await reviewPass(pass.id, nextStatus); setNotice(`Application ${nextStatus}.`); setDialog(null); await refresh(); }
    catch (err) { setError(err.message); }
    finally { setBusy(null); }
  }
  function exportApplications() {
    const rows = selected.length ? filtered.filter((pass) => selected.includes(pass.id)) : filtered;
    exportCsv("hostel-applications.csv", rows, [["student_name", "Student"], ["student_id", "Student ID"], ["pass_type", "Type"], ["departure_at", "Departure"], ["expected_return_at", "Expected return"], ["reason", "Reason"], ["created_at", "Applied on"], ["status", "Status"]]);
  }

  return <StaffLayout title="Applications">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-slate-500">Dashboard <span className="px-1">/</span><span className="text-brand">Applications</span></p><h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">Applications</h1></div><div className="flex gap-2"><button type="button" onClick={exportApplications} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50">⇩ Export</button><button type="button" onClick={() => changeStatus("pending")} className="min-h-10 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white shadow-sm hover:bg-blue-700">Review pending ({counts.pending})</button></div></div>
    {(error || notice) && <div role={error ? "alert" : "status"} className={`mb-4 rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{error || notice}</div>}
    <section className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><KpiCard label="Total applications" value={counts.all} icon="▤" /><KpiCard label="Pending applications" value={counts.pending} icon="➤" tone="amber" /><KpiCard label="Approved applications" value={counts.approved} icon="✓" tone="green" /><KpiCard label="Rejected applications" value={counts.rejected} icon="×" tone="red" /></section>
    <section className="overflow-hidden rounded-xl border border-[#eef2f7] bg-white shadow-sm">
      <Tabs value={type} onChange={changeType} items={[{ value: "all", label: "All Applications", count: counts.all }, { value: "outing", label: "Outing Pass", count: counts.outing }, { value: "leave", label: "Leave Pass", count: counts.leave }]} />
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3 sm:p-4"><SearchField value={query} onChange={(value) => { setQuery(value); clearSelectionAndPage(); }} placeholder="Search student name or ID…" /><select aria-label="Filter by status" value={status} onChange={(event) => changeStatus(event.target.value)} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600"><option value="all">◷ Status: All</option>{["pending", "approved", "rejected"].map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select><select aria-label="Filter by destination" value={destination} onChange={(event) => { setDestination(event.target.value); clearSelectionAndPage(); }} className="min-h-10 max-w-48 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600"><option value="all">⌖ Destination: All</option>{destinations.map((item) => <option key={item} value={item}>{item}</option>)}</select><label className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-2 text-xs text-slate-500">Date <input aria-label="Applied from" type="date" value={fromDate} onChange={(event) => { setFromDate(event.target.value); clearSelectionAndPage(); }} className="w-[125px] text-xs" /><span>–</span><input aria-label="Applied until" type="date" value={toDate} onChange={(event) => { setToDate(event.target.value); clearSelectionAndPage(); }} className="w-[125px] text-xs" /></label><button type="button" onClick={clearFilters} className="ml-auto px-2 py-2 text-xs font-bold text-brand hover:text-blue-800">Clear Filters</button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-xs"><thead className="bg-blue-50/70 font-bold text-slate-600"><tr><th className="w-10 px-3 py-3"><input aria-label="Select current page" type="checkbox" checked={pageRows.length > 0 && pageRows.every((pass) => selected.includes(pass.id))} onChange={togglePage} className="size-4 accent-blue-600" /></th>{["Student", "Type", "Duration", "Reason", "Applied on", "Status", "Actions"].map((heading) => <th key={heading} className="px-3 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{pageRows.map((pass, index) => <tr key={pass.id} className="hover:bg-slate-50/70"><td className="px-3 py-2.5"><input aria-label={`Select application ${pass.id}`} type="checkbox" checked={selected.includes(pass.id)} onChange={() => toggleRow(pass.id)} className="size-4 accent-blue-600" /></td><td className="px-3 py-2.5"><div className="flex items-center gap-2.5"><span className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${["bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-violet-100 text-violet-700"][index % 4]}`}>{(pass.student_name || "S").slice(0, 1).toUpperCase()}</span><span className="min-w-32"><span className="block font-bold text-slate-800">{pass.student_name || "Student"}</span><span className="mt-0.5 block text-[10px] text-slate-400">{pass.student_id || pass.student_email || `Request #${pass.id}`}</span></span></div></td><td className="px-3 py-2.5"><StatusBadge status={pass.pass_type} /></td><td className="whitespace-nowrap px-3 py-2.5"><span className="block font-semibold text-slate-700">{dateTime(pass.departure_at)}</span><span className="mt-0.5 block text-[10px] text-slate-400">to {dateTime(pass.expected_return_at)}</span></td><td className="max-w-40 px-3 py-2.5 text-slate-600">{pass.reason}</td><td className="whitespace-nowrap px-3 py-2.5 text-slate-600">{dateText(pass.created_at)}</td><td className="px-3 py-2.5"><StatusBadge status={pass.status} /></td><td className="px-3 py-2.5"><div className="flex gap-1"><IconAction label="View application" tone="blue" onClick={() => setDialog({ kind: "view", pass })}><span aria-hidden="true">◉</span></IconAction>{pass.status === "pending" ? <><IconAction label="Approve application" tone="green" onClick={() => setDialog({ kind: "review", pass, nextStatus: "approved" })}><span aria-hidden="true">✓</span></IconAction><IconAction label="Reject application" tone="red" onClick={() => setDialog({ kind: "review", pass, nextStatus: "rejected" })}><span aria-hidden="true">×</span></IconAction></> : <span className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-400" title="Reviewed">•••</span>}</div></td></tr>)}</tbody></table>{pageRows.length === 0 && <p className="p-10 text-center text-sm text-slate-500">No applications match those filters.</p>}</div>
      <Pagination page={page} pages={pages} onChange={setPage} start={filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0} end={Math.min(page * PAGE_SIZE, filtered.length)} total={filtered.length} noun="applications" />
    </section>

    {dialog?.kind === "view" && <Dialog title="Application details" onClose={() => setDialog(null)}><div className="flex items-start justify-between gap-3"><div><p className="font-bold text-slate-900">{dialog.pass.student_name || "Student"}</p><p className="mt-1 text-xs text-slate-500">{dialog.pass.student_id || dialog.pass.student_email}</p></div><StatusBadge status={dialog.pass.status} /></div><dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">{[["Request type", dialog.pass.pass_type], ["Destination", dialog.pass.destination], ["Departure", dateTime(dialog.pass.departure_at)], ["Expected return", dateTime(dialog.pass.expected_return_at)], ["Reason", dialog.pass.reason], ["Submitted", dateTime(dialog.pass.created_at)]].map(([label, value]) => <div key={label} className="col-span-2 sm:col-span-1"><dt className="text-xs font-semibold text-slate-400">{label}</dt><dd className="mt-1 font-medium capitalize text-slate-700">{value || "—"}</dd></div>)}</dl>{dialog.pass.attachments?.length > 0 && <div className="mt-4"><p className="text-xs font-bold text-slate-500">Attachments</p><ul className="mt-1 list-inside list-disc text-sm">{dialog.pass.attachments.map((file, index) => <li key={`${file.name}-${index}`}><a href={file.data} target="_blank" rel="noreferrer" className="text-brand underline">{file.name}</a></li>)}</ul></div>}<div className="mt-6 flex justify-end gap-2"><button onClick={() => setDialog(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">Close</button>{dialog.pass.status === "pending" && <><button onClick={() => setDialog({ kind: "review", pass: dialog.pass, nextStatus: "rejected" })} className="rounded-lg bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">Reject</button><button onClick={() => setDialog({ kind: "review", pass: dialog.pass, nextStatus: "approved" })} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white">Approve</button></>}</div></Dialog>}
    {dialog?.kind === "review" && <Dialog title={`${dialog.nextStatus === "approved" ? "Approve" : "Reject"} application?`} onClose={() => setDialog(null)} width="max-w-md"><p className="text-sm leading-6 text-slate-600">{dialog.pass.student_name || "This student"}’s {dialog.pass.pass_type} request to <strong>{dialog.pass.destination}</strong> will be marked {dialog.nextStatus}.</p><div className="mt-6 flex justify-end gap-2"><button onClick={() => setDialog(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600">Cancel</button><button disabled={busy === dialog.pass.id} onClick={() => decide(dialog.pass, dialog.nextStatus)} className={`rounded-lg px-4 py-2 text-sm font-bold text-white disabled:opacity-50 ${dialog.nextStatus === "approved" ? "bg-emerald-600" : "bg-rose-600"}`}>{busy === dialog.pass.id ? "Saving…" : `Confirm ${dialog.nextStatus}`}</button></div></Dialog>}
  </StaffLayout>;
}
