import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../context/useAuth.js";

export default function StaffLayout({ title, children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [applicationsOpen, setApplicationsOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const applicationFilter = new URLSearchParams(location.search).get("type") || "all";

  async function signOut() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-[#f2f5fb] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col bg-[#1D4ED8] text-white lg:flex">
        <Link to="/dashboard" className="flex min-h-20 items-center gap-3 border-b border-white/15 px-5">
          <img src="/hostel-logo.svg" alt="" className="size-11 rounded-xl bg-white object-cover" />
          <span className="text-sm font-extrabold leading-tight">Hostel Outing &amp;<br />Leave Pass</span>
        </Link>
        <nav aria-label="Staff navigation" className="space-y-1 px-3 py-5">
          <NavLink to="/dashboard" end className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-white/20 text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><span className="grid size-6 place-items-center text-lg" aria-hidden="true">⌂</span>Dashboard</NavLink>
          <div>
            <button type="button" onClick={() => setApplicationsOpen((open) => !open)} aria-expanded={applicationsOpen} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white ${location.pathname === "/staff/applications" ? "bg-white/10 text-white" : ""}`}><span className="grid size-6 place-items-center text-lg" aria-hidden="true">▤</span><span className="flex-1">Applications</span><span className="text-xs">{applicationsOpen ? "⌄" : "›"}</span></button>
            {applicationsOpen && <div className="ml-6 space-y-1 border-l border-white/20 py-1 pl-3">{[["All Applications", "all"], ["Outing Passes", "outing"], ["Leave Passes", "leave"]].map(([label, filter]) => <NavLink key={filter} to={`/staff/applications${filter === "all" ? "" : `?type=${filter}`}`} className={() => `flex items-center gap-2 rounded-md px-2 py-2 text-xs ${location.pathname === "/staff/applications" && applicationFilter === filter ? "bg-white/15 font-bold text-white" : "text-blue-100 hover:bg-white/10"}`}><span className="size-1 rounded-full bg-current" />{label}</NavLink>)}</div>}
          </div>
          <NavLink to="/staff/students" className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-white/20 text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><span className="grid size-6 place-items-center text-lg" aria-hidden="true">♟</span>Students</NavLink>
          {user.role === "admin" && <NavLink to="/admin/users" className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-white/20 text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><span className="grid size-6 place-items-center text-lg" aria-hidden="true">◉</span>Staff accounts</NavLink>}
        </nav>
        <div className="mt-auto border-t border-white/15 px-5 py-5">
          <p className="text-xs font-bold">Hostel Outing &amp; Leave Pass</p>
          <p className="mt-1 text-[11px] text-blue-200">Safe Stay · Easy Apply · Better Campus</p>
        </div>
      </aside>

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle staff navigation" aria-expanded={mobileOpen} className="grid size-9 place-items-center rounded-lg border border-slate-200 text-lg text-slate-600 lg:hidden">☰</button>
            <p className="font-display text-lg font-extrabold text-slate-900">{title}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative"><button type="button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)} className="relative grid size-9 place-items-center rounded-full text-lg text-slate-500 hover:bg-slate-50">♧<span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-500 ring-2 ring-white" /></button>{notificationsOpen && <div className="absolute right-0 top-11 z-40 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-lg"><p className="text-sm font-bold text-slate-800">Staff notifications</p><p className="mt-1 text-xs leading-5 text-slate-500">Review pending pass requests from the Applications page.</p><Link to="/staff/applications?status=pending" onClick={() => setNotificationsOpen(false)} className="mt-3 inline-block text-xs font-bold text-brand">Open applications →</Link></div>}</div>
            <div className="relative">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50" aria-expanded={menuOpen}>
              <span className="grid size-9 place-items-center rounded-full bg-blue-100 text-sm font-extrabold text-brand">{user.name?.slice(0, 1).toUpperCase()}</span>
              <span className="hidden text-left sm:block"><span className="block text-xs font-bold text-slate-800">{user.name}</span><span className="block text-[11px] capitalize text-slate-500">{user.role}</span></span>
              <span className="text-xs text-slate-400">⌄</span>
            </button>
            {menuOpen && <div className="absolute right-0 top-12 z-40 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"><Link to="/account" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50">My account</Link><button type="button" onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">Sign out</button></div>}
            </div>
          </div>
        </header>
        {mobileOpen && <nav className="border-b border-slate-200 bg-white p-3 lg:hidden" aria-label="Staff navigation"><div className="grid gap-1"><NavLink onClick={() => setMobileOpen(false)} to="/dashboard" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600">Dashboard</NavLink><NavLink onClick={() => setMobileOpen(false)} to="/staff/applications" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600">Applications</NavLink><NavLink onClick={() => setMobileOpen(false)} to="/staff/students" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600">Students</NavLink>{user.role === "admin" && <NavLink onClick={() => setMobileOpen(false)} to="/admin/users" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600">Staff accounts</NavLink>}</div></nav>}
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
