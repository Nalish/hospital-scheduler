
import {
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import type { ReactNode } from "react";
import { Paper, Typography } from "@mui/material";
import Login from "../pages/auth/Login";
import DashboardLayout from "../layouts/DasboardLayout";
import DashboardHome from "../pages/dashboard/DashboardHome";
import UsersPage from "../pages/admin/UsersPage";
import DepartmentsPage from "../pages/admin/DepartmentsPage";
import DoctorsPage from "../pages/admin/DoctorsPage";
import AvailabilityPage from "../pages/admin/AvailabilityPage";
import AppointmentBookingsPage from "../pages/admin/AppointmentBookingsPage";

type UserRole = "ADMIN" | "DOCTOR" | "PATIENT";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole: UserRole;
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

function DashboardPage({ role }: { role: UserRole }) {
  return (
    <ProtectedRoute allowedRole={role}>
      <DashboardLayout role={role}>
        <DashboardHome role={role} />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function ModulePlaceholder({ role }: { role: UserRole }) {
  const { section } = useParams();

  const title = (section || "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <ProtectedRoute allowedRole={role}>
      <DashboardLayout role={role}>
        <Paper
          elevation={0}
          sx={{
            p: 4,
            border: "1px solid #e5e7eb",
            borderRadius: 2,
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: 700 }} >
            {title}
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 2 }}>
            This module will be implemented in an upcoming
            development phase.
          </Typography>
        </Paper>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Administrator */}
      <Route
        path="/admin/dashboard"
        element={<DashboardPage role="ADMIN" />}
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout role="ADMIN">
              <UsersPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/departments"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout role="ADMIN">
              <DepartmentsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/doctors"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DashboardLayout role="ADMIN">
              <DoctorsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/availabilty"
        element={
          <ProtectedRoute allowedRole="ADMIN" >
            <DashboardLayout role="ADMIN">
              <AvailabilityPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/appointments"
        element={
          <ProtectedRoute allowedRole="ADMIN" >
            <DashboardLayout role="ADMIN">
              <AppointmentBookingsPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/:section"
        element={<ModulePlaceholder role="ADMIN" />}
      />
      <Route
        path="/admin/:section"
        element={<ModulePlaceholder role="ADMIN" />}
      />

      {/* Doctor */}
      <Route
        path="/doctor/dashboard"
        element={<DashboardPage role="DOCTOR" />}
      />
      <Route
        path="/doctor/:section"
        element={<ModulePlaceholder role="DOCTOR" />}
      />

      {/* Patient */}
      <Route
        path="/patient/dashboard"
        element={<DashboardPage role="PATIENT" />}
      />
      <Route
        path="/patient/:section"
        element={<ModulePlaceholder role="PATIENT" />}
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
