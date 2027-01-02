
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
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

import { getAllPrescriptions } from "../../api/prescription.api";

import type {
    Prescription,
    PrescriptionStatus,
} from "../../types/prescription.types";

function AdminPrescriptionsPage() {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedPrescription, setSelectedPrescription] =
        useState<Prescription | null>(null);

    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

    // Fetch prescriptions
    const fetchPrescriptions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllPrescriptions();

            setPrescriptions(data);
        } catch (err: any) {
            console.error("Failed to fetch prescriptions:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load prescriptions. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPrescriptions();
    }, [fetchPrescriptions]);

    // Open prescription details
    const handleViewDetails = (prescription: Prescription) => {
        setSelectedPrescription(prescription);
        setDetailsDialogOpen(true);
    };

    // Format date
    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString();
    };

    // Format status
    const formatStatus = (status: PrescriptionStatus) => {
        return status.charAt(0) + status.slice(1).toLowerCase();
    };

    // Filter prescriptions
    const filteredPrescriptions = useMemo(() => {
        return prescriptions.filter((prescription) => {
            const patientName =
                `${prescription.medicalRecord.appointment.patient.user.firstName} ${prescription.medicalRecord.appointment.patient.user.lastName}`;

            const doctorName =
                `${prescription.doctor.user.firstName} ${prescription.doctor.user.lastName}`;

            const medicationNames = prescription.items
                .map((item) => item.medicationName)
                .join(" ");

            const searchText = search.toLowerCase();

            const matchesSearch =
                patientName.toLowerCase().includes(searchText) ||
                doctorName.toLowerCase().includes(searchText) ||
                medicationNames.toLowerCase().includes(searchText) ||
                prescription.medicalRecord.diagnosis
                    .toLowerCase()
                    .includes(searchText);

            const matchesStatus =
                statusFilter === "ALL" ||
                prescription.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [prescriptions, search, statusFilter]);

    // Statistics
    const activePrescriptions = prescriptions.filter(
        (prescription) => prescription.status === "ACTIVE"
    ).length;

    const completedPrescriptions = prescriptions.filter(
        (prescription) => prescription.status === "COMPLETED"
    ).length;

    const cancelledPrescriptions = prescriptions.filter(
        (prescription) => prescription.status === "CANCELLED"
    ).length;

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
                        Prescription Management
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        Monitor prescriptions issued by doctors.
                    </Typography>
                </Box>

                <Button
                    variant="outlined"
                    onClick={fetchPrescriptions}
                    disabled={loading}
                >
                    Refresh
                </Button>
            </Box>

            {/* Prescription Statistics */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        lg: "repeat(4, 1fr)",
                    },
                    gap: 3,
                    mb: 4,
                }}
            >
                {[
                    {
                        label: "Total Prescriptions",
                        value: prescriptions.length,
                    },
                    {
                        label: "Active Prescriptions",
                        value: activePrescriptions,
                    },
                    {
                        label: "Completed Prescriptions",
                        value: completedPrescriptions,
                    },
                    {
                        label: "Cancelled Prescriptions",
                        value: cancelledPrescriptions,
                    },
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
                        <Typography
                            color="text.secondary"
                            variant="body2"
                        >
                            {item.label}
                        </Typography>

                        <Typography
                            variant="h4"
                            sx={{ mt: 1, fontWeight: 700 }}
                        >
                            {item.value}
                        </Typography>
                    </Paper>
                ))}
            </Box>

            {/* Prescriptions Table */}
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
                        Prescription Records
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
                            placeholder="Search patient, doctor or medication"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            sx={{ minWidth: 250 }}
                        />

                        <FormControl size="small" sx={{ minWidth: 160 }}>
                            <InputLabel>Filter Status</InputLabel>

                            <Select
                                value={statusFilter}
                                label="Filter Status"
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                            >
                                <MenuItem value="ALL">
                                    All Statuses
                                </MenuItem>

                                <MenuItem value="ACTIVE">
                                    Active
                                </MenuItem>

                                <MenuItem value="COMPLETED">
                                    Completed
                                </MenuItem>

                                <MenuItem value="CANCELLED">
                                    Cancelled
                                </MenuItem>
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
                                <TableRow
                                    sx={{ backgroundColor: "#f8fafc" }}
                                >
                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Patient
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Doctor
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Medication
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Diagnosis
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Status
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Date Issued
                                    </TableCell>

                                    <TableCell sx={{ fontWeight: 700 }}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {filteredPrescriptions.length > 0 ? (
                                    filteredPrescriptions.map(
                                        (prescription) => (
                                            <TableRow
                                                key={prescription.id}
                                                hover
                                            >
                                                <TableCell>
                                                    {prescription.medicalRecord.appointment.patient.user.firstName}{" "}
                                                    {prescription.medicalRecord.appointment.patient.user.lastName}
                                                </TableCell>

                                                <TableCell>
                                                    Dr.{" "}
                                                    {prescription.doctor.user.firstName}{" "}
                                                    {prescription.doctor.user.lastName}
                                                </TableCell>

                                                <TableCell>
                                                    {prescription.items.length > 0
                                                        ? prescription.items
                                                            .map(
                                                                (item) =>
                                                                    item.medicationName
                                                            )
                                                            .join(", ")
                                                        : "N/A"}
                                                </TableCell>

                                                <TableCell>
                                                    {prescription.medicalRecord.diagnosis}
                                                </TableCell>

                                                <TableCell>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontWeight: 600,
                                                            color:
                                                                prescription.status === "ACTIVE"
                                                                    ? "success.main"
                                                                    : prescription.status === "CANCELLED"
                                                                        ? "error.main"
                                                                        : "text.secondary",
                                                        }}
                                                    >
                                                        {formatStatus(
                                                            prescription.status
                                                        )}
                                                    </Typography>
                                                </TableCell>

                                                <TableCell>
                                                    {formatDate(
                                                        prescription.createdAt
                                                    )}
                                                </TableCell>

                                                <TableCell>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        onClick={() =>
                                                            handleViewDetails(
                                                                prescription
                                                            )
                                                        }
                                                    >
                                                        View Details
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    )
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            align="center"
                                            sx={{ py: 5 }}
                                        >
                                            No prescriptions found.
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
                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Showing {filteredPrescriptions.length} of{" "}
                            {prescriptions.length} prescriptions
                        </Typography>
                    </Box>
                )}
            </Paper>

            {/* Prescription Details Dialog */}
            <Dialog
                open={detailsDialogOpen}
                onClose={() => setDetailsDialogOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle sx={{ fontWeight: 700 }}>
                    Prescription Details
                </DialogTitle>

                <DialogContent dividers>
                    {selectedPrescription && (
                        <Box>
                            {/* Patient Information */}
                            <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, mb: 2 }}
                            >
                                Patient Information
                            </Typography>

                            <Typography>
                                <strong>Name:</strong>{" "}
                                {selectedPrescription.medicalRecord.appointment.patient.user.firstName}{" "}
                                {selectedPrescription.medicalRecord.appointment.patient.user.lastName}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Email:</strong>{" "}
                                {selectedPrescription.medicalRecord.appointment.patient.user.email}
                            </Typography>

                            <Divider sx={{ my: 3 }} />

                            {/* Doctor Information */}
                            <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, mb: 2 }}
                            >
                                Prescribing Doctor
                            </Typography>

                            <Typography>
                                <strong>Name:</strong> Dr.{" "}
                                {selectedPrescription.doctor.user.firstName}{" "}
                                {selectedPrescription.doctor.user.lastName}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Department:</strong>{" "}
                                {selectedPrescription.doctor.department.name}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Email:</strong>{" "}
                                {selectedPrescription.doctor.user.email}
                            </Typography>

                            <Divider sx={{ my: 3 }} />

                            {/* Medical Information */}
                            <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, mb: 2 }}
                            >
                                Medical Information
                            </Typography>

                            <Typography>
                                <strong>Diagnosis:</strong>{" "}
                                {selectedPrescription.medicalRecord.diagnosis}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Status:</strong>{" "}
                                {formatStatus(selectedPrescription.status)}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Date Issued:</strong>{" "}
                                {formatDate(selectedPrescription.createdAt)}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Notes:</strong>{" "}
                                {selectedPrescription.notes || "No additional notes"}
                            </Typography>

                            <Divider sx={{ my: 3 }} />

                            {/* Medication Information */}
                            <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, mb: 2 }}
                            >
                                Prescribed Medications
                            </Typography>

                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>
                                                Medication
                                            </TableCell>

                                            <TableCell sx={{ fontWeight: 700 }}>
                                                Dosage
                                            </TableCell>

                                            <TableCell sx={{ fontWeight: 700 }}>
                                                Frequency
                                            </TableCell>

                                            <TableCell sx={{ fontWeight: 700 }}>
                                                Duration
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {selectedPrescription.items.map(
                                            (item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        {item.medicationName}
                                                    </TableCell>

                                                    <TableCell>
                                                        {item.dosage}
                                                    </TableCell>

                                                    <TableCell>
                                                        {item.frequency}
                                                    </TableCell>

                                                    <TableCell>
                                                        {item.duration}
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {selectedPrescription.items.map((item) => (
                                item.instructions && (
                                    <Box key={item.id} sx={{ mt: 2 }}>
                                        <Typography variant="body2">
                                            <strong>
                                                {item.medicationName} instructions:
                                            </strong>{" "}
                                            {item.instructions}
                                        </Typography>
                                    </Box>
                                )
                            ))}
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() => setDetailsDialogOpen(false)}
                        variant="contained"
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default AdminPrescriptionsPage;
