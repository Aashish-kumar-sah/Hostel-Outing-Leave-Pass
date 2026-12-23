import { useCallback, useEffect, useState } from "react";
import Footer from "../components/Footer.jsx";
import FormInput from "../components/FormInput.jsx";
import Navbar from "../components/Navbar.jsx";
import PrimaryButton from "../components/PrimaryButton.jsx";
import DocumentAttachments from "../components/DocumentAttachments.jsx";
import useAuth from "../context/useAuth.js";
import {
  createPass,
  attachPassFiles,
  deletePass,
  getPasses,
  reviewPass,
  updatePass,
} from "../api/passesApi.js";

const EMPTY_FORM = {
  passType: "outing",
  destination: "",
  reason: "",
  departureAt: "",
  expectedReturnAt: "",
  attachments: [],
};

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};
const STATUS_EDGES = {
  pending: "border-l-amber-400",
  approved: "border-l-emerald-500",
  rejected: "border-l-red-500",
};

function toLocalDateTime(value) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function Passes() {
  const { user } = useAuth();
  const isStudent = user.role === "student";
  const [passes, setPasses] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
  const [staffFiles, setStaffFiles] = useState({});

  const refreshPasses = useCallback(async () => {
    setListLoading(true);
    try {
      setPasses(await getPasses());
      setServerError("");
    } catch (error) {
      setServerError(error.message);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = `${isStudent ? "My Passes" : "Pass Requests"} - Hostel Pass`;
    refreshPasses();
  }, [isStudent, refreshPasses]);

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function validateForm() {
    const nextErrors = {};
    if (!form.destination.trim()) nextErrors.destination = "Enter a destination.";
    if (form.destination.trim().length > 200) {
      nextErrors.destination = "Destination must be 200 characters or fewer.";
    }
    if (form.reason.trim().length < 5) {
      nextErrors.reason = "Add a reason of at least 5 characters.";
    }
    if (!form.departureAt || new Date(form.departureAt).getTime() <= Date.now()) {
      nextErrors.departureAt = "Choose a future departure time.";
    }
    if (
      !form.expectedReturnAt ||
      new Date(form.expectedReturnAt).getTime() <= new Date(form.departureAt).getTime()
    ) {
      nextErrors.expectedReturnAt = "Return time must be after departure.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitForm(event) {
    event.preventDefault();
    setServerError("");
    setNotice("");
    if (!validateForm()) return;

    setSaving(true);
    try {
      const request = {
        ...form,
        destination: form.destination.trim(),
        reason: form.reason.trim(),
        departureAt: new Date(form.departureAt).toISOString(),
        expectedReturnAt: new Date(form.expectedReturnAt).toISOString(),
      };
      if (editingId) {
        await updatePass(editingId, request);
        setNotice("Pass request updated.");
      } else {
        await createPass(request);
        setNotice("Pass request submitted for warden review.");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      setErrors({});
      await refreshPasses();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSaving(false);
    }
  }

  function beginEdit(pass) {
    setEditingId(pass.id);
    setForm({
      passType: pass.pass_type,
      destination: pass.destination,
      reason: pass.reason,
      departureAt: toLocalDateTime(pass.departure_at),
      expectedReturnAt: toLocalDateTime(pass.expected_return_at),
      attachments: pass.attachments || [],
    });
    setErrors({});
    setServerError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setServerError("");
  }

  async function removePass(pass) {
    if (!window.confirm(`Delete the ${pass.pass_type} pass request to ${pass.destination}?`)) {
      return;
    }
    setServerError("");
    setNotice("");
    setActionId(pass.id);
    try {
      await deletePass(pass.id);
      setNotice("Pass request deleted.");
      await refreshPasses();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setActionId(null);
    }
  }

  async function setReview(pass, status) {
    setServerError("");
    setNotice("");
    setActionId(pass.id);
    try {
      await reviewPass(pass.id, status);
      setNotice(`Pass request ${status}.`);
      await refreshPasses();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setActionId(null);
    }
  }

  async function uploadStaffFiles(pass) {
    const attachments = staffFiles[pass.id] || [];
    if (!attachments.length) return;
    setServerError(""); setNotice(""); setActionId(pass.id);
    try {
      await attachPassFiles(pass.id, attachments);
      setStaffFiles((current) => ({ ...current, [pass.id]: [] }));
      setNotice("Files attached to the pass request.");
      await refreshPasses();
    } catch (error) { setServerError(error.message); }
    finally { setActionId(null); }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-137px)] bg-[#f3f5f8] px-5 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">
            {isStudent ? "Resident services / Outing & leave" : "Hostel office / Request review"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {isStudent ? "Requests to leave campus" : "Pass review desk"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            {isStudent
              ? "Submit an outing or leave request and track the warden’s decision."
              : "Check each student’s itinerary and supporting documents before making a decision."}
          </p>

          {(serverError || notice) && (
            <p
              className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
                serverError
                  ? "border-red-100 bg-red-50 text-red-700"
                  : "border-emerald-100 bg-emerald-50 text-emerald-800"
              }`}
              role={serverError ? "alert" : "status"}
            >
              {serverError || notice}
            </p>
          )}

          <div className={isStudent ? "mt-7 grid items-start gap-8 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.5fr)]" : "mt-8"}>

          {isStudent && (
            <section className="border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {editingId ? "Update this request" : "Start a request"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">Complete the travel details for your warden.</p>
              <form className="mt-6 grid gap-5 sm:grid-cols-2" onSubmit={submitForm} noValidate>
                <div>
                  <label htmlFor="passType" className="mb-2 block text-sm font-semibold text-slate-700">
                    Request type
                  </label>
                  <select
                    id="passType"
                    name="passType"
                    value={form.passType}
                    onChange={updateForm}
                    className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-brand focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="outing">Outing</option>
                    <option value="leave">Leave</option>
                  </select>
                </div>
                <FormInput
                  id="destination"
                  name="destination"
                  label="Destination"
                  placeholder="Where are you going?"
                  maxLength={200}
                  value={form.destination}
                  onChange={updateForm}
                  error={errors.destination}
                />
                <FormInput
                  id="departureAt"
                  name="departureAt"
                  label="Departure"
                  type="datetime-local"
                  min={toLocalDateTime(new Date().toISOString())}
                  value={form.departureAt}
                  onChange={updateForm}
                  error={errors.departureAt}
                />
                <FormInput
                  id="expectedReturnAt"
                  name="expectedReturnAt"
                  label="Expected return"
                  type="datetime-local"
                  min={form.departureAt || undefined}
                  value={form.expectedReturnAt}
                  onChange={updateForm}
                  error={errors.expectedReturnAt}
                />
                <div className="sm:col-span-2">
                  <label htmlFor="reason" className="mb-2 block text-sm font-semibold text-slate-700">
                    Reason
                  </label>
                  <textarea
                    id="reason"
                    name="reason"
                    rows="3"
                    maxLength="1000"
                    placeholder="Briefly explain your request"
                    value={form.reason}
                    onChange={updateForm}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-blue-100"
                    aria-invalid={Boolean(errors.reason)}
                    aria-describedby={errors.reason ? "reason-error" : undefined}
                  />
                  {errors.reason && (
                    <p id="reason-error" className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.reason}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <DocumentAttachments value={form.attachments} onChange={(attachments) => setForm((current) => ({ ...current, attachments }))} id="student-pass-attachments" />
                </div>
                <div className="flex flex-wrap gap-3 sm:col-span-2">
                  <PrimaryButton type="submit" disabled={saving}>
                    {saving ? "Saving…" : editingId ? "Save changes" : "Submit request"}
                  </PrimaryButton>
                  {editingId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="min-h-12 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}

          <section>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {isStudent ? "Your request history" : "Incoming requests"}
              </h2>
              <button
                type="button"
                onClick={refreshPasses}
                disabled={listLoading}
                className="text-sm font-bold text-brand hover:text-blue-800 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>
            {listLoading ? (
              <p className="border border-slate-200 bg-white p-6 text-sm text-slate-500" role="status">
                Loading pass requests…
              </p>
            ) : passes.length === 0 ? (
              <p className="border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                {isStudent ? "No requests yet. Your submitted requests will appear here." : "The review queue is clear."}
              </p>
            ) : (
              <div className="space-y-4">
                {passes.map((pass) => (
                  <article
                    key={pass.id}
                    className={`border border-slate-200 border-l-4 ${STATUS_EDGES[pass.status]} bg-white p-5 shadow-sm sm:p-6`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-extrabold capitalize text-slate-900">
                            {pass.pass_type} request <span className="ml-1 font-mono text-xs font-medium text-slate-400">HP-{String(pass.id).padStart(5, "0")}</span>
                          </h3>
                          <span className={`rounded-full px-3 py-1 text-xs font-extrabold capitalize ${STATUS_STYLES[pass.status]}`}>
                            {pass.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-700">{pass.destination}</p>
                      </div>
                      {actionId === pass.id && (
                        <span className="text-xs font-semibold text-slate-500" role="status">
                          Updating…
                        </span>
                      )}
                    </div>
                    {!isStudent && (
                      <p className="mt-3 text-xs font-semibold text-slate-500">
                        Requested by {pass.student_name} ({pass.student_email})
                        {pass.student_id ? ` · ${pass.student_id}` : ""}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-6 text-slate-600">{pass.reason}</p>
                    {pass.attachments?.length > 0 && (
                      <div className="mt-4 rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Attachments</p>
                        <ul className="mt-2 space-y-1">{pass.attachments.map((file, index) => <li key={`${file.name}-${index}`}><a href={file.data} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand underline underline-offset-2">{file.name}</a></li>)}</ul>
                      </div>
                    )}
                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Departure</dt>
                        <dd className="mt-1 font-semibold text-slate-800">{formatDate(pass.departure_at)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Expected return</dt>
                        <dd className="mt-1 font-semibold text-slate-800">{formatDate(pass.expected_return_at)}</dd>
                      </div>
                    </dl>
                    <p className="mt-4 text-xs text-slate-400">
                      Submitted {formatDate(pass.created_at)}
                      {pass.reviewed_at ? ` · Reviewed ${formatDate(pass.reviewed_at)}` : ""}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {!isStudent && (
                        <div className="w-full rounded-xl border border-slate-200 p-3">
                          <DocumentAttachments value={staffFiles[pass.id] || []} maxFiles={Math.max(0, 3 - (pass.attachments?.length || 0))} onChange={(attachments) => setStaffFiles((current) => ({ ...current, [pass.id]: attachments }))} id={`staff-pass-attachments-${pass.id}`} />
                          {(staffFiles[pass.id] || []).length > 0 && <button type="button" onClick={() => uploadStaffFiles(pass)} disabled={actionId === pass.id} className="mt-3 rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50">{actionId === pass.id ? "Uploading…" : "Attach files to request"}</button>}
                        </div>
                      )}
                      {isStudent && pass.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => beginEdit(pass)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-brand hover:bg-blue-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removePass(pass)}
                            disabled={actionId === pass.id}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </>
                      )}
                      {!isStudent && pass.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => setReview(pass, "approved")}
                            disabled={actionId === pass.id}
                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => setReview(pass, "rejected")}
                            disabled={actionId === pass.id}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {user.role === "admin" && (
                        <button
                          type="button"
                          onClick={() => removePass(pass)}
                          disabled={actionId === pass.id}
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          Delete record
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
