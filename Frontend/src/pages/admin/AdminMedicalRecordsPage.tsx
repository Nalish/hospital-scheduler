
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

import {
    getAllMedicalRecords,
} from "../../api/medical-record.api";

import type {
    MedicalRecord,
} from "../../types/medical-record.types";

function AdminMedicalRecordsPage() {
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState("ALL");

    const [selectedRecord, setSelectedRecord] =
        useState<MedicalRecord | null>(null);

    const [detailsOpen, setDetailsOpen] = useState(false);

    // Load all medical records
    useEffect(() => {
        const loadRecords = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getAllMedicalRecords();

                setRecords(response);
            } catch (err) {
                console.error("Failed to load medical records:", err);

                setError(
                    "Failed to load medical records. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        loadRecords();
    }, []);

    // Extract unique departments
    const departments = useMemo(() => {
        const departmentMap = new Map<string, string>();

        records.forEach((record) => {
            const department = record.doctor?.department;

            if (department) {
                departmentMap.set(
                    department.id,
                    department.name
                );
            }
        });

        return Array.from(departmentMap.entries()).map(
            ([id, name]) => ({
                id,
                name,
            })
        );
    }, [records]);

    // Search and filter records
    const filteredRecords = useMemo(() => {
        const searchValue = search.toLowerCase().trim();

        return records.filter((record) => {
            const patient = record.appointment?.patient?.user;

            const doctor = record.doctor?.user;

            const department = record.doctor?.department?.name || "";

            const patientName = patient
                ? `${patient.firstName} ${patient.lastName}`
                : "";

            const doctorName = doctor
                ? `${doctor.firstName} ${doctor.lastName}`
                : "";

            const matchesSearch =
                patientName.toLowerCase().includes(searchValue) ||
                doctorName.toLowerCase().includes(searchValue) ||
                record.diagnosis.toLowerCase().includes(searchValue) ||
                department.toLowerCase().includes(searchValue);

            const matchesDepartment =
                selectedDepartment === "ALL" ||
                record.doctor?.department?.id === selectedDepartment;

            return matchesSearch && matchesDepartment;
        });
    }, [records, search, selectedDepartment]);

    // Format dates using Nairobi timezone
    const formatDate = (date: string | null) => {
        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Invalid date";
        }

        return new Intl.DateTimeFormat("en-KE", {
            dateStyle: "medium",
            timeZone: "Africa/Nairobi",
        }).format(parsedDate);
    };

    const formatDateTime = (date: string) => {
        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Invalid date";
        }

        return new Intl.DateTimeFormat("en-KE", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Africa/Nairobi",
        }).format(parsedDate);
    };

    const openDetails = (record: MedicalRecord) => {
        setSelectedRecord(record);
        setDetailsOpen(true);
    };

    const closeDetails = () => {
        setDetailsOpen(false);
        setSelectedRecord(null);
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
            <Box sx={{mb:4}} >
                <Typography variant="h4" sx={{fontWeight:700}}>
                    Medical Records
                </Typography>

                <Typography color="text.secondary" sx={{mt:1}} >
                    View and monitor medical records across the hospital.
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Statistics */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        md: "repeat(3, 1fr)",
                    },
                    gap: 2,
                    mb: 3,
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                    }}
                >
                    <Typography color="text.secondary">
                        Total Medical Records
                    </Typography>

                    <Typography variant="h4" sx={{fontWeight:700 ,mt:1}} >
                        {records.length}
                    </Typography>
                </Paper>

                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                    }}
                >
                    <Typography color="text.secondary">
                        Departments Represented
                    </Typography>

                    <Typography variant="h4" sx={{fontWeight:700 , mt:1}} >
                        {departments.length}
                    </Typography>
                </Paper>

                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                    }}
                >
                    <Typography color="text.secondary">
                        Filtered Records
                    </Typography>

                    <Typography variant="h4" sx={{fontWeight:700, mt:1}} >
                        {filteredRecords.length}
                    </Typography>
                </Paper>
            </Box>

            {/* Search and filters */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    border: "1px solid",
                    borderColor: "divider",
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
                        label="Search medical records"
                        placeholder="Patient, doctor, diagnosis or department"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        fullWidth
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
                            <MenuItem value="ALL">
                                All Departments
                            </MenuItem>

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
                </Box>
            </Paper>

            {/* Medical records table */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
                <Box sx={{ p:3}}>
                    <Typography variant="h6" sx={{fontWeight:600}}>
                        All Medical Records
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{
                        color:"text.secondary",
                        mt:0.5
                        }}
                    >
                        Showing {filteredRecords.length} of {records.length} records
                    </Typography>
                </Box>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Patient</TableCell>
                                <TableCell>Doctor</TableCell>
                                <TableCell>Department</TableCell>
                                <TableCell>Diagnosis</TableCell>
                                <TableCell>Consultation Date</TableCell>
                                <TableCell>Follow-up Date</TableCell>
                                <TableCell align="center">Action</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredRecords.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        No medical records found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredRecords.map((record) => {
                                    const patient =
                                        record.appointment?.patient?.user;

                                    const doctor = record.doctor?.user;

                                    return (
                                        <TableRow
                                            key={record.id}
                                            hover
                                        >
                                            <TableCell>
                                                {patient
                                                    ? `${patient.firstName} ${patient.lastName}`
                                                    : "Not available"}
                                            </TableCell>

                                            <TableCell>
                                                {doctor
                                                    ? `Dr. ${doctor.firstName} ${doctor.lastName}`
                                                    : "Not available"}
                                            </TableCell>

                                            <TableCell>
                                                {record.doctor?.department?.name ||
                                                    "Not available"}
                                            </TableCell>

                                            <TableCell>
                                                {record.diagnosis}
                                            </TableCell>

                                            <TableCell>
                                                {record.appointment?.startAt
                                                    ? formatDateTime(
                                                          record.appointment.startAt
                                                      )
                                                    : "Not available"}
                                            </TableCell>

                                            <TableCell>
                                                {formatDate(record.followUpDate)}
                                            </TableCell>

                                            <TableCell align="center">
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() =>
                                                        openDetails(record)
                                                    }
                                                >
                                                    View Details
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Medical record details dialog */}
            <Dialog
                open={detailsOpen}
                onClose={closeDetails}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>
                    Medical Record Details
                </DialogTitle>

                <DialogContent dividers>
                    {selectedRecord && (
                        <Box>
                            {/* Patient information */}
                            <Typography
                                variant="h6"
                                sx={{
                                fontWeight:600,
                                mb:2
                                }}
                            >
                                Patient Information
                            </Typography>

                            <Box sx={{mb:3 }}>
                                <Typography>
                                    <strong>Name:</strong>{" "}
                                    {selectedRecord.appointment?.patient?.user
                                        ? `${selectedRecord.appointment.patient.user.firstName} ${selectedRecord.appointment.patient.user.lastName}`
                                        : "Not available"}
                                </Typography>

                                <Typography>
                                    <strong>Email:</strong>{" "}
                                    {selectedRecord.appointment?.patient?.user
                                        ?.email || "Not available"}
                                </Typography>
                            </Box>

                            {/* Doctor information */}
                            <Typography
                                variant="h6"
                                sx={{
                                fontWeight:600,
                                mb:2
                                }}
                            >
                                Doctor Information
                            </Typography>

                            <Box sx={{mb:3}} >
                                <Typography>
                                    <strong>Name:</strong>{" "}
                                    {selectedRecord.doctor?.user
                                        ? `Dr. ${selectedRecord.doctor.user.firstName} ${selectedRecord.doctor.user.lastName}`
                                        : "Not available"}
                                </Typography>

                                <Typography>
                                    <strong>Email:</strong>{" "}
                                    {selectedRecord.doctor?.user?.email ||
                                        "Not available"}
                                </Typography>

                                <Typography>
                                    <strong>Department:</strong>{" "}
                                    {selectedRecord.doctor?.department?.name ||
                                        "Not available"}
                                </Typography>
                            </Box>

                            {/* Clinical information */}
                            <Typography
                                variant="h6"
                                sx={{
                                fontWeight:600,
                                mb:2
                                }}
                            >
                                Clinical Information
                            </Typography>

                            <Box sx={{ mb:2}}>
                                <Typography>
                                    <strong>Diagnosis:</strong>
                                </Typography>

                                <Typography color="text.secondary">
                                    {selectedRecord.diagnosis}
                                </Typography>
                            </Box>

                             <Box sx={{ mb:2}}>
                                <Typography>
                                    <strong>Symptoms:</strong>
                                </Typography>

                                <Typography color="text.secondary">
                                    {selectedRecord.symptoms ||
                                        "Not provided"}
                                </Typography>
                            </Box>

                            <Box sx={{ mb:2}}>
                                <Typography>
                                    <strong>Treatment:</strong>
                                </Typography>

                                <Typography color="text.secondary">
                                    {selectedRecord.treatment ||
                                        "Not provided"}
                                </Typography>
                            </Box>

                            <Box sx={{ mb:2}}>
                                <Typography>
                                    <strong>Consultation Notes:</strong>
                                </Typography>

                                <Typography
                                    color="text.secondary"
                                    sx={{ whiteSpace: "pre-wrap" }}
                                >
                                    {selectedRecord.consultationNotes ||
                                        "No consultation notes"}
                                </Typography>
                            </Box>

                            {/* Appointment information */}
                            <Typography
                            sx={{
                                variant:"h6",
                                fontWeight:600,
                                mb:2,
                                mt:3
                            }}
                            >
                                Appointment Information
                            </Typography>

                            <Typography>
                                <strong>Appointment Date:</strong>{" "}
                                {selectedRecord.appointment?.startAt
                                    ? formatDateTime(
                                          selectedRecord.appointment.startAt
                                      )
                                    : "Not available"}
                            </Typography>

                            <Typography>
                                <strong>Appointment Status:</strong>{" "}
                                {selectedRecord.appointment?.status ||
                                    "Not available"}
                            </Typography>

                            <Typography>
                                <strong>Follow-up Date:</strong>{" "}
                                {formatDate(selectedRecord.followUpDate)}
                            </Typography>

                            <Typography>
                                <strong>Record Created:</strong>{" "}
                                {formatDateTime(selectedRecord.createdAt)}
                            </Typography>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={closeDetails}
                        variant="contained"
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default AdminMedicalRecordsPage;
