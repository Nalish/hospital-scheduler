
import { useEffect, useMemo, useState } from "react";
import CreateDepartmentDialog from "../../components/departments/CreateDepartmentDialog";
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
import DepartmentStatusDialog from "../../components/departments/DepartmentStatusDialog";

import { getDepartments } from "../../api/department.api";
import type { Department } from "../../types/department.types";
import EditDepartmentDialog from "../../components/departments/EditDepartmentDialog";

function DepartmentsPage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [statusDepartment, setStatusDepartment] = useState<Department | null>(null);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const fetchDepartments = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getDepartments();
            setDepartments(data);
        } catch (err: any) {
            console.error("Failed to fetch departments:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load departments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);
    const filteredDepartments = useMemo(() => {
        return departments.filter((department) => {
            const matchesSearch =
                department.name.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" && department.isActive) ||
                (statusFilter === "INACTIVE" && !department.isActive);

            return matchesSearch && matchesStatus;
        });
    }, [departments, search, statusFilter]);


    const handleEdit = (department: Department) => {
        setSelectedDepartment(department);
        setEditDialogOpen(true);
    };

    const handleStatusClick = (department: Department) => {
        setStatusDepartment(department);
        setStatusDialogOpen(true);
    };

    const handleStatusUpdate = (updatedDepartment: Department) => {
        setDepartments((previous) =>
            previous.map((department) =>
                department.id === updatedDepartment.id
                    ? updatedDepartment
                    : department
            )
        );
    };
    const handleDepartmentUpdated = (updatedDepartment: Department) => {
        setDepartments((previous) =>
            previous.map((department) =>
                department.id === updatedDepartment.id
                    ? updatedDepartment
                    : department
            )
        );
    };
    const activeDepartments = departments.filter(
        (department) => department.isActive
    ).length;

    const inactiveDepartments = departments.length - activeDepartments;

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString();
    };

    return (
        <Box>
            {/* Page Header */}
            <Box
                sx={{
                    mb: 4,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 2,
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        Department Management
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        Manage hospital departments and their status.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    onClick={() => setCreateDialogOpen(true)}
                >
                    Create Department
                </Button>
            </Box>

            {/* Department Statistics */}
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
                    { label: "Total Departments", value: departments.length },
                    { label: "Active Departments", value: activeDepartments },
                    { label: "Inactive Departments", value: inactiveDepartments },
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

            {/* Departments Table */}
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
                        Registered Departments
                    </Typography>

                    <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                        <TextField
                            size="small"
                            placeholder="Search department"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{ minWidth: 220 }}
                        />

                        <FormControl size="small" sx={{ minWidth: 150 }}>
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
                    <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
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
                                        Department Name
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Description
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Status
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Date Created
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {filteredDepartments.length > 0 ? (
                                    filteredDepartments.map((department) => (
                                        <TableRow key={department.id} hover>
                                            <TableCell>
                                                {department.name}
                                            </TableCell>

                                            <TableCell>
                                                {department.description || "N/A"}
                                            </TableCell>

                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontWeight: 600,
                                                        color: department.isActive
                                                            ? "success.main"
                                                            : "error.main",
                                                    }}
                                                >
                                                    {department.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                {formatDate(department.createdAt)}
                                            </TableCell>

                                            <TableCell>
                                                <Box sx={{ display: "flex", gap: 1 }}>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        onClick={() => handleEdit(department)}
                                                    >
                                                        Edit
                                                    </Button>

                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color={department.isActive ? "error" : "success"}
                                                        onClick={() => handleStatusClick(department)}
                                                    >
                                                        {department.isActive ? "Deactivate" : "Activate"}
                                                    </Button>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            align="center"
                                            sx={{ py: 5 }}
                                        >
                                            No departments found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {!loading && !error && (
                    <Box sx={{ p: 2, borderTop: "1px solid #e5e7eb" }}>
                        <Typography variant="body2" color="text.secondary">
                            Showing {filteredDepartments.length} of{" "}
                            {departments.length} departments
                        </Typography>
                    </Box>
                )}
            </Paper>
            <CreateDepartmentDialog
                open={createDialogOpen}
                onClose={() => setCreateDialogOpen(false)}
                onCreated={fetchDepartments}
            />
            <EditDepartmentDialog
                open={editDialogOpen}
                department={selectedDepartment}
                onClose={() => setEditDialogOpen(false)}
                onUpdated={handleDepartmentUpdated}
            />
            <DepartmentStatusDialog
                open={statusDialogOpen}
                department={statusDepartment}
                onClose={() => setStatusDialogOpen(false)}
                onUpdated={handleStatusUpdate}
            />
        </Box>
    );
}

export default DepartmentsPage;
