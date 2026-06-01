import { Navigate, Outlet } from "react-router-dom";

export default function AdminRoute() {
  const role = localStorage.getItem("role"); // will store "admin" on login
  return role === "admin" ? <Outlet /> : <Navigate to="/login" replace />;
}

