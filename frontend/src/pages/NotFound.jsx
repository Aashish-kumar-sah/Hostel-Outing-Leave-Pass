import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
      <div className="text-center">
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-brand">404 — Page not found</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-slate-900">This page took a wrong turn.</h1>
        <p className="mt-3 text-slate-600">The page you’re looking for may have moved or no longer exists.</p>
        <Link to="/" className="mt-7 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-blue-800">Back to home</Link>
      </div>
    </main>
  );
}
