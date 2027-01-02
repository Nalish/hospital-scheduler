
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

import { getPatientMedicalRecords } from "../../api/medical-record.api";
import type { MedicalRecord } from "../../types/medical-record.types";

function PatientMedicalRecordsPage() {
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [selectedRecord, setSelectedRecord] =
        useState<MedicalRecord | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadRecords = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getPatientMedicalRecords();
                setRecords(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load medical records."
                );
            } finally {
                setLoading(false);
            }
        };

        loadRecords();
    }, []);

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat("en-KE", {
            dateStyle: "medium",
            timeZone: "Africa/Nairobi",
        }).format(new Date(date));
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
                    My Medical Records
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    View your medical history, diagnoses and treatment information.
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
                <Typography color="text.secondary" variant="body2">
                    Total Medical Records
                </Typography>

                <Typography variant="h4" sx={{ mt: 1, fontWeight: 700 }}>
                    {records.length}
                </Typography>
            </Paper>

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
                            <TableCell><strong>Date</strong></TableCell>
                            <TableCell><strong>Doctor</strong></TableCell>
                            <TableCell><strong>Department</strong></TableCell>
                            <TableCell><strong>Diagnosis</strong></TableCell>
                            <TableCell><strong>Action</strong></TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {records.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                                    No medical records are available yet.
                                </TableCell>
                            </TableRow>
                        ) : (
                            records.map((record) => (
                                <TableRow key={record.id} hover>
                                    <TableCell>
                                        {formatDate(record.createdAt)}
                                    </TableCell>

                                    <TableCell>
                                        {record.doctor
                                            ? `Dr. ${record.doctor.user.firstName} ${record.doctor.user.lastName}`
                                            : "Not available"}
                                    </TableCell>

                                    <TableCell>
                                        {record.doctor?.department?.name || "Not specified"}
                                    </TableCell>

                                    <TableCell>
                                        {record.diagnosis}
                                    </TableCell>

                                    <TableCell>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => setSelectedRecord(record)}
                                        >
                                            View Details
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog
                open={Boolean(selectedRecord)}
                onClose={() => setSelectedRecord(null)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Medical Record Details</DialogTitle>

                <DialogContent dividers>
                    {selectedRecord && (
                        <Box sx={{ display: "grid", gap: 2 }}>
                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Date Recorded
                                </Typography>
                                <Typography sx={{fontWeight:600}}>
                                    {formatDate(selectedRecord.createdAt)}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Doctor
                                </Typography>
                                <Typography sx={{fontWeight:600}}>
                                    {selectedRecord.doctor
                                        ? `Dr. ${selectedRecord.doctor.user.firstName} ${selectedRecord.doctor.user.lastName}`
                                        : "Not available"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Symptoms
                                </Typography>
                                <Typography>
                                    {selectedRecord.symptoms || "Not recorded"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Diagnosis
                                </Typography>
                                <Typography>
                                    {selectedRecord.diagnosis}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Treatment
                                </Typography>
                                <Typography>
                                    {selectedRecord.treatment || "Not recorded"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Consultation Notes
                                </Typography>
                                <Typography>
                                    {selectedRecord.consultationNotes || "No additional notes"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography color="text.secondary" variant="body2">
                                    Follow-up Date
                                </Typography>
                                <Typography>
                                    {selectedRecord.followUpDate
                                        ? formatDate(selectedRecord.followUpDate)
                                        : "Not scheduled"}
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setSelectedRecord(null)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default PatientMedicalRecordsPage;
