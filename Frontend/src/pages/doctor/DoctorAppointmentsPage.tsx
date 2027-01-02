import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import {
  getDoctorAppointments,
  updateAppointmentStatus,
} from "../../api/appointment.api";

import type {
  Appointment,
  AppointmentStatus,
} from "../../types/appointment.types";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-KE", {
    timeZone: "Africa/Nairobi",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString("en-KE", {
    timeZone: "Africa/Nairobi",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDoctorAppointments();
      setAppointments(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleStatusUpdate = async (
    appointment: Appointment,
    status: AppointmentStatus
  ) => {
    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const updated = await updateAppointmentStatus(
        appointment.id,
        { status }
      );

      setAppointments((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setSelectedAppointment(updated);
      setSuccess(`Appointment ${status.toLowerCase()} successfully.`);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to update appointment."
      );
    } finally {
      setUpdating(false);
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const patientName =
      `${appointment.patient?.user?.firstName || ""} ${
        appointment.patient?.user?.lastName || ""
      }`.toLowerCase();

    const matchesSearch = patientName.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      appointment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <Box sx={{display:"flex", justifyContent:"center", mt:5}} >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{fontWeight:600 ,mb:1}} >
        My Appointments
      </Typography>

      <Typography sx={{color:"text.secondary", mb:3}} >
        Manage appointments assigned to you.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      <Box
      sx={{
        display:"flex",
        gap:2,
        mb:3,
        flexWrap:"wrap"
        }}
      >
        <TextField
          label="Search patient"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
        />

        <TextField
          select
          label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          size="small"
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="ALL">All statuses</MenuItem>
          <MenuItem value="PENDING">Pending</MenuItem>
          <MenuItem value="CONFIRMED">Confirmed</MenuItem>
          <MenuItem value="REJECTED">Rejected</MenuItem>
          <MenuItem value="CANCELLED">Cancelled</MenuItem>
          <MenuItem value="COMPLETED">Completed</MenuItem>
          <MenuItem value="RESCHEDULED">Rescheduled</MenuItem>
        </TextField>
      </Box>

      {filteredAppointments.length === 0 ? (
        <Alert severity="info">
          No appointments match your search.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredAppointments.map((appointment) => (
                <TableRow key={appointment.id} hover>
                  <TableCell>
                    {appointment.patient?.user?.firstName || ""}{" "}
                    {appointment.patient?.user?.lastName || ""}
                  </TableCell>

                  <TableCell>
                    {formatDate(appointment.startAt)}
                  </TableCell>

                  <TableCell>
                    {formatTime(appointment.startAt)}
                  </TableCell>

                  <TableCell>
                    {appointment.reason || "Not specified"}
                  </TableCell>

                  <TableCell>
                    {appointment.status}
                  </TableCell>

                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() =>
                        setSelectedAppointment(appointment)
                      }
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={Boolean(selectedAppointment)}
        onClose={() => setSelectedAppointment(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Appointment Details</DialogTitle>

        <DialogContent dividers>
          {selectedAppointment && (
            <Box>
              <Typography  sx={{mb:1}}>
                **Patient:**{" "}
                {selectedAppointment.patient?.user?.firstName}{" "}
                {selectedAppointment.patient?.user?.lastName}
              </Typography>

             <Typography  sx={{mb:1}}>
                **Date:** {formatDate(selectedAppointment.startAt)}
              </Typography>

            <Typography  sx={{mb:1}}>
                **Start time:** {formatTime(selectedAppointment.startAt)}
              </Typography>

            <Typography  sx={{mb:1}}>
                **End time:** {formatTime(selectedAppointment.endAt)}
              </Typography>

             <Typography  sx={{mb:1}}>
                **Reason:** {selectedAppointment.reason || "Not specified"}
              </Typography>

             <Typography  sx={{mb:1}}>
                **Status:** {selectedAppointment.status}
              </Typography>

              <Typography  sx={{mb:1 ,fontWeight:600}}>
                Appointment Actions
              </Typography>

              {selectedAppointment.status === "PENDING" && (
                <Box sx={{display:"flex", gap:1}} >
                  <Button
                    variant="contained"
                    color="success"
                    disabled={updating}
                    onClick={() =>
                      handleStatusUpdate(
                        selectedAppointment,
                        "CONFIRMED"
                      )
                    }
                  >
                    Confirm
                  </Button>

                  <Button
                    variant="contained"
                    color="error"
                    disabled={updating}
                    onClick={() =>
                      handleStatusUpdate(
                        selectedAppointment,
                        "REJECTED"
                      )
                    }
                  >
                    Reject
                  </Button>
                </Box>
              )}

              {selectedAppointment.status === "CONFIRMED" && (
                <Button
                  variant="contained"
                  disabled={updating}
                  onClick={() =>
                    handleStatusUpdate(
                      selectedAppointment,
                      "COMPLETED"
                    )
                  }
                >
                  Mark as Completed
                </Button>
              )}

              {updating && (
                <CircularProgress size={22} sx={{ ml: 2 }} />
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelectedAppointment(null)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}