
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import type { ReactNode } from "react";

import Login from "../pages/auth/Login";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole: "ADMIN" | "DOCTOR" | "PATIENT";
}

function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function Dashboard({ role }: { role: string }) {
  return (
    <div style={{ padding: "40px" }}>
      <h1>{role} Dashboard</h1>
      <p>Welcome to Hospital Scheduler.</p>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <Dashboard role="Administrator" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRole="DOCTOR">
            <Dashboard role="Doctor" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute allowedRole="PATIENT">
            <Dashboard role="Patient" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;
