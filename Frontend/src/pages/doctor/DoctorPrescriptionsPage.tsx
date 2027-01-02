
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
    IconButton,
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
    Add,
    DeleteOutlined,
} from "@mui/icons-material";

import {
    cancelPrescription,
    createPrescription,
    getDoctorPrescriptions,
    updatePrescription,
} from "../../api/prescription.api";

import { getDoctorMedicalRecords } from "../../api/medical-record.api";

import type {
    Prescription,
    PrescriptionItemPayload,
} from "../../types/prescription.types";

import type { MedicalRecord } from "../../types/medical-record.types";

interface MedicationForm {
    medicationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
}

interface PrescriptionForm {
    medicalRecordId: string;
    notes: string;
    items: MedicationForm[];
}

const emptyMedication: MedicationForm = {
    medicationName: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
};

const emptyForm: PrescriptionForm = {
    medicalRecordId: "",
    notes: "",
    items: [{ ...emptyMedication }],
};

const getPatientName = (record: MedicalRecord) => {
    const patient = record.appointment?.patient?.user;

    if (!patient) return "Patient information unavailable";

    return `${patient.firstName} ${patient.lastName}`;
};

const getPrescriptionPatientName = (prescription: Prescription) => {
    const patient =
        prescription.medicalRecord?.appointment?.patient?.user;

    if (!patient) return "Patient information unavailable";

    return `${patient.firstName} ${patient.lastName}`;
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

const DoctorPrescriptionsPage = () => {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const [editingPrescription, setEditingPrescription] =
        useState<Prescription | null>(null);

    const [selectedPrescription, setSelectedPrescription] =
        useState<Prescription | null>(null);

    const [form, setForm] = useState<PrescriptionForm>(emptyForm);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [doctorPrescriptions, doctorRecords] = await Promise.all([
                getDoctorPrescriptions(),
                getDoctorMedicalRecords(),
            ]);

            setPrescriptions(doctorPrescriptions);
            setMedicalRecords(doctorRecords);
        } catch (err) {
            console.error("Failed to load prescriptions:", err);
            setError("Unable to load prescriptions. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredPrescriptions = useMemo(() => {
        const searchValue = search.toLowerCase().trim();

        if (!searchValue) return prescriptions;

        return prescriptions.filter((prescription) => {
            const patientName =
                getPrescriptionPatientName(prescription).toLowerCase();

            const medicationNames = prescription.items
                .map((item) => item.medicationName)
                .join(" ")
                .toLowerCase();

            return (
                patientName.includes(searchValue) ||
                medicationNames.includes(searchValue) ||
                prescription.status.toLowerCase().includes(searchValue)
            );
        });
    }, [prescriptions, search]);

    const handleFormChange = (
        field: keyof PrescriptionForm,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleMedicationChange = (
        index: number,
        field: keyof MedicationForm,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            items: previous.items.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item
            ),
        }));
    };

    const addMedication = () => {
        setForm((previous) => ({
            ...previous,
            items: [...previous.items, { ...emptyMedication }],
        }));
    };

    const removeMedication = (index: number) => {
        setForm((previous) => ({
            ...previous,
            items: previous.items.filter(
                (_, itemIndex) => itemIndex !== index
            ),
        }));
    };

    const openCreateDialog = () => {
        setEditingPrescription(null);

        setForm({
            ...emptyForm,
            items: [{ ...emptyMedication }],
        });

        setError("");
        setSuccess("");
        setFormOpen(true);
    };

    const openEditDialog = (prescription: Prescription) => {
        setEditingPrescription(prescription);

        setForm({
            medicalRecordId: prescription.medicalRecordId,
            notes: prescription.notes ?? "",
            items: prescription.items.map((item) => ({
                medicationName: item.medicationName,
                dosage: item.dosage,
                frequency: item.frequency,
                duration: item.duration,
                instructions: item.instructions ?? "",
            })),
        });

        setError("");
        setSuccess("");
        setFormOpen(true);
    };

    const handleSave = async () => {
        if (!editingPrescription && !form.medicalRecordId) {
            setError("Please select a medical record.");
            return;
        }

        if (form.items.length === 0) {
            setError("Add at least one medication.");
            return;
        }

        const incompleteMedication = form.items.some(
            (item) =>
                !item.medicationName.trim() ||
                !item.dosage.trim() ||
                !item.frequency.trim() ||
                !item.duration.trim()
        );

        if (incompleteMedication) {
            setError(
                "Every medication requires a name, dosage, frequency and duration."
            );
            return;
        }

        try {
            setSaving(true);
            setError("");

            const items: PrescriptionItemPayload[] = form.items.map(
                (item) => ({
                    medicationName: item.medicationName.trim(),
                    dosage: item.dosage.trim(),
                    frequency: item.frequency.trim(),
                    duration: item.duration.trim(),
                    ...(item.instructions.trim()
                        ? { instructions: item.instructions.trim() }
                        : {}),
                })
            );

            if (editingPrescription) {
                await updatePrescription(editingPrescription.id, {
                    notes: form.notes.trim(),
                    items,
                });

                setSuccess("Prescription updated successfully.");
            } else {
                await createPrescription({
                    medicalRecordId: form.medicalRecordId,
                    notes: form.notes.trim(),
                    items,
                });

                setSuccess("Prescription created successfully.");
            }

            setFormOpen(false);
            setEditingPrescription(null);
            setForm(emptyForm);

            await loadData();
        } catch (err) {
            console.error("Failed to save prescription:", err);
            setError(
                "Unable to save prescription. Please check your input and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleCancelPrescription = async (prescription: Prescription) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this prescription?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await cancelPrescription(prescription.id);

            setSuccess("Prescription cancelled successfully.");

            await loadData();
        } catch (err) {
            console.error("Failed to cancel prescription:", err);
            setError("Unable to cancel prescription. Please try again.");
        }
    };

    const openDetails = (prescription: Prescription) => {
        setSelectedPrescription(prescription);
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
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        Prescriptions
                    </Typography>

                    <Typography color="text.secondary">
                        Create and manage patient prescriptions.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    onClick={openCreateDialog}
                    disabled={medicalRecords.length === 0}
                >
                    Create Prescription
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

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Paper sx={{ p: 2, mb: 3 }}>
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                        justifyContent: "space-between",
                        alignItems: { sm: "center" },
                    }}
                >
                    <TextField
                        label="Search prescriptions"
                        placeholder="Search by patient, medication or status"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        size="small"
                        sx={{ width: { xs: "100%", sm: 420 } }}
                    />

                    <Typography color="text.secondary">
                        Total prescriptions: {prescriptions.length}
                    </Typography>
                </Stack>
            </Paper>

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                    <CircularProgress />
                </Box>
            ) : filteredPrescriptions.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: "center" }}>
                    <Typography color="text.secondary">
                        {prescriptions.length === 0
                            ? "You have not created any prescriptions yet."
                            : "No prescriptions match your search."}
                    </Typography>
                </Paper>
            ) : (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Patient</TableCell>
                                <TableCell>Medications</TableCell>
                                <TableCell>Date Created</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredPrescriptions.map((prescription) => (
                                <TableRow key={prescription.id} hover>
                                    <TableCell>
                                        {getPrescriptionPatientName(prescription)}
                                    </TableCell>

                                    <TableCell>
                                        {prescription.items
                                            .map((item) => item.medicationName)
                                            .join(", ")}
                                    </TableCell>

                                    <TableCell>
                                        {formatDate(prescription.createdAt)}
                                    </TableCell>

                                    <TableCell>
                                        {prescription.status}
                                    </TableCell>

                                    <TableCell align="right">
                                        <Stack
                                            direction="row"
                                            spacing={1}
                                            sx={{ justifyContent: "flex-end" }}
                                        >
                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    openDetails(prescription)
                                                }
                                            >
                                                View
                                            </Button>

                                            {prescription.status === "ACTIVE" && (
                                                <>
                                                    <Button
                                                        size="small"
                                                        onClick={() =>
                                                            openEditDialog(
                                                                prescription
                                                            )
                                                        }
                                                    >
                                                        Edit
                                                    </Button>

                                                    <Button
                                                        size="small"
                                                        color="error"
                                                        onClick={() =>
                                                            handleCancelPrescription(
                                                                prescription
                                                            )
                                                        }
                                                    >
                                                        Cancel
                                                    </Button>
                                                </>
                                            )}
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Create / Edit Prescription Dialog */}
            <Dialog
                open={formOpen}
                onClose={() => !saving && setFormOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>
                    {editingPrescription
                        ? "Edit Prescription"
                        : "Create Prescription"}
                </DialogTitle>

                <DialogContent>
                    <Stack spacing={3} sx={{ pt: 1 }}>
                        {error && (
                            <Alert severity="error">{error}</Alert>
                        )}

                        {!editingPrescription && (
                            <TextField
                                select
                                label="Medical Record"
                                value={form.medicalRecordId}
                                onChange={(event) =>
                                    handleFormChange(
                                        "medicalRecordId",
                                        event.target.value
                                    )
                                }
                                fullWidth
                                required
                            >
                                {medicalRecords.map((record) => (
                                    <MenuItem
                                        key={record.id}
                                        value={record.id}
                                    >
                                        {getPatientName(record)}
                                        {" — "}
                                        {record.diagnosis}
                                        {" — "}
                                        {formatDate(record.createdAt)}
                                    </MenuItem>
                                ))}
                            </TextField>
                        )}

                        <TextField
                            label="Prescription Notes"
                            value={form.notes}
                            onChange={(event) =>
                                handleFormChange("notes", event.target.value)
                            }
                            multiline
                            minRows={2}
                            fullWidth
                        />

                        <Box>
                            <Stack
                                direction="row"
                                sx={{
                                    mb: 2,
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}
                            >
                                <Typography variant="h6">
                                    Medications
                                </Typography>

                                <Button
                                    startIcon={<Add />}
                                    onClick={addMedication}
                                >
                                    Add Medication
                                </Button>
                            </Stack>

                            {form.items.map((item, index) => (
                                <Paper
                                    key={index}
                                    variant="outlined"
                                    sx={{ p: 2, mb: 2 }}
                                >
                                    <Stack
                                        direction="row"
                                        sx={{
                                            mb: 2,
                                            justifyContent:"space-between",
                                            alignItems:"center"
                                        }}
                                    >
                                        <Typography sx={{fontWeight:600}} >
                                            Medication {index + 1}
                                        </Typography>

                                        <IconButton
                                            color="error"
                                            onClick={() =>
                                                removeMedication(index)
                                            }
                                            disabled={form.items.length === 1}
                                            size="small"
                                        >
                                            <DeleteOutlined />
                                        </IconButton>
                                    </Stack>

                                    <Stack spacing={2}>
                                        <TextField
                                            label="Medication Name"
                                            value={item.medicationName}
                                            onChange={(event) =>
                                                handleMedicationChange(
                                                    index,
                                                    "medicationName",
                                                    event.target.value
                                                )
                                            }
                                            required
                                            fullWidth
                                        />

                                        <Stack
                                            direction={{
                                                xs: "column",
                                                sm: "row",
                                            }}
                                            spacing={2}
                                        >
                                            <TextField
                                                label="Dosage"
                                                placeholder="e.g. 500mg"
                                                value={item.dosage}
                                                onChange={(event) =>
                                                    handleMedicationChange(
                                                        index,
                                                        "dosage",
                                                        event.target.value
                                                    )
                                                }
                                                required
                                                fullWidth
                                            />

                                            <TextField
                                                label="Frequency"
                                                placeholder="e.g. Twice daily"
                                                value={item.frequency}
                                                onChange={(event) =>
                                                    handleMedicationChange(
                                                        index,
                                                        "frequency",
                                                        event.target.value
                                                    )
                                                }
                                                required
                                                fullWidth
                                            />

                                            <TextField
                                                label="Duration"
                                                placeholder="e.g. 5 days"
                                                value={item.duration}
                                                onChange={(event) =>
                                                    handleMedicationChange(
                                                        index,
                                                        "duration",
                                                        event.target.value
                                                    )
                                                }
                                                required
                                                fullWidth
                                            />
                                        </Stack>

                                        <TextField
                                            label="Instructions"
                                            placeholder="Additional medication instructions"
                                            value={item.instructions}
                                            onChange={(event) =>
                                                handleMedicationChange(
                                                    index,
                                                    "instructions",
                                                    event.target.value
                                                )
                                            }
                                            multiline
                                            minRows={2}
                                            fullWidth
                                        />
                                    </Stack>
                                </Paper>
                            ))}
                        </Box>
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
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : editingPrescription
                                ? "Update Prescription"
                                : "Create Prescription"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Prescription Details Dialog */}
            <Dialog
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>Prescription Details</DialogTitle>

                <DialogContent>
                    {selectedPrescription && (
                        <Stack spacing={2} sx={{ pt: 1 }}>
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Patient
                                </Typography>

                                <Typography sx={{fontWeight:600}} >
                                    {getPrescriptionPatientName(
                                        selectedPrescription
                                    )}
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
                                    {selectedPrescription.medicalRecord?.diagnosis ??
                                        "Not available"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Date Created
                                </Typography>

                                <Typography>
                                    {formatDate(selectedPrescription.createdAt)}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Status
                                </Typography>

                                <Typography>
                                    {selectedPrescription.status}
                                </Typography>
                            </Box>

                            <Typography variant="h6">
                                Prescribed Medications
                            </Typography>

                            {selectedPrescription.items.map((item) => (
                                <Paper
                                    key={item.id}
                                    variant="outlined"
                                    sx={{ p: 2 }}
                                >
                                    <Typography sx={{fontWeight:600}} >
                                        {item.medicationName}
                                    </Typography>

                                    <Typography>
                                        Dosage: {item.dosage}
                                    </Typography>

                                    <Typography>
                                        Frequency: {item.frequency}
                                    </Typography>

                                    <Typography>
                                        Duration: {item.duration}
                                    </Typography>

                                    <Typography>
                                        Instructions:{" "}
                                        {item.instructions || "None"}
                                    </Typography>
                                </Paper>
                            ))}

                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Prescription Notes
                                </Typography>

                                <Typography>
                                    {selectedPrescription.notes || "No notes"}
                                </Typography>
                            </Box>
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setDetailsOpen(false)}>
                        Close
                    </Button>

                    {selectedPrescription?.status === "ACTIVE" && (
                        <Button
                            variant="contained"
                            onClick={() => {
                                setDetailsOpen(false);
                                openEditDialog(selectedPrescription);
                            }}
                        >
                            Edit Prescription
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default DoctorPrescriptionsPage;
