import { Navigate, Outlet } from "react-router-dom";

export const AuthGuard = () => {
  const isAuthenticated = sessionStorage.getItem("examshield_auth") === "true";

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};

export default AuthGuard;
