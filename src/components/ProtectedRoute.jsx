import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ allowedRole, allowedRoles, children }) {
  const savedUser = JSON.parse(localStorage.getItem("skillshub_user") || "null");
  const token = localStorage.getItem("skillshub_token");
  const roles = allowedRoles || (allowedRole ? [allowedRole] : null);

  if (!savedUser || !token) {
    const loginPath = roles?.length === 1 && roles[0] === "admin" ? "/admin-login" : "/login";
    return <Navigate to={loginPath} replace />;
  }

  if (roles && !roles.includes(savedUser.role)) {
    return <Navigate to={`/${savedUser.role}-dashboard`} replace />;
  }

  return children;
}
