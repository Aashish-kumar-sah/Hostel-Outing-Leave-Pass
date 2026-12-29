import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../context/useAuth.js";

export default function Navbar() {
  const { user, loading, logout, authError } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();

  async function handleLogout() {
    setLogoutError("");
    navigate("/");
    try {
      await logout();
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <>
      <header className="border-b border-slate-100 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="Home">
            <img src="/hostel-logo.svg" alt="" className="size-10 rounded-xl" />
            <span className="font-display text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
              Hostel Pass
              <span className="block text-xs font-medium text-slate-500">Outing &amp; Leave</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {loading ? (
              <span className="text-sm text-slate-400" role="status">Loading</span>
            ) : user ? (
              <>
                {user.profile_picture && <img src={user.profile_picture} alt={`${user.name} profile`} className="size-9 rounded-full border border-slate-200 object-cover" />}
                <Link
                  to="/dashboard"
                  className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Dashboard
                </Link>
                <Link
                  to="/passes"
                  className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Passes
                </Link>
                {user.role !== "student" && (
                  <>
                    <Link
                      to="/staff/applications"
                      className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Applications
                    </Link>
                    <Link
                      to="/staff/students"
                      className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Students
                    </Link>
                  </>
                )}
                {user.role === "admin" && (
                  <Link
                    to="/admin/users"
                    className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Staff accounts
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </nav>
      </header>
      {(authError || logoutError) && (
        <p className="border-b border-red-100 bg-red-50 px-5 py-2 text-center text-sm text-red-700" role="alert">
          {logoutError || authError}
        </p>
      )}
    </>
  );
}
