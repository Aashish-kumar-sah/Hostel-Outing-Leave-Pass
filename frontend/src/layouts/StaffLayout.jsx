import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../context/useAuth.js";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "⌂", end: true },
  { to: "/staff/applications", label: "Applications", icon: "▤" },
  { to: "/staff/students", label: "Students", icon: "♟" },
  { to: "/admin/users", label: "Staff accounts", icon: "◉", adminOnly: true },
];

export default function StaffLayout({ title, children }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function signOut() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-[#f2f5fb] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#0752a7] text-white lg:flex">
        <a href="/dashboard" className="flex min-h-20 items-center gap-3 border-b border-white/15 px-5">
          <img src="/hostel-logo.svg" alt="" className="size-11 rounded-xl bg-white object-cover" />
          <span className="text-sm font-extrabold leading-tight">Hostel Outing &amp;<br />Leave Pass</span>
        </a>
        <nav aria-label="Staff navigation" className="space-y-1 px-3 py-5">
          {links.filter((link) => !link.adminOnly || user.role === "admin").map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition ${isActive ? "bg-blue-500 text-white shadow-sm" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}>
              <span className="grid size-6 place-items-center text-lg" aria-hidden="true">{link.icon}</span>{link.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/15 px-5 py-5">
          <p className="text-xs font-bold">Hostel Outing &amp; Leave Pass</p>
          <p className="mt-1 text-[11px] text-blue-200">Safe Stay · Easy Apply · Better Campus</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <img src="/hostel-logo.svg" alt="Hostel Pass" className="size-9 rounded-lg lg:hidden" />
            <p className="font-display text-lg font-extrabold text-slate-900">{title}</p>
          </div>
          <div className="relative">
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50" aria-expanded={menuOpen}>
              <span className="grid size-9 place-items-center rounded-full bg-blue-100 text-sm font-extrabold text-brand">{user.name?.slice(0, 1).toUpperCase()}</span>
              <span className="hidden text-left sm:block"><span className="block text-xs font-bold text-slate-800">{user.name}</span><span className="block text-[11px] capitalize text-slate-500">{user.role}</span></span>
              <span className="text-xs text-slate-400">⌄</span>
            </button>
            {menuOpen && <div className="absolute right-0 top-12 z-40 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"><a href="/account" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50">My account</a><button type="button" onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">Sign out</button></div>}
          </div>
        </header>
        <div className="border-b border-slate-200 bg-white px-4 py-2.5 lg:hidden">
          <nav className="flex gap-2 overflow-x-auto" aria-label="Staff navigation">
            {links.filter((link) => !link.adminOnly || user.role === "admin").map((link) => <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${isActive ? "bg-blue-50 text-brand" : "text-slate-500"}`}>{link.label}</NavLink>)}
          </nav>
        </div>
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
