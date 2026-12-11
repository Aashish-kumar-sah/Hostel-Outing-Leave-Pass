import { Navigate } from "react-router-dom";

export default function ProtectedRoute() {
  return <Navigate to="/login" replace state={{ from: "/dashboard" }} />;
}
