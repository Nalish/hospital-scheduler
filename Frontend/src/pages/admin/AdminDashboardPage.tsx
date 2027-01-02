
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { getUsers } from "../../api/user.api";
import { getDoctors } from "../../api/doctor.api";
import { getDepartments } from "../../api/department.api";
import { getAllAppointments } from "../../api/appointment.api";

import type { User } from "../../types/user.types";
import type { Doctor } from "../../types/doctor.types";
import type { Department } from "../../types/department.types";
import type {
  Appointment,
  AppointmentStatus,
} from "../../types/appointment.types";

interface DashboardData {
  users: User[];
  doctors: Doctor[];
  departments: Department[];
  appointments: Appointment[];
}

function AdminDashboardPage() {
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData>({
    users: [],
    doctors: [],
    departments: [],
    appointments: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [users, doctors, departments, appointments] =
          await Promise.all([
            getUsers(),
            getDoctors(),
            getDepartments(),
            getAllAppointments(),
          ]);

        setData({
          users,
          doctors,
          departments,
          appointments,
        });
      } catch (err) {
        console.error("Failed to load admin dashboard:", err);
        setError(
          "Unable to load dashboard information. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const patients = data.users.filter(
    (user) => user.role === "PATIENT"
  );

  const pendingAppointments = data.appointments.filter(
    (appointment) => appointment.status === "PENDING"
  );

  const confirmedAppointments = data.appointments.filter(
    (appointment) => appointment.status === "CONFIRMED"
  );

  const completedAppointments = data.appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  );

  const cancelledAppointments = data.appointments.filter(
    (appointment) => appointment.status === "CANCELLED"
  );

  const rejectedAppointments = data.appointments.filter(
    (appointment) => appointment.status === "REJECTED"
  );

  const appointmentStats: {
    label: string;
    status: AppointmentStatus;
    count: number;
  }[] = [
    {
      label: "Pending",
      status: "PENDING",
      count: pendingAppointments.length,
    },
    {
      label: "Confirmed",
      status: "CONFIRMED",
      count: confirmedAppointments.length,
    },
    {
      label: "Completed",
      status: "COMPLETED",
      count: completedAppointments.length,
    },
    {
      label: "Cancelled",
      status: "CANCELLED",
      count: cancelledAppointments.length,
    },
    {
      label: "Rejected",
      status: "REJECTED",
      count: rejectedAppointments.length,
    },
  ];

  const recentAppointments = [...data.appointments]
    .sort(
      (a, b) =>
        new Date(b.startAt).getTime() -
        new Date(a.startAt).getTime()
    )
    .slice(0, 5);

  const departmentOverview = data.departments.map(
    (department) => ({
      ...department,
      doctorCount: data.doctors.filter(
        (doctor) => doctor.departmentId === department.id
      ).length,
    })
  );

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Nairobi",
    }).format(new Date(date));
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case "PENDING":
        return "#ed6c02";
      case "CONFIRMED":
        return "#1976d2";
      case "COMPLETED":
        return "#2e7d32";
      case "CANCELLED":
        return "#d32f2f";
      case "REJECTED":
        return "#9c27b0";
      case "RESCHEDULED":
        return "#0288d1";
      default:
        return "text.secondary";
    }
  };

  if (loading) {
    return (
      <Box 
      sx={{
        display:"flex",
        justifyContent:"center",
        alignItems:"center",
        minHeight:"60vh"
      }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Page heading */}
      <Box sx={{ mb:4}}>
        <Typography variant="h4" sx={{fontWeight:700}} >
          Administrator Dashboard
        </Typography>

        <Typography color="text.secondary" sx={{mt:1}} >
          Overview of hospital operations and activities.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Main statistics */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
          mb: 4,
        }}
      >
        {[
          {
            title: "Total Patients",
            value: patients.length,
            description: "Registered patients",
          },
          {
            title: "Total Doctors",
            value: data.doctors.length,
            description: "Registered doctor profiles",
          },
          {
            title: "Total Appointments",
            value: data.appointments.length,
            description: "All appointment records",
          },
          {
            title: "Departments",
            value: data.departments.length,
            description: "Hospital departments",
          },
        ].map((stat) => (
          <Paper
            key={stat.title}
            elevation={0}
            sx={{
              p: 3,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography color="text.secondary" variant="body2">
              {stat.title}
            </Typography>

            <Typography
              variant="h4"
              sx={{ 
                my: 1 ,
                 fontWeight:700
            }}
            >
              {stat.value}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              {stat.description}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Appointment statistics */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography variant="h6"  sx={{
        fontWeight:600,
         mb:3
        }}>
          Appointment Overview
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, 1fr)",
              sm: "repeat(3, 1fr)",
              lg: "repeat(5, 1fr)",
            },
            gap: 2,
          }}
        >
          {appointmentStats.map((stat) => (
            <Box
              key={stat.status}
              sx={{
                p: 2,
                bgcolor: "background.default",
                borderRadius: 2,
              }}
            >
              <Typography
                variant="body2"
                color="text.secondary"
              >
                {stat.label}
              </Typography>

              <Typography
                variant="h5"
               
                sx={{
                  mt: 1,
                  color: getStatusColor(stat.status),
                   fontWeight:700
                }}
              >
                {stat.count}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Recent appointments */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
        sx={{
          display:"flex",
          justifyContent:"space-between",
          alignItems:"center",
          mb:2
          }}
        >
        <Typography variant="h6" sx={{fontWeight:600}} >
            Recent Appointments
          </Typography>

          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate("/admin/appointments")}
          >
            View All
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Doctor</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {recentAppointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No appointments available.
                  </TableCell>
                </TableRow>
              ) : (
                recentAppointments.map((appointment) => (
                  <TableRow key={appointment.id} hover>
                    <TableCell>
                      {appointment.patient.user.firstName}{" "}
                      {appointment.patient.user.lastName}
                    </TableCell>

                    <TableCell>
                      Dr. {appointment.doctor.user.firstName}{" "}
                      {appointment.doctor.user.lastName}
                    </TableCell>

                    <TableCell>
                      {appointment.doctor.department?.name ||
                        "Not available"}
                    </TableCell>

                    <TableCell>
                      {formatDate(appointment.startAt)}
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                       
                        sx={{
                             fontWeight:600,
                          color: getStatusColor(
                            appointment.status
                          ),
                        }}
                      >
                        {appointment.status}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Department overview */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Box
        sx={{
          display:"flex",
          justifyContent:"space-between",
          alignItems:"center",
          mb:2
        }}
        >
          <Typography variant="h6" sx={{fontWeight:600}} >
            Department Overview
          </Typography>

          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate("/admin/departments")}
          >
            Manage Departments
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Department</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Doctors</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {departmentOverview.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No departments available.
                  </TableCell>
                </TableRow>
              ) : (
                departmentOverview.map((department) => (
                  <TableRow key={department.id} hover>
                    <TableCell>{department.name}</TableCell>

                    <TableCell>
                      {department.description || "No description"}
                    </TableCell>

                    <TableCell>
                      {department.doctorCount}
                    </TableCell>

                    <TableCell>
                      <Typography
                      sx={{ fontWeight:600}}
                        variant="body2"
                       
                        color={
                          department.isActive
                            ? "success.main"
                            : "error.main"
                        }
                      >
                        {department.isActive
                          ? "Active"
                          : "Inactive"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Quick navigation */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" sx={{fontWeight:600 , mb:2}} >
          Quick Navigation
        </Typography>

        <Box
        sx={{
             display:"flex",
          flexWrap:"wrap",
          gap:2
        }}
         
        >
          <Button
            variant="contained"
            onClick={() => navigate("/admin/users")}
          >
            Manage Users
          </Button>

          <Button
            variant="contained"
            onClick={() => navigate("/admin/doctors")}
          >
            Manage Doctors
          </Button>

          <Button
            variant="contained"
            onClick={() => navigate("/admin/departments")}
          >
            Manage Departments
          </Button>

          <Button
            variant="contained"
            onClick={() => navigate("/admin/appointments")}
          >
            Manage Appointments
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default AdminDashboardPage;
