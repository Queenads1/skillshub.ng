import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ allowedRole, children }) {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "null");

  // 1. Not logged in at all -> send to Login page
  if (!savedUser) {
    return <Navigate to="/login" replace />;
  }

  // 2. Logged in, but trying to visit another role's private page -> send to their own dashboard
  if (allowedRole && savedUser.role !== allowedRole) {
    return <Navigate to={`/${savedUser.role}-dashboard`} replace />;
  }

  return children;
}