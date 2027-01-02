
import { useEffect, useMemo, useState } from "react";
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
    TextField,
    Typography,
} from "@mui/material";

import { getDepartments } from "../../api/department.api";
import { getDoctors } from "../../api/doctor.api";

import type { Department } from "../../types/department.types";
import type { Doctor } from "../../types/doctor.types";

function PatientDepartmentsPage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [departmentData, doctorData] = await Promise.all([
                    getDepartments(),
                    getDoctors(),
                ]);

                setDepartments(departmentData);
                setDoctors(doctorData);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load departments."
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const activeDepartments = useMemo(() => {
        return departments.filter((department) => {
            return (
                department.isActive &&
                (
                    department.name.toLowerCase().includes(search.toLowerCase()) ||
                    (department.description || "")
                        .toLowerCase()
                        .includes(search.toLowerCase())
                )
            );
        });
    }, [departments, search]);

    const getDoctorCount = (departmentId: string) => {
        return doctors.filter(
            (doctor) =>
                doctor.departmentId === departmentId &&
                doctor.user.isActive
        ).length;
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
                    Hospital Departments
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Explore our hospital departments and the medical services they offer.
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
                <TextField
                    fullWidth
                    label="Search departments"
                    placeholder="Enter department name or description"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </Paper>

            <Typography color="text.secondary" sx={{ mb: 2 }}>
                Showing {activeDepartments.length} department(s)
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
                            <TableCell><strong>Department</strong></TableCell>
                            <TableCell><strong>Description</strong></TableCell>
                            <TableCell><strong>Doctors</strong></TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {activeDepartments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} align="center" sx={{ py: 5 }}>
                                    No departments found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            activeDepartments.map((department) => (
                                <TableRow key={department.id} hover>
                                    <TableCell>
                                        <Typography sx={{ fontWeight: 600 }}>
                                            {department.name}
                                        </Typography>
                                    </TableCell>

                                    <TableCell>
                                        {department.description || "No description available"}
                                    </TableCell>

                                    <TableCell>
                                        {getDoctorCount(department.id)}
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

export default PatientDepartmentsPage;
