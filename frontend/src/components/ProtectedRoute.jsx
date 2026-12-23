import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../context/useAuth.js";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600" role="status">
          <span className="size-5 animate-spin rounded-full border-2 border-blue-200 border-t-brand" />
          Checking your session…
        </div>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (user.role === "student" && !user.profile_picture && location.pathname !== "/account") {
    return <Navigate to="/account" replace state={{ needsProfilePicture: true }} />;
  }
  return children;
}
