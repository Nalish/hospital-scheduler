import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";

import { getPatientPrescriptions } from "../../api/prescription.api";
import type {
    Prescription,
    PrescriptionStatus,
} from "../../types/prescription.types";

const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-KE", {
        timeZone: "Africa/Nairobi",
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getStatusColor = (status: PrescriptionStatus) => {
    switch (status) {
        case "ACTIVE":
            return "#2e7d32";
        case "COMPLETED":
            return "#1565c0";
        case "CANCELLED":
            return "#d32f2f";
        default:
            return "text.primary";
    }
};

export default function PatientPrescriptionsPage() {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [selectedPrescription, setSelectedPrescription] =
        useState<Prescription | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadPrescriptions = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getPatientPrescriptions();
                setPrescriptions(data);
            } catch (err: any) {
                setError(
                    err.response?.data?.message ||
                    "Failed to load prescriptions."
                );
            } finally {
                setLoading(false);
            }
        };

        loadPrescriptions();
    }, []);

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
            <Typography variant="h4" sx={{fontWeight:600 , mb:1}} >
                My Prescriptions
            </Typography>

            <Typography   sx={{color:"text.secondary", mb:3}}>
                View prescriptions issued by your doctors and their medication details.
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {!error && (
                <>
                    <Paper sx={{ p: 2, mb: 3 }}>
                        <Typography color="text.secondary">
                            Total prescriptions
                        </Typography>

                        <Typography variant="h4" sx={{fontWeight:600}} >
                            {prescriptions.length}
                        </Typography>
                    </Paper>

                    {prescriptions.length === 0 ? (
                        <Alert severity="info">
                            You do not have any prescriptions yet.
                        </Alert>
                    ) : (
                        <TableContainer component={Paper}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Prescription Date</TableCell>
                                        <TableCell>Doctor</TableCell>
                                        <TableCell>Department</TableCell>
                                        <TableCell>Medications</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="right">Action</TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {prescriptions.map((prescription) => (
                                        <TableRow key={prescription.id} hover>
                                            <TableCell>
                                                {formatDate(prescription.createdAt)}
                                            </TableCell>

                                            <TableCell>
                                                Dr. {prescription.doctor.user.firstName}{" "}
                                                {prescription.doctor.user.lastName}
                                            </TableCell>

                                            <TableCell>
                                                {prescription.doctor.department.name}
                                            </TableCell>

                                            <TableCell>
                                                {prescription.items.length}
                                            </TableCell>

                                            <TableCell>
                                                <Typography
                                                sx={{ fontWeight:600}}
                                                   
                                                    color={getStatusColor(prescription.status)}
                                                >
                                                    {prescription.status}
                                                </Typography>
                                            </TableCell>

                                            <TableCell align="right">
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() =>
                                                        setSelectedPrescription(prescription)
                                                    }
                                                >
                                                    View Details
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </>
            )}

            <Dialog
                open={Boolean(selectedPrescription)}
                onClose={() => setSelectedPrescription(null)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>Prescription Details</DialogTitle>

                <DialogContent dividers>
                    {selectedPrescription && (
                        <Box>
                            <Typography sx={{fontWeight:600, mb:1}} >
                                Prescription Information
                            </Typography>

                            <Typography>
                                **Date:** {formatDate(selectedPrescription.createdAt)}
                            </Typography>

                            <Typography>
                                **Doctor:** Dr.{" "}
                                {selectedPrescription.doctor.user.firstName}{" "}
                                {selectedPrescription.doctor.user.lastName}
                            </Typography>

                            <Typography>
                                **Department:**{" "}
                                {selectedPrescription.doctor.department.name}
                            </Typography>

                            <Typography>
                                **Status:** {selectedPrescription.status}
                            </Typography>

                            <Typography sx={{mt:2, fontWeight:600}} >
                                Doctor's Notes
                            </Typography>

                            <Typography color="text.secondary">
                                {selectedPrescription.notes || "No additional notes."}
                            </Typography>

                            <Typography sx={{ mt:3, mb:1, fontWeight:600}}>
                                Prescribed Medications
                            </Typography>

                            <TableContainer component={Paper} variant="outlined">
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Medication</TableCell>
                                            <TableCell>Dosage</TableCell>
                                            <TableCell>Frequency</TableCell>
                                            <TableCell>Duration</TableCell>
                                            <TableCell>Instructions</TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {selectedPrescription.items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.medicationName}</TableCell>
                                                <TableCell>{item.dosage}</TableCell>
                                                <TableCell>{item.frequency}</TableCell>
                                                <TableCell>{item.duration}</TableCell>
                                                <TableCell>
                                                    {item.instructions || "—"}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setSelectedPrescription(null)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}