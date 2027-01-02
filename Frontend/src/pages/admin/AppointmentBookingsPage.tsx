
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    CircularProgress,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    TextField,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Button,
} from "@mui/material";

import type { Appointment } from "../../types/appointment.types";
import UpdateAppointmentStatusDialog from "../../components/appointments/UpdateAppointmentStatusDialog";


import type { AppointmentStatus, } from "../../types/appointment.types";
import AppointmentDetailsDialog from "../../components/appointments/AppointmentDetailsDialog";
import { getAllAppointments, updateAppointmentStatus } from "../../api/appointment.api";

export default function AppointmentBookingsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [dateFilter, setDateFilter] = useState("");
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);

    const [appointmentToUpdate, setAppointmentToUpdate] = useState<Appointment | null>(null);

    const [newStatus, setNewStatus] = useState<AppointmentStatus | null>(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getAllAppointments();

                setAppointments(data);
            } catch (err: any) {
                console.error("Failed to load appointments:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load appointments. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
    }, []);


    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const handleViewDetails = (appointment: Appointment) => {
        setSelectedAppointment(appointment);
        setDetailsOpen(true);
    };

    const handleCloseDetails = () => {
        setDetailsOpen(false);
        setSelectedAppointment(null);
    };

    const formatTime = (date: string) => {
        return new Date(date).toLocaleTimeString("en-KE", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: "Africa/Nairobi",
        });
    };

    const getFullName = (
        firstName: string,
        lastName: string
    ) => {
        return `${firstName} ${lastName}`;
    };

    const filteredAppointments = appointments.filter((appointment) => {
        const patientName =
            `${appointment.patient.user.firstName} ${appointment.patient.user.lastName}`.toLowerCase();

        const doctorName =
            `${appointment.doctor.user.firstName} ${appointment.doctor.user.lastName}`.toLowerCase();

        const searchValue = search.toLowerCase();

        const matchesSearch =
            patientName.includes(searchValue) ||
            doctorName.includes(searchValue);

        const matchesStatus =
            statusFilter === "ALL" ||
            appointment.status === statusFilter;

        const appointmentDate = new Date(appointment.startAt)
            .toLocaleDateString("en-CA", {
                timeZone: "Africa/Nairobi",
            });

        const matchesDate =
            !dateFilter || appointmentDate === dateFilter;

        return matchesSearch && matchesStatus && matchesDate;
    });

    if (loading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "300px"
                }}

            >
                <CircularProgress />
            </Box>
        );
    }
    const handleStatusChange = (
        appointment: Appointment,
        status: AppointmentStatus
    ) => {
        setAppointmentToUpdate(appointment);
        setNewStatus(status);
        setStatusDialogOpen(true);
    };

    const handleCloseStatusDialog = () => {
        if (updatingStatus) return;

        setStatusDialogOpen(false);
        setAppointmentToUpdate(null);
        setNewStatus(null);
    };

    const handleConfirmStatusUpdate = async () => {
        if (!appointmentToUpdate || !newStatus) return;

        try {
            setUpdatingStatus(true);
            setError("");
            setSuccessMessage("");

            const updatedAppointment = await updateAppointmentStatus(
                appointmentToUpdate.id,
                { status: newStatus }
            );

            setAppointments((previousAppointments) =>
                previousAppointments.map((appointment) =>
                    appointment.id === updatedAppointment.id
                        ? updatedAppointment
                        : appointment
                )
            );

            setSuccessMessage(
                `Appointment status successfully updated to ${newStatus}.`
            );

            setStatusDialogOpen(false);
            setAppointmentToUpdate(null);
            setNewStatus(null);
        } catch (err: any) {
            console.error("Failed to update appointment status:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update appointment status. Please try again."
            );
        } finally {
            setUpdatingStatus(false);
        }
    };

    return (
        <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }} >
                Appointment Bookings
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
                View and manage patient appointment bookings.
            </Typography>
            {successMessage && (
                <Alert
                    severity="success"
                    sx={{ mb: 2 }}
                    onClose={() => setSuccessMessage("")}
                >
                    {successMessage}
                </Alert>
            )}

            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    onClose={() => setError("")}
                >
                    {error}
                </Alert>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}
            <Box
                sx={{
                    display: "flex",
                    gap: 2,
                    mb: 3,
                    flexWrap: "wrap",
                    alignItems: "center"
                }}

            >
                <TextField
                    label="Search patient or doctor"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    size="small"
                    sx={{ minWidth: 240 }}
                />

                <FormControl size="small" sx={{ minWidth: 160 }}>
                    <InputLabel>Status</InputLabel>

                    <Select
                        value={statusFilter}
                        label="Status"
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <MenuItem value="ALL">All statuses</MenuItem>
                        <MenuItem value="PENDING">Pending</MenuItem>
                        <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                        <MenuItem value="REJECTED">Rejected</MenuItem>
                        <MenuItem value="CANCELLED">Cancelled</MenuItem>
                        <MenuItem value="COMPLETED">Completed</MenuItem>
                        <MenuItem value="RESCHEDULED">Rescheduled</MenuItem>
                    </Select>
                </FormControl>

                <TextField
                    value={dateFilter}
                    label="Appointment date"
                    type="date"
                    size="small"
                    onChange={(e) => setDateFilter(e.target.value)}
                // InputLabelProps={{ shrink: true }}
                />

                <Button
                    variant="outlined"
                    onClick={() => {
                        setSearch("");
                        setStatusFilter("ALL");
                        setDateFilter("");
                    }}
                >
                    Clear Filters
                </Button>
            </Box>

            <Paper elevation={1}>
                <TableContainer>
                    <Table>
                        <TableHead >
                            <TableRow >
                                <TableCell sx={{ fontWeight: 600 }}>Patient</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Doctor</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Department</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Start Time</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>End Time</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredAppointments.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        align="center"
                                    >
                                        No appointments match your filters.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAppointments.map((appointment) => (
                                    <TableRow key={appointment.id}>
                                        <TableCell>
                                            {getFullName(
                                                appointment.patient.user.firstName,
                                                appointment.patient.user.lastName
                                            )}
                                        </TableCell>

                                        <TableCell>
                                            {getFullName(
                                                appointment.doctor.user.firstName,
                                                appointment.doctor.user.lastName
                                            )}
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
                                            {formatTime(appointment.endAt)}
                                        </TableCell>

                                        <TableCell>
                                            {appointment.status}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{
                                                display: "flex",
                                                gap: 1,
                                                flexWrap: "wrap"
                                            }} >
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => handleViewDetails(appointment)}
                                                >
                                                    View Details
                                                </Button>

                                                {appointment.status === "PENDING" && (
                                                    <>
                                                        <Button
                                                            size="small"
                                                            color="success"
                                                            variant="contained"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "CONFIRMED")
                                                            }
                                                        >
                                                            Confirm
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "REJECTED")
                                                            }
                                                        >
                                                            Reject
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "CANCELLED")
                                                            }
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </>
                                                )}

                                                {appointment.status === "CONFIRMED" && (
                                                    <>
                                                        <Button
                                                            size="small"
                                                            color="success"
                                                            variant="contained"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "COMPLETED")
                                                            }
                                                        >
                                                            Complete
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "CANCELLED")
                                                            }
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </>
                                                )}

                                                {appointment.status === "RESCHEDULED" && (
                                                    <>
                                                        <Button
                                                            size="small"
                                                            color="success"
                                                            variant="contained"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "CONFIRMED")
                                                            }
                                                        >
                                                            Confirm
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "REJECTED")
                                                            }
                                                        >
                                                            Reject
                                                        </Button>

                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            variant="outlined"
                                                            onClick={() =>
                                                                handleStatusChange(appointment, "CANCELLED")
                                                            }
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </>
                                                )}
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
            <AppointmentDetailsDialog
                open={detailsOpen}
                appointment={selectedAppointment}
                onClose={handleCloseDetails}
            />
            <UpdateAppointmentStatusDialog
                open={statusDialogOpen}
                status={newStatus}
                loading={updatingStatus}
                onClose={handleCloseStatusDialog}
                onConfirm={handleConfirmStatusUpdate}
            />
        </Box>
    );
}
