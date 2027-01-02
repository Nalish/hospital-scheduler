
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";

import { getMyAppointments } from "../../api/appointment.api";
import type {
    Appointment,
    AppointmentStatus,
} from "../../types/appointment.types";

const statusOptions: AppointmentStatus[] = [
    "PENDING",
    "CONFIRMED",
    "REJECTED",
    "CANCELLED",
    "COMPLETED",
    "RESCHEDULED",
];

function PatientAppointmentsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [search, setSearch] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [selectedAppointment, setSelectedAppointment] =
        useState<Appointment | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadAppointments = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getMyAppointments();
                setAppointments(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load your appointments."
                );
            } finally {
                setLoading(false);
            }
        };

        loadAppointments();
    }, []);

    const filteredAppointments = useMemo(() => {
        return appointments
            .filter((appointment) => {
                const doctorName =
                    `${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName}`;

                const matchesSearch =
                    doctorName.toLowerCase().includes(search.toLowerCase()) ||
                    appointment.doctor.department.name
                        .toLowerCase()
                        .includes(search.toLowerCase()) ||
                    (appointment.reason || "")
                        .toLowerCase()
                        .includes(search.toLowerCase());

                const matchesStatus =
                    selectedStatus === "ALL" ||
                    appointment.status === selectedStatus;

                return matchesSearch && matchesStatus;
            })
            .sort(
                (a, b) =>
                    new Date(b.startAt).getTime() -
                    new Date(a.startAt).getTime()
            );
    }, [appointments, search, selectedStatus]);

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat("en-KE", {
            dateStyle: "medium",
            timeZone: "Africa/Nairobi",
        }).format(new Date(date));
    };

    const formatTime = (date: string) => {
        return new Intl.DateTimeFormat("en-KE", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: "Africa/Nairobi",
        }).format(new Date(date));
    };

    const formatStatus = (status: AppointmentStatus) => {
        return status.charAt(0) + status.slice(1).toLowerCase();
    };

    const getStatusColor = (status: AppointmentStatus) => {
        switch (status) {
            case "CONFIRMED":
            case "COMPLETED":
                return "success.main";
            case "PENDING":
            case "RESCHEDULED":
                return "warning.main";
            case "REJECTED":
            case "CANCELLED":
                return "error.main";
            default:
                return "text.primary";
        }
    };

    const getAppointmentCounts = () => ({
        total: appointments.length,
        pending: appointments.filter((a) => a.status === "PENDING").length,
        confirmed: appointments.filter((a) => a.status === "CONFIRMED").length,
        completed: appointments.filter((a) => a.status === "COMPLETED").length,
    });

    const counts = getAppointmentCounts();

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    My Appointments
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    View and track your hospital appointments.
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "repeat(2, 1fr)",
                        md: "repeat(4, 1fr)",
                    },
                    gap: 2,
                    mb: 3,
                }}
            >
                {[
                    { label: "Total Appointments", value: counts.total },
                    { label: "Pending", value: counts.pending },
                    { label: "Confirmed", value: counts.confirmed },
                    { label: "Completed", value: counts.completed },
                ].map((item) => (
                    <Paper
                        key={item.label}
                        elevation={0}
                        sx={{
                            p: 3,
                            border: "1px solid #e5e7eb",
                            borderRadius: 2,
                        }}
                    >
                        <Typography color="text.secondary" variant="body2">
                            {item.label}
                        </Typography>

                        <Typography variant="h4" sx={{ mt: 1, fontWeight: 700 }}>
                            {item.value}
                        </Typography>
                    </Paper>
                ))}
            </Box>

            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    border: "1px solid #e5e7eb",
                    borderRadius: 2,
                }}
            >
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "2fr 1fr",
                        },
                        gap: 2,
                    }}
                >
                    <TextField
                        fullWidth
                        label="Search appointments"
                        placeholder="Doctor, department or reason"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <FormControl fullWidth>
                        <InputLabel>Appointment Status</InputLabel>

                        <Select
                            value={selectedStatus}
                            label="Appointment Status"
                            onChange={(event) =>
                                setSelectedStatus(event.target.value)
                            }
                        >
                            <MenuItem value="ALL">All Statuses</MenuItem>

                            {statusOptions.map((status) => (
                                <MenuItem key={status} value={status}>
                                    {formatStatus(status)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </Paper>

            <Typography color="text.secondary" sx={{ mb: 2 }}>
                Showing {filteredAppointments.length} appointment(s)
            </Typography>

            <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 2,
                }}
            >
                <Table>
                    <TableHead sx={{ backgroundColor: "#f9fafb" }}>
                        <TableRow>
                            <TableCell><strong>Doctor</strong></TableCell>
                            <TableCell><strong>Department</strong></TableCell>
                            <TableCell><strong>Date</strong></TableCell>
                            <TableCell><strong>Time</strong></TableCell>
                            <TableCell><strong>Status</strong></TableCell>
                            <TableCell><strong>Action</strong></TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {filteredAppointments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                    No appointments found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredAppointments.map((appointment) => (
                                <TableRow key={appointment.id} hover>
                                    <TableCell>
                                        Dr. {appointment.doctor.user.firstName}{" "}
                                        {appointment.doctor.user.lastName}
                                    </TableCell>

                                    <TableCell>
                                        {appointment.doctor.department.name}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(appointment.startAt)}
                                    </TableCell>

                                    <TableCell>
                                        {formatTime(appointment.startAt)}
                                    </TableCell>

                                    <TableCell>
                                        <Typography
                                            sx={{
                                                color: getStatusColor(appointment.status),
                                                fontWeight: 600,
                                            }}
                                        >
                                            {formatStatus(appointment.status)}
                                        </Typography>
                                    </TableCell>

                                    <TableCell>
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
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog
                open={Boolean(selectedAppointment)}
                onClose={() => setSelectedAppointment(null)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Appointment Details</DialogTitle>

                <DialogContent dividers>
                    {selectedAppointment && (
                        <Box sx={{ display: "grid", gap: 2 }}>
                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Doctor
                                </Typography>
                                <Typography sx={{fontWeight:600}} >
                                    Dr. {selectedAppointment.doctor.user.firstName}{" "}
                                    {selectedAppointment.doctor.user.lastName}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Department
                                </Typography>
                              <Typography sx={{fontWeight:600}} >
                                    {selectedAppointment.doctor.department.name}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Date
                                </Typography>
                                <Typography sx={{fontWeight:600}} >
                                    {formatDate(selectedAppointment.startAt)}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Time
                                </Typography>
                 <Typography sx={{fontWeight:600}} >
                                    {formatTime(selectedAppointment.startAt)} -{" "}
                                    {formatTime(selectedAppointment.endAt)}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Reason for Appointment
                                </Typography>
                                <Typography>
                                    {selectedAppointment.reason || "Not provided"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Status
                                </Typography>
                                 <Typography  
                                    sx={{
                                        fontWeight:600,
                                        color: getStatusColor(selectedAppointment.status),
                                    }}
                                >
                                    {formatStatus(selectedAppointment.status)}
                                </Typography>
                            </Box>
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

export default PatientAppointmentsPage;
