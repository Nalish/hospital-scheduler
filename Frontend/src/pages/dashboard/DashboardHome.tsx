
import {
  Box,
  Paper,
  Typography,
} from "@mui/material";

interface DashboardHomeProps {
  role: "ADMIN" | "DOCTOR" | "PATIENT";
}

const dashboardContent = {
  ADMIN: {
    title: "Administrator Dashboard",
    description:
      "Manage hospital operations, users, departments and appointments.",
  },
  DOCTOR: {
    title: "Doctor Dashboard",
    description:
      "Manage your appointments, availability and patient care.",
  },
  PATIENT: {
    title: "Patient Dashboard",
    description:
      "Manage your appointments and access your healthcare information.",
  },
};

function DashboardHome({ role }: DashboardHomeProps) {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const content = dashboardContent[role];

  const fullName = user.firstName
    ? `${user.firstName} ${user.lastName}`
    : "there";

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4"sx={{fontWeight:700}} >
          {content.title}
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Welcome back, {fullName}.
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          {content.description}
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(3, 1fr)",
          },
          gap: 3,
        }}
      >
        <Paper
          elevation={0}
          sx={{ p: 3, border: "1px solid #e5e7eb", borderRadius: 2 }}
        >
          <Typography color="text.secondary" variant="body2">
            Account Role
          </Typography>

          <Typography variant="h5"  sx={{ mt: 2,fontWeight:600 }}>
            {role}
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{ p: 3, border: "1px solid #e5e7eb", borderRadius: 2 }}
        >
          <Typography color="text.secondary" variant="body2">
            Account Status
          </Typography>

          <Typography variant="h5"  sx={{ mt: 2, fontWeight:600 }}>
            Active Session
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{ p: 3, border: "1px solid #e5e7eb", borderRadius: 2 }}
        >
          <Typography color="text.secondary" variant="body2">
            Dashboard
          </Typography>

          <Typography variant="h5"  sx={{ mt: 2, fontWeight:600 }}>
            Ready
          </Typography>
        </Paper>
      </Box>

      <Paper
        elevation={0}
        sx={{
          mt: 4,
          p: 3,
          border: "1px solid #e5e7eb",
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" sx={{fontWeight:600 }}>
          Getting Started
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Your Hospital Scheduler workspace is ready.
          Management features will appear here as we implement
          each module.
        </Typography>
      </Paper>
    </Box>
  );
}

export default DashboardHome;
