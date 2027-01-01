
import { useCallback, useEffect, useMemo, useState } from "react";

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
import CreateDoctorDialog from "../../components/doctors/CreateDoctorDialog";
import { getDoctors } from "../../api/doctor.api";
import { getDepartments } from "../../api/department.api";
import EditDoctorDialog from "../../components/doctors/EditDoctorDialog";
import type { Doctor } from "../../types/doctor.types";
import type { Department } from "../../types/department.types";
import DoctorStatusDialog from "../../components/doctors/DoctorStatusDialog";

function DoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [openCreateDialog, setOpenCreateDialog] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [openStatusDialog, setOpenStatusDialog] = useState(false);
    const [selectedStatusDoctor, setSelectedStatusDoctor] = useState<Doctor | null>(null);


    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [doctorData, departmentData] = await Promise.all([
                getDoctors(),
                getDepartments(),
            ]);

            setDoctors(doctorData);
            setDepartments(departmentData);
        } catch (err: any) {
            console.error("Failed to fetch doctor data:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load doctor information. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const filteredDoctors = useMemo(() => {
        return doctors.filter((doctor) => {
            const fullName =
                `${doctor.user.firstName} ${doctor.user.lastName}`.toLowerCase();

            const matchesSearch =
                fullName.includes(search.toLowerCase()) ||
                doctor.user.email.toLowerCase().includes(search.toLowerCase()) ||
                doctor.specialization.toLowerCase().includes(search.toLowerCase()) ||
                doctor.licenseNumber.toLowerCase().includes(search.toLowerCase());

            const matchesDepartment =
                departmentFilter === "ALL" ||
                doctor.departmentId === departmentFilter;

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && doctor.user.isActive) ||
                (statusFilter === "INACTIVE" && !doctor.user.isActive);

            return matchesSearch && matchesDepartment && matchesStatus;
        });
    }, [doctors, search, departmentFilter, statusFilter]);

    const activeDoctors = doctors.filter(
        (doctor) => doctor.user.isActive
    ).length;

    const inactiveDoctors = doctors.length - activeDoctors;

    const formatFee = (fee: number | string | null) => {
        if (fee === null) return "N/A";

        return `KES ${Number(fee).toLocaleString()}`;
    };

    // const formatDate = (date: string) => {
    //     return new Date(date).toLocaleDateString();
    // };

    return (
        <Box>
            {/* Page Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Doctor Management
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Manage registered doctors, their departments and professional
                    information.
                </Typography>
                <Button
                    variant="contained"
                    onClick={() => setOpenCreateDialog(true)}
                >
                    Register Doctor
                </Button>
            </Box>

            {/* Doctor Statistics */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(3, 1fr)",
                    },
                    gap: 3,
                    mb: 4,
                }}
            >
                {[
                    { label: "Total Doctors", value: doctors.length },
                    { label: "Active Doctors", value: activeDoctors },
                    { label: "Inactive Doctors", value: inactiveDoctors },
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

            {/* Doctors Table */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
                <Box
                    sx={{
                        p: 3,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Registered Doctors
                    </Typography>

                    <Box
                        sx={{
                            display: "flex",
                            gap: 2,
                            flexWrap: "wrap",
                        }}
                    >
                        <TextField
                            size="small"
                            placeholder="Search doctors"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{ minWidth: 200 }}
                        />

                        <FormControl size="small" sx={{ minWidth: 160 }}>
                            <InputLabel>Department</InputLabel>

                            <Select
                                value={departmentFilter}
                                label="Department"
                                onChange={(event) =>
                                    setDepartmentFilter(event.target.value)
                                }
                            >
                                <MenuItem value="ALL">All Departments</MenuItem>

                                {departments.map((department) => (
                                    <MenuItem
                                        key={department.id}
                                        value={department.id}
                                    >
                                        {department.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 130 }}>
                            <InputLabel>Status</InputLabel>

                            <Select
                                value={statusFilter}
                                label="Status"
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                            >
                                <MenuItem value="ALL">All Statuses</MenuItem>
                                <MenuItem value="ACTIVE">Active</MenuItem>
                                <MenuItem value="INACTIVE">Inactive</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Box>

                {loading ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            p: 5,
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Box sx={{ p: 3 }}>
                        <Alert severity="error">{error}</Alert>
                    </Box>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Doctor Name
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Email
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Phone
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Specialization
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Department
                                    </TableCell>

                                    {/* <TableCell sx={{ fontWeight: 700 }}>
                                        License Number
                                    </TableCell> */}

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Consultation Fee
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Status
                                    </TableCell>

                                    {/* <TableCell sx={{ fontWeight: 700 }}>
                                        Date Registered
                                    </TableCell> */}
                                    <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>

                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {filteredDoctors.length > 0 ? (
                                    filteredDoctors.map((doctor) => (
                                        <TableRow key={doctor.id} hover>
                                            <TableCell>
                                                {doctor.user.firstName}{" "}
                                                {doctor.user.lastName}
                                            </TableCell>

                                            <TableCell>
                                                {doctor.user.email}
                                            </TableCell>

                                            <TableCell>
                                                {doctor.user.phone || "N/A"}
                                            </TableCell>

                                            <TableCell>
                                                {doctor.specialization}
                                            </TableCell>

                                            <TableCell>
                                                {doctor.department.name}
                                            </TableCell>

                                            {/* <TableCell>
                                                {doctor.licenseNumber}
                                            </TableCell> */}

                                            <TableCell>
                                                {formatFee(doctor.consultationFee)}
                                            </TableCell>

                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontWeight: 600,
                                                        color: doctor.user.isActive
                                                            ? "success.main"
                                                            : "error.main",
                                                    }}
                                                >
                                                    {doctor.user.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </Typography>
                                            </TableCell>

                                            {/* <TableCell>
                                                {formatDate(doctor.createdAt)}
                                            </TableCell> */}
                                          <TableCell align="center">
    <Box
        sx={{
            display: "flex",
            justifyContent: "center",
            gap: 1,
        }}
    >
        <Button
            size="small"
            variant="outlined"
            onClick={() => {
                setSelectedDoctor(doctor);
                setOpenEditDialog(true);
            }}
        >
            Edit
        </Button>

        <Button
            size="small"
            variant="outlined"
            color={doctor.user.isActive ? "error" : "success"}
            onClick={() => {
                setSelectedStatusDoctor(doctor);
                setOpenStatusDialog(true);
            }}
        >
            {doctor.user.isActive ? "Deactivate" : "Activate"}
        </Button>
    </Box>
</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={9}
                                            align="center"
                                            sx={{ py: 5 }}
                                        >
                                            No doctors found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {!loading && !error && (
                    <Box
                        sx={{
                            p: 2,
                            borderTop: "1px solid #e5e7eb",
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            Showing {filteredDoctors.length} of{" "}
                            {doctors.length} doctors
                        </Typography>
                    </Box>
                )}
            </Paper>
            <CreateDoctorDialog
                open={openCreateDialog}
                departments={departments}
                onClose={() => setOpenCreateDialog(false)}
                onCreated={fetchData}
            />
            <EditDoctorDialog
                open={openEditDialog}
                doctor={selectedDoctor}
                departments={departments}
                onClose={() => {
                    setOpenEditDialog(false);
                    setSelectedDoctor(null);
                }}
                onUpdated={fetchData}
            />
            <DoctorStatusDialog
    open={openStatusDialog}
    doctor={selectedStatusDoctor}
    onClose={() => {
        setOpenStatusDialog(false);
        setSelectedStatusDoctor(null);
    }}
    onUpdated={fetchData}
/>
        </Box>
    );
}

export default DoctorsPage;
