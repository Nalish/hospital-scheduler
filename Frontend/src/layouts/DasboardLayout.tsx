
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";

import { useNavigate, useLocation } from "react-router-dom";

import type { ReactNode } from "react";

type UserRole = "ADMIN" | "DOCTOR" | "PATIENT";

interface DashboardLayoutProps {
  children: ReactNode;
  role: UserRole;
}

const drawerWidth = 260;

const navigation: Record<
  UserRole,
  { label: string; path: string }[]
> = {
  ADMIN: [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "User Management", path: "/admin/users" },
    { label: "Departments", path: "/admin/departments" },
    { label: "Doctors", path: "/admin/doctors" },
    { label: "Doctors Availability", path: "/admin/availabilty" },
    {label:"Appointments",path:"/admin/appointments"},
    { label: "Medical Records", path: "/admin/medical-records" },
    { label: "Prescriptions", path: "/admin/prescriptions" },
    // { label: "Billing", path: "/admin/billing" },
  ],

  DOCTOR: [
    { label: "Dashboard", path: "/doctor/dashboard" },
    { label: "My Appointments", path: "/doctor/appointments" },
    { label: "My Availability", path: "/doctor/availability" },
    { label: "Medical Records", path: "/doctor/medical-records" },
    { label: "Prescriptions", path: "/doctor/prescriptions" },
  ],

  PATIENT: [
    { label: "Dashboard", path: "/patient/dashboard" },
    { label: "Find Doctors", path: "/patient/doctors" },
    { label: "Departments", path: "/patient/departments" },
    { label: "My Appointments", path: "/patient/appointments" },
    { label: "Medical Records", path: "/patient/medical-records" },
    { label: "Prescriptions", path: "/patient/prescriptions" },
    // { label: "Billing", path: "/patient/billing" },
  ],
};

function DashboardLayout({
  children,
  role,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const fullName = user.firstName
    ? `${user.firstName} ${user.lastName}`
    : "User";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Top Navigation */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          backgroundColor: "#ffffff",
          color: "#263238",
          borderBottom: "1px solid #e5e7eb",
          width: {
            sm: `calc(100% - ${drawerWidth}px)`,
          },
          ml: {
            sm: `${drawerWidth}px`,
          },
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }} >
            Hospital Scheduler
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ textAlign: "right" }}>
              <Typography sx={{ fontWeight: 600 }} variant="body2">
                {fullName}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {role}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="inherit"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: { sm: drawerWidth },
          flexShrink: { sm: 0 },
        }}
      >
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid #e5e7eb",
              backgroundColor: "#ffffff",
            },
          }}
          open
        >
          <Toolbar>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "primary"
              }}

            >
              HOSPITAL SCHEDULER
            </Typography>
          </Toolbar>

          <Divider />

          <Box sx={{ px: 2, py: 2 }}>
            <Typography
              variant="overline"
              sx={{
                color: "text.secondary",
                fontWeight: 600
              }}

            >
              MAIN MENU
            </Typography>
          </Box>

          <List sx={{ px: 1 }}>
            {navigation[role].map((item) => {
              const active = location.pathname === item.path;

              return (
                <ListItemButton
                  key={item.path}
                  selected={active}
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    "&.Mui-selected": {
                      backgroundColor: "#e3f2fd",
                      color: "#1565c0",
                    },
                    "&.Mui-selected:hover": {
                      backgroundColor: "#bbdefb",
                    },
                  }}
                >
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: 14,
                          fontWeight: 600,
                        },
                      },
                    }}
                  />
                </ListItemButton>
              );
            })}
          </List>
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: {
            sm: `calc(100% - ${drawerWidth}px)`,
          },
          backgroundColor: "#f5f7fb",
          minHeight: "100vh",
          p: { xs: 2, sm: 3 },
        }}
      >
        <Toolbar />

        {children}
      </Box>
    </Box>
  );
}

export default DashboardLayout;
