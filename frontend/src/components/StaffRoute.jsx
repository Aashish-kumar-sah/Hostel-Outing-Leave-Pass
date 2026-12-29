import { Navigate } from "react-router-dom";
import useAuth from "../context/useAuth.js";

export default function StaffRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <main className="grid min-h-screen place-items-center text-sm text-slate-500">Loading staff dashboard…</main>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "student") return <Navigate to="/dashboard" replace />;
  return children;
}
