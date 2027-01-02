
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

import type { Appointment } from "../../types/appointment.types";
import type { Doctor } from "../../types/doctor.types";
import type { Department } from "../../types/department.types";

import { getMyAppointments } from "../../api/appointment.api";
import { getDoctors } from "../../api/doctor.api";
import { getDepartments } from "../../api/department.api";

const PatientDashboardPage = () => {
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const fullName = user.firstName
        ? `${user.firstName} ${user.lastName}`
        : "Patient";

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    appointmentData,
                    doctorData,
                    departmentData,
                ] = await Promise.all([
                    getMyAppointments(),
                    getDoctors(),
                    getDepartments(),
                ]);

                setAppointments(appointmentData);
                setDoctors(doctorData);
                setDepartments(departmentData);
            } catch (err: any) {
                console.error("Failed to load patient dashboard:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load dashboard information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Africa/Nairobi",
        });

    const formatTime = (date: string) =>
        new Date(date).toLocaleTimeString("en-KE", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: "Africa/Nairobi",
        });

    const pendingAppointments = appointments.filter(
        (appointment) => appointment.status === "PENDING"
    ).length;

    const confirmedAppointments = appointments.filter(
        (appointment) => appointment.status === "CONFIRMED"
    ).length;

    const completedAppointments = appointments.filter(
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
        );

    if (loading) {
        return (
            <Box sx={{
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

    return (
        <Box>
            <Typography sx={{ variant: "h4", fontWeight: "bold", mb: 1 }}>
                Welcome, {fullName}
            </Typography>

            <Typography sx={{ color: "text.secondary", mb: 3 }}>
                Here is an overview of your healthcare appointments.
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Dashboard Statistics */}
            <Box
            sx={{
                  display:"grid",
                gridTemplateColumns:{
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    lg: "repeat(3, 1fr)",
                },
                gap:2,
                mb:4
            }}
              
            >
                <Paper sx={{ p: 3 }}>
                    <Typography color="text.secondary">
                        Total Appointments
                    </Typography>

                    <Typography sx={{ variant: "h4", fontWeight: "bold" }}>
                        {appointments.length}
                    </Typography>
                </Paper>

                <Paper sx={{ p: 3 }}>
                    <Typography color="text.secondary">
                        Pending Appointments
                    </Typography>

                    <Typography sx={{ variant: "h4", fontWeight: "bold" }}>
                        {pendingAppointments}
                    </Typography>
                </Paper>

                <Paper sx={{ p: 3 }}>
                    <Typography color="text.secondary">
                        Confirmed Appointments
                    </Typography>

                    <Typography sx={{ variant: "h4", fontWeight: "bold" }}>
                        {confirmedAppointments}
                    </Typography>
                </Paper>

                <Paper sx={{ p: 3 }}>
                    <Typography color="text.secondary">
                        Completed Appointments
                    </Typography>

                    <Typography sx={{ variant: "h4", fontWeight: "bold" }}>
                        {completedAppointments}
                    </Typography>
                </Paper>

                <Paper sx={{ p: 3 }}>
                    <Typography color="text.secondary">
                        Available Doctors
                    </Typography>
                    <Typography sx={{ variant: "h4", fontWeight: "bold" }}>
                        {doctors.length}
                    </Typography>
                </Paper>

                <Paper sx={{ p: 3 }}>
                    <Typography color="text.secondary">
                        Departments
                    </Typography>

                    <Typography sx={{ variant: "h4", fontWeight: "bold" }}>
                        {departments.length}
                    </Typography>
                </Paper>
            </Box>

            {/* Quick Actions */}
            <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }} >
                Quick Actions
            </Typography>

            <Box sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                mb: 4
            }} >
                <Button
                    variant="contained"
                    onClick={() => navigate("/patient/doctors")}
                >
                    Find a Doctor
                </Button>

                <Button
                    variant="outlined"
                    onClick={() => navigate("/patient/departments")}
                >
                    View Departments
                </Button>

                <Button
                    variant="outlined"
                    onClick={() => navigate("/patient/appointments")}
                >
                    My Appointments
                </Button>
            </Box>

            {/* Upcoming Appointments */}
            <Typography variant="h6" sx={{fontWeight:"bold", mb:2}} >
                Upcoming Appointments
            </Typography>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Doctor</TableCell>
                            <TableCell>Department</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Time</TableCell>
                            <TableCell>Status</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {upcomingAppointments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    You have no upcoming appointments.
                                </TableCell>
                            </TableRow>
                        ) : (
                            upcomingAppointments.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell>
                                        Dr.{" "}
                                        {appointment.doctor.user.firstName}{" "}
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
                                        {appointment.status}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default PatientDashboardPage;
