import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer.jsx";
import Navbar from "../components/Navbar.jsx";
import useAuth from "../context/useAuth.js";
import { getDashboard } from "../api/authApi.js";

const roleStyles = {
  student: "bg-blue-100 text-blue-800",
  warden: "bg-emerald-100 text-emerald-800",
  admin: "bg-violet-100 text-violet-800",
};

function formatCreatedAt(value) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).replace(/\b(am|pm)\b/, (meridiem) => meridiem.toUpperCase());
}

export default function Dashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = `Dashboard - ${user.name}`;
    let active = true;
    getDashboard()
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [user.name]);

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-137px)] bg-slate-50 px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand">Your account</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Dashboard
          </h1>
          {error && (
            <p className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
          <section className="mt-8 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="bg-gradient-to-r from-blue-800 to-brand px-6 py-8 text-white sm:px-9 sm:py-10">
              <p className="text-sm font-semibold text-blue-100">Welcome back</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                  {overview?.name || user.name}
                </h2>
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold capitalize ${roleStyles[overview?.role || user.role] || "bg-slate-100 text-slate-700"}`}>
                  {overview?.role || user.role}
                </span>
              </div>
              <p className="mt-3 text-sm text-blue-100">
                Your hostel account is ready. Keep your details current and follow approved pass times.
              </p>
            </div>
            <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-9">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Email address</p>
                <p className="mt-2 break-all font-semibold text-slate-900">{user.email}</p>
              </div>
              {user.student_id && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Student ID</p>
                  <p className="mt-2 font-semibold text-slate-900">{user.student_id}</p>
                </div>
              )}
              {user.phone && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone</p>
                  <p className="mt-2 font-semibold text-slate-900">{user.phone}</p>
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Account created</p>
                {overview ? (
                  <time className="mt-2 block font-semibold text-slate-900" dateTime={overview.createdAt}>
                    {formatCreatedAt(overview.createdAt)}
                  </time>
                ) : error ? (
                  <p className="mt-2 text-sm text-slate-500">Creation date unavailable.</p>
                ) : (
                  <p className="mt-2 text-sm text-slate-500" role="status">Loading account details…</p>
                )}
              </div>
            </div>
          </section>
          <p className="mt-6 text-sm leading-6 text-slate-500">
            Need help with an outing or leave request? Contact your hostel warden for guidance.
          </p>
          <Link
            to="/passes"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
          >
            {user.role === "student" ? "Apply for a pass" : "Review pass requests"}
          </Link>
          <Link to="/account" className="ml-3 mt-6 inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            Manage account
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
