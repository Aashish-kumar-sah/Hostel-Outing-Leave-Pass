import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="border-b border-slate-100 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="Home">
          <span className="grid size-10 place-items-center rounded-xl bg-brand text-lg font-extrabold text-white">
            H
          </span>
          <span className="font-display text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
            Hostel Pass
            <span className="block text-xs font-medium text-slate-500">Outing &amp; Leave</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/login"
            className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800"
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}
