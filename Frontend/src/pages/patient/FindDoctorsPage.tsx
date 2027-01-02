
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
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

import { getDoctors } from "../../api/doctor.api";
import { getDepartments } from "../../api/department.api";

import type { Doctor } from "../../types/doctor.types";
import type { Department } from "../../types/department.types";

function FindDoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);

    const [search, setSearch] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [selectedSpecialization, setSelectedSpecialization] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [doctorData, departmentData] = await Promise.all([
                    getDoctors(),
                    getDepartments(),
                ]);

                setDoctors(doctorData);
                setDepartments(departmentData);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load doctors."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const specializations = useMemo(() => {
        return Array.from(
            new Set(doctors.map((doctor) => doctor.specialization))
        ).sort();
    }, [doctors]);

    const filteredDoctors = useMemo(() => {
        return doctors.filter((doctor) => {
            const fullName =
                `${doctor.user.firstName} ${doctor.user.lastName}`;

            const matchesSearch =
                fullName.toLowerCase().includes(search.toLowerCase()) ||
                doctor.specialization.toLowerCase().includes(search.toLowerCase()) ||
                doctor.department.name.toLowerCase().includes(search.toLowerCase());

            const matchesDepartment =
                !selectedDepartment ||
                doctor.departmentId === selectedDepartment;

            const matchesSpecialization =
                !selectedSpecialization ||
                doctor.specialization === selectedSpecialization;

            return (
                doctor.user.isActive &&
                matchesSearch &&
                matchesDepartment &&
                matchesSpecialization
            );
        });
    }, [doctors, search, selectedDepartment, selectedSpecialization]);

    const formatFee = (fee: number | string | null) => {
        if (fee === null || fee === "") {
            return "Not specified";
        }

        const amount = Number(fee);

        if (Number.isNaN(amount)) {
            return "Not specified";
        }

        return new Intl.NumberFormat("en-KE", {
            style: "currency",
            currency: "KES",
            maximumFractionDigits: 2,
        }).format(amount);
    };

    const clearFilters = () => {
        setSearch("");
        setSelectedDepartment("");
        setSelectedSpecialization("");
    };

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
                    Find Doctors
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Browse our doctors and find the right specialist for your healthcare needs.
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    border: "1px solid #e5e7eb",
                    borderRadius: 2,
                }}
            >
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Search and Filter Doctors
                </Typography>

                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            md: "2fr 1fr 1fr auto",
                        },
                        gap: 2,
                        alignItems: "center",
                    }}
                >
                    <TextField
                        fullWidth
                        label="Search doctors"
                        placeholder="Search by name, specialization or department"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <FormControl fullWidth>
                        <InputLabel>Department</InputLabel>
                        <Select
                            value={selectedDepartment}
                            label="Department"
                            onChange={(event) =>
                                setSelectedDepartment(event.target.value)
                            }
                        >
                            <MenuItem value="">All Departments</MenuItem>

                            {departments
                                .filter((department) => department.isActive)
                                .map((department) => (
                                    <MenuItem
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel>Specialization</InputLabel>
                        <Select
                            value={selectedSpecialization}
                            label="Specialization"
                            onChange={(event) =>
                                setSelectedSpecialization(event.target.value)
                            }
                        >
                            <MenuItem value="">All Specializations</MenuItem>

                            {specializations.map((specialization) => (
                                <MenuItem
                                    key={specialization}
                                    value={specialization}
                                >
                                    {specialization}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Button
                        variant="outlined"
                        onClick={clearFilters}
                        sx={{ height: 56 }}
                    >
                        Clear
                    </Button>
                </Box>
            </Paper>

            <Box sx={{ mb: 2 }}>
                <Typography color="text.secondary">
                    Showing {filteredDoctors.length} doctor(s)
                </Typography>
            </Box>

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
                            <TableCell><strong>Specialization</strong></TableCell>
                            <TableCell><strong>Department</strong></TableCell>
                            <TableCell><strong>Consultation Fee</strong></TableCell>
                            <TableCell><strong>Contact</strong></TableCell>
                            <TableCell><strong>Availability</strong></TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {filteredDoctors.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                    No doctors found matching your search.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredDoctors.map((doctor) => (
                                <TableRow key={doctor.id} hover>
                                    <TableCell>
                                        Dr. {doctor.user.firstName}{" "}
                                        {doctor.user.lastName}
                                    </TableCell>

                                    <TableCell>
                                        {doctor.specialization}
                                    </TableCell>

                                    <TableCell>
                                        {doctor.department.name}
                                    </TableCell>

                                    <TableCell>
                                        {formatFee(doctor.consultationFee)}
                                    </TableCell>

                                    <TableCell>
                                        {doctor.user.phone || "Not provided"}
                                    </TableCell>

                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            color={
                                                doctor.isAvailable
                                                    ? "success.main"
                                                    : "text.secondary"
                                            }
                                            sx={{ fontWeight: 600 }}
                                        >
                                            {doctor.isAvailable
                                                ? "Available"
                                                : "Unavailable"}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default FindDoctorsPage;
