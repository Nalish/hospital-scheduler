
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
    MenuItem,
    Paper,
    Stack,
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
    createMedicalRecord,
    getDoctorMedicalRecords,
    updateMedicalRecord,
} from "../../api/medical-record.api";

import { getDoctorAppointments } from "../../api/appointment.api";

import type {
    MedicalRecord,
    CreateMedicalRecordPayload,
    UpdateMedicalRecordPayload,
} from "../../types/medical-record.types";

import type { Appointment } from "../../types/appointment.types";

interface MedicalRecordForm {
    appointmentId: string;
    symptoms: string;
    diagnosis: string;
    treatment: string;
    consultationNotes: string;
    followUpDate: string;
}

const emptyForm: MedicalRecordForm = {
    appointmentId: "",
    symptoms: "",
    diagnosis: "",
    treatment: "",
    consultationNotes: "",
    followUpDate: "",
};

const formatDate = (date: string | null | undefined) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-KE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Africa/Nairobi",
    });
};

const getPatientName = (record: MedicalRecord) => {
    const patient = record.appointment?.patient?.user;

    if (!patient) return "Patient information unavailable";

    return `${patient.firstName} ${patient.lastName}`;
};

const DoctorMedicalRecordsPage = () => {
    const [records, setRecords] = useState<MedicalRecord[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const [selectedRecord, setSelectedRecord] =
        useState<MedicalRecord | null>(null);

    const [editingRecord, setEditingRecord] =
        useState<MedicalRecord | null>(null);

    const [form, setForm] = useState<MedicalRecordForm>(emptyForm);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [medicalRecords, doctorAppointments] = await Promise.all([
                getDoctorMedicalRecords(),
                getDoctorAppointments(),
            ]);

            setRecords(medicalRecords);
            setAppointments(doctorAppointments);
        } catch (err) {
            console.error("Failed to load medical records:", err);
            setError("Unable to load medical records. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredRecords = useMemo(() => {
        const searchValue = search.toLowerCase().trim();

        if (!searchValue) return records;

        return records.filter((record) => {
            const patientName = getPatientName(record).toLowerCase();

            return (
                patientName.includes(searchValue) ||
                record.diagnosis.toLowerCase().includes(searchValue) ||
                (record.symptoms ?? "").toLowerCase().includes(searchValue)
            );
        });
    }, [records, search]);

    const availableAppointments = useMemo(() => {
        const existingAppointmentIds = new Set(
            records.map((record) => record.appointmentId)
        );

       return appointments.filter(
    (appointment) =>
        ["CONFIRMED", "COMPLETED"].includes(appointment.status) &&
        !existingAppointmentIds.has(appointment.id)
);
    }, [appointments, records]);

    const openCreateDialog = () => {
        setEditingRecord(null);
        setForm({
            ...emptyForm,
            appointmentId: availableAppointments[0]?.id ?? "",
        });
        setError("");
        setSuccess("");
        setFormOpen(true);
    };

    const openEditDialog = (record: MedicalRecord) => {
        setEditingRecord(record);

        setForm({
            appointmentId: record.appointmentId,
            symptoms: record.symptoms ?? "",
            diagnosis: record.diagnosis,
            treatment: record.treatment ?? "",
            consultationNotes: record.consultationNotes ?? "",
            followUpDate: record.followUpDate
                ? record.followUpDate.slice(0, 10)
                : "",
        });

        setError("");
        setSuccess("");
        setFormOpen(true);
    };

    const handleFormChange = (
        field: keyof MedicalRecordForm,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSave = async () => {
        if (!editingRecord && !form.appointmentId) {
            setError("Please select an appointment.");
            return;
        }

        if (!form.diagnosis.trim()) {
            setError("Diagnosis is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const followUpDate = form.followUpDate
                ? new Date(
                    `${form.followUpDate}T00:00:00+03:00`
                ).toISOString()
                : undefined;

            if (editingRecord) {
                const payload: UpdateMedicalRecordPayload = {
                    symptoms: form.symptoms.trim(),
                    diagnosis: form.diagnosis.trim(),
                    treatment: form.treatment.trim(),
                    consultationNotes: form.consultationNotes.trim(),
                    followUpDate: followUpDate ?? null,
                };

                await updateMedicalRecord(editingRecord.id, payload);
                setSuccess("Medical record updated successfully.");
            } else {
                const payload: CreateMedicalRecordPayload = {
                    appointmentId: form.appointmentId,
                    symptoms: form.symptoms.trim(),
                    diagnosis: form.diagnosis.trim(),
                    treatment: form.treatment.trim(),
                    consultationNotes: form.consultationNotes.trim(),
                    ...(followUpDate ? { followUpDate } : {}),
                };

                await createMedicalRecord(payload);
                setSuccess("Medical record created successfully.");
            }

            setFormOpen(false);
            setEditingRecord(null);
            setForm(emptyForm);

            await loadData();
        } catch (err) {
            console.error("Failed to save medical record:", err);
            setError("Unable to save the medical record. Please check your input and try again.");
        } finally {
            setSaving(false);
        }
    };

    const openDetails = (record: MedicalRecord) => {
        setSelectedRecord(record);
        setDetailsOpen(true);
    };

    return (
        <Box>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                    mb: 3,
                    justifyContent: "space-between",
                    alignItems: {
                        xs: "flex-start",
                        sm: "center",
                    },
                }}
            >
            
                <Box>
                <Typography variant="h5" sx={{fontWeight:700}} >
                        Medical Records
                    </Typography>

                    <Typography color="text.secondary">
                        View and manage patient consultation records.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    onClick={openCreateDialog}
                    disabled={availableAppointments.length === 0}
                >
                    Create Medical Record
                </Button>
            </Stack>

            {success && (
                <Alert
                    severity="success"
                    sx={{ mb: 2 }}
                    onClose={() => setSuccess("")}
                >
                    {success}
                </Alert>
            )}

            {error && !formOpen && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Paper sx={{ p: 2, mb: 3 }}>
                <Stack
                sx={{
                       alignItems:{ sm: "center" },
                    justifyContent:"space-between"
                }}
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                 
                >
                    <TextField
                        label="Search medical records"
                        placeholder="Search by patient, diagnosis or symptoms"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        size="small"
                        sx={{ width: { xs: "100%", sm: 420 } }}
                    />

                    <Typography color="text.secondary">
                        Total records: {records.length}
                    </Typography>
                </Stack>
            </Paper>

            {loading ? (
                <Box sx={{display:"flex", justifyContent:"center", py:5}} >
                    <CircularProgress />
                </Box>
            ) : filteredRecords.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: "center" }}>
                    <Typography color="text.secondary">
                        {records.length === 0
                            ? "You have not created any medical records yet."
                            : "No medical records match your search."}
                    </Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Patient</TableCell>
                                <TableCell>Diagnosis</TableCell>
                                <TableCell>Symptoms</TableCell>
                                <TableCell>Consultation Date</TableCell>
                                <TableCell>Follow-up Date</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredRecords.map((record) => (
                                <TableRow key={record.id} hover>
                                    <TableCell>
                                        {getPatientName(record)}
                                    </TableCell>

                                    <TableCell>
                                        {record.diagnosis}
                                    </TableCell>

                                    <TableCell>
                                        {record.symptoms || "Not recorded"}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(
                                            record.appointment?.startAt
                                        )}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(record.followUpDate)}
                                    </TableCell>

                                    <TableCell align="right">
                                        <Stack
                                        sx={{ justifyContent:"flex-end"}}
                                            direction="row"
                                            spacing={1}
                                           
                                        >
                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    openDetails(record)
                                                }
                                            >
                                                View
                                            </Button>

                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    openEditDialog(record)
                                                }
                                            >
                                                Edit
                                            </Button>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Create / Edit Medical Record Dialog */}
            <Dialog
                open={formOpen}
                onClose={() => !saving && setFormOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>
                    {editingRecord
                        ? "Edit Medical Record"
                        : "Create Medical Record"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">{error}</Alert>
                        )}

                        {!editingRecord && (
                            <TextField
                                select
                               label="Appointment"
                                value={form.appointmentId}
                                onChange={(event) =>
                                    handleFormChange(
                                        "appointmentId",
                                        event.target.value
                                    )
                                }
                                fullWidth
                                required
                            >
                                {availableAppointments.map((appointment) => (
                                    <MenuItem
                                        key={appointment.id}
                                        value={appointment.id}
                                    >
                                        {appointment.patient.user.firstName}{" "}
                                        {appointment.patient.user.lastName}
                                        {" — "}
                                        {formatDate(appointment.startAt)}
                                    </MenuItem>
                                ))}
                            </TextField>
                        )}

                        {!editingRecord &&
                            availableAppointments.length === 0 && (
                                <Alert severity="info">
                                   There are no confirmed or completed appointments
available for creating a medical record.
                                </Alert>
                            )}

                        <TextField
                            label="Symptoms"
                            value={form.symptoms}
                            onChange={(event) =>
                                handleFormChange("symptoms", event.target.value)
                            }
                            multiline
                            minRows={2}
                            fullWidth
                        />

                        <TextField
                            label="Diagnosis"
                            value={form.diagnosis}
                            onChange={(event) =>
                                handleFormChange("diagnosis", event.target.value)
                            }
                            multiline
                            minRows={2}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Treatment"
                            value={form.treatment}
                            onChange={(event) =>
                                handleFormChange("treatment", event.target.value)
                            }
                            multiline
                            minRows={2}
                            fullWidth
                        />

                        <TextField
                            label="Consultation Notes"
                            value={form.consultationNotes}
                            onChange={(event) =>
                                handleFormChange(
                                    "consultationNotes",
                                    event.target.value
                                )
                            }
                            multiline
                            minRows={3}
                            fullWidth
                        />

                        <TextField
                            label="Follow-up Date"
                            type="date"
                            value={form.followUpDate}
                            onChange={(event) =>
                                handleFormChange(
                                    "followUpDate",
                                    event.target.value
                                )
                            }
                            // InputLabelProps={{ shrink: true }}
                            fullWidth
                        />
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() => setFormOpen(false)}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={
                            saving ||
                            (!editingRecord &&
                                availableAppointments.length === 0)
                        }
                    >
                        {saving
                            ? "Saving..."
                            : editingRecord
                                ? "Update Record"
                                : "Create Record"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Medical Record Details Dialog */}
            <Dialog
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>Medical Record Details</DialogTitle>

                <DialogContent>
                    {selectedRecord && (
                        <Stack spacing={2} sx={{ pt: 1 }}>
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Patient
                                </Typography>
                                <Typography sx={{fontWeight:600}} >
                                    {getPatientName(selectedRecord)}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Consultation Date
                                </Typography>
                                <Typography>
                                    {formatDate(
                                        selectedRecord.appointment?.startAt
                                    )}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Symptoms
                                </Typography>
                                <Typography>
                                    {selectedRecord.symptoms || "Not recorded"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Diagnosis
                                </Typography>
                                <Typography>
                                    {selectedRecord.diagnosis}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Treatment
                                </Typography>
                                <Typography>
                                    {selectedRecord.treatment || "Not recorded"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Consultation Notes
                                </Typography>
                                <Typography>
                                    {selectedRecord.consultationNotes ||
                                        "No notes recorded"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Follow-up Date
                                </Typography>
                                <Typography>
                                    {formatDate(selectedRecord.followUpDate)}
                                </Typography>
                            </Box>
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setDetailsOpen(false)}>
                        Close
                    </Button>

                    {selectedRecord && (
                        <Button
                            variant="contained"
                            onClick={() => {
                                setDetailsOpen(false);
                                openEditDialog(selectedRecord);
                            }}
                        >
                            Edit Record
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default DoctorMedicalRecordsPage;
