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
} from "@mui/material";

import { getDoctorAppointments } from "../../api/appointment.api";
import type { Appointment } from "../../types/appointment.types";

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

export default function DoctorDashboardPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getDoctorAppointments();
                setAppointments(data);
            } catch (err: any) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load your dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    const pending = appointments.filter(
        (appointment) => appointment.status === "PENDING"
    ).length;

    const confirmed = appointments.filter(
        (appointment) => appointment.status === "CONFIRMED"
    ).length;

    const completed = appointments.filter(
        (appointment) => appointment.status === "COMPLETED"
    ).length;

    const upcomingAppointments = appointments
        .filter(
            (appointment) =>
                appointment.status === "CONFIRMED" &&
                new Date(appointment.startAt).getTime() > Date.now()
        )
        .sort(
            (a, b) =>
                new Date(a.startAt).getTime() -
                new Date(b.startAt).getTime()
        )
        .slice(0, 5);

    if (loading) {
        return (
            <Box sx={{
                display: "flex",
                justifyContent: "center",
                mt: 5
            }} >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }} >
                Doctor Dashboard
            </Typography>

            <Typography sx={{ color: "text.secondary", mb: 3 }} >
                Welcome back, Dr. {user?.firstName} {user?.lastName}.
                Here is an overview of your appointments.
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {!error && (
                <>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: "repeat(2, 1fr)",
                                md: "repeat(4, 1fr)",
                            },
                            gap: 2,
                            mb: 4,
                        }}
                    >
                        {[
                            { label: "Total Appointments", value: appointments.length },
                            { label: "Pending", value: pending },
                            { label: "Confirmed", value: confirmed },
                            { label: "Completed", value: completed },
                        ].map((stat) => (
                            <Paper key={stat.label} sx={{ p: 2 }}>
                                <Typography color="text.secondary">
                                    {stat.label}
                                </Typography>

                                <Typography variant="h4" sx={{ fontWeight: 600, mt: 1 }} >
                                    {stat.value}
                                </Typography>
                            </Paper>
                        ))}
                    </Box>

                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }} >
                        Upcoming Appointments
                    </Typography>

                    {upcomingAppointments.length === 0 ? (
                        <Alert severity="info">
                            You have no upcoming confirmed appointments.
                        </Alert>
                    ) : (
                        <TableContainer component={Paper}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Patient</TableCell>
                                        <TableCell>Department</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Time</TableCell>
                                        <TableCell>Reason</TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {upcomingAppointments.map((appointment) => (
                                        <TableRow key={appointment.id} hover>
                                            <TableCell>
                                                {appointment.patient.user.firstName}{" "}
                                                {appointment.patient.user.lastName}
                                            </TableCell>

                                            <TableCell>
                                                {appointment.doctor?.department?.name || "Not available"}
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
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </>
            )}
        </Box>
    );
}