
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

import type { Doctor } from "../../types/doctor.types";
import type {
    DoctorAvailability,
   
} from "../../types/availability.types";
import CreateAvailabilityDialog from "../../components/availability/CreateAvailabilityDialog";
import DeleteAvailabilityDialog from "../../components/availability/DeleteAvailabilityDialog";
import EditAvailabilityDialog from "../../components/availability/EditAvailabityDialog";
import {
    getDoctorAvailability,
    createAvailability,
    deleteAvailability
  
} from "../../api/availabilty.api";
import { getDoctors } from "../../api/doctor.api";
const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

function AvailabilityPage() {
const [doctors, setDoctors] = useState<Doctor[]>([]);
const [selectedDoctorId, setSelectedDoctorId] = useState("");
const [availability, setAvailability] = useState<DoctorAvailability[]>([]);

const [loadingDoctors, setLoadingDoctors] = useState(true);
const [loadingAvailability, setLoadingAvailability] = useState(false);

const [error, setError] = useState("");
const [success, setSuccess] = useState("");

const [openCreateDialog, setOpenCreateDialog] = useState(false);
const [openEditDialog, setOpenEditDialog] = useState(false);

const [selectedSchedule, setSelectedSchedule] =useState<DoctorAvailability | null>(null);

const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
const [deleting, setDeleting] = useState(false);

const [saving, setSaving] = useState(false);

const [formData, setFormData] = useState({
    dayOfWeek: 1,
    startTime: "08:00",
    endTime: "17:00",
    slotDurationMinutes: 30,
});

    // Load doctors
useEffect(() => {
    const fetchDoctors = async () => {
        try {
            setLoadingDoctors(true);

            const data = await getDoctors();

            const activeDoctors = data.filter(
                (doctor) => doctor.user.isActive
            );

            setDoctors(activeDoctors);
        } catch (err: any) {
            console.error("Failed to load doctors:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load doctors. Please try again."
            );
        } finally {
            setLoadingDoctors(false);
        }
    };

    fetchDoctors();
}, []);

const fetchAvailability = async () => {
    if (!selectedDoctorId) {
        setAvailability([]);
        return;
    }

    try {
        setLoadingAvailability(true);
        setError("");

        const data = await getDoctorAvailability(selectedDoctorId);
        setAvailability(data);
    } catch (err: any) {
        console.error("Failed to load doctor availability:", err);

        setError(
            err.response?.data?.message ||
            "Failed to load doctor availability. Please try again."
        );
    } finally {
        setLoadingAvailability(false);
    }
};

useEffect(() => {
    fetchAvailability();
}, [selectedDoctorId]);

const handleDeleteAvailability = async () => {
    if (!selectedSchedule) return;

    try {
        setDeleting(true);
        setError("");
        setSuccess("");

        await deleteAvailability(selectedSchedule.id);

        setSuccess("Doctor availability deleted successfully.");

        setOpenDeleteDialog(false);
        setSelectedSchedule(null);

        await fetchAvailability();
    } catch (err: any) {
        console.error("Failed to delete availability:", err);

        setError(
            err.response?.data?.message ||
            "Failed to delete doctor availability."
        );
    } finally {
        setDeleting(false);
    }
};

    // Open edit dialog with existing schedule details
const handleOpenEditDialog = (schedule: DoctorAvailability) => {
    setSelectedSchedule(schedule);

    setFormData({
        dayOfWeek: schedule.dayOfWeek,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        slotDurationMinutes: schedule.slotDurationMinutes,
    });

    setOpenEditDialog(true);
};

// Update existing availability


    // Load availability when selected doctor changes
    useEffect(() => {
        if (!selectedDoctorId) {
            setAvailability([]);
            return;
        }

        const fetchAvailability = async () => {
            try {
                setLoadingAvailability(true);
                setError("");

                const data = await getDoctorAvailability(selectedDoctorId);
                setAvailability(data);
            } catch (err: any) {
                console.error("Failed to load doctor availability:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load doctor availability. Please try again."
                );
            } finally {
                setLoadingAvailability(false);
            }
        };

        fetchAvailability();
    }, [selectedDoctorId]);

    // Update form fields
    const handleFormChange = (
        field: string,
        value: string | number
    ) => {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    // Create availability
    const handleCreateAvailability = async () => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await createAvailability({
                doctorId: selectedDoctorId,
                dayOfWeek: formData.dayOfWeek,
                startTime: formData.startTime,
                endTime: formData.endTime,
                slotDurationMinutes: formData.slotDurationMinutes,
            });

            // Refresh the doctor's schedule
            const updatedAvailability =
                await getDoctorAvailability(selectedDoctorId);

            setAvailability(updatedAvailability);

            setSuccess("Doctor availability created successfully.");

            setOpenCreateDialog(false);

            setFormData({
                dayOfWeek: 1,
                startTime: "08:00",
                endTime: "17:00",
                slotDurationMinutes: 30,
            });
        } catch (err: any) {
            console.error("Failed to create availability:", err);

            setError(
                err.response?.data?.message ||
                "Failed to create availability. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };
const calculateWorkingDuration = (
    startTime: string,
    endTime: string
) => {
    const [startHours, startMinutes] = startTime.split(":").map(Number);
    const [endHours, endMinutes] = endTime.split(":").map(Number);

    const difference =
        (endHours * 60 + endMinutes) -
        (startHours * 60 + startMinutes);

    if (difference <= 0) return "Invalid time range";

    const hours = Math.floor(difference / 60);
    const minutes = difference % 60;

    return `${hours}h ${minutes}m`;
};
    return (
        <Box>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    Doctor Availability
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    View and manage doctors' working schedules.
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert
                    severity="success"
                    sx={{ mb: 2 }}
                    onClose={() => setSuccess("")}
                >
                    {success}
                </Alert>
            )}

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Select Doctor
                </Typography>

                {loadingDoctors ? (
                    <CircularProgress size={25} />
                ) : (
                    <FormControl fullWidth sx={{ maxWidth: 450 }}>
                        <InputLabel id="doctor-select-label">
                            Doctor
                        </InputLabel>

                        <Select
                            labelId="doctor-select-label"
                            value={selectedDoctorId}
                            label="Doctor"
                            onChange={(event) => {
                                setSelectedDoctorId(event.target.value);
                                setSuccess("");
                            }}
                        >
                            {doctors.map((doctor) => (
                                <MenuItem key={doctor.id} value={doctor.id}>
                                    Dr. {doctor.user.firstName}{" "}
                                    {doctor.user.lastName} —{" "}
                                    {doctor.specialization}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
            </Paper>

            {selectedDoctorId && (
                <Paper sx={{ p: 3 }}>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 2,
                        }}
                    >
                        <Typography variant="h6">
                            Working Schedule
                        </Typography>

                        <Button
                            variant="contained"
                            onClick={() => setOpenCreateDialog(true)}
                        >
                            Add Availability
                        </Button>
                    </Box>

                    {loadingAvailability ? (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                py: 5,
                            }}
                        >
                            <CircularProgress />
                        </Box>
                    ) : availability.length === 0 ? (
                        <Typography color="text.secondary" sx={{ py: 3 }}>
                            No availability schedules have been added for this
                            doctor yet.
                        </Typography>
                    ) : (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Day</TableCell>
                                        <TableCell>Start Time</TableCell>
                                        <TableCell>End Time</TableCell>
                                        <TableCell>Working Hours</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="center">Actions</TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {availability.map((schedule) => (
                                        <TableRow key={schedule.id}>
                                            <TableCell>
                                                {daysOfWeek[schedule.dayOfWeek]}
                                            </TableCell>

                                            <TableCell>
                                                {schedule.startTime}
                                            </TableCell>

                                            <TableCell>
                                                {schedule.endTime}
                                            </TableCell>

                                         <TableCell>
    {calculateWorkingDuration(
        schedule.startTime,
        schedule.endTime
    )}
</TableCell>

                                            <TableCell>
                                                <Typography
                                                    color={
                                                        schedule.isActive
                                                            ? "success.main"
                                                            : "error.main"
                                                    }
                                                    sx={{ fontWeight: 500 }}
                                                >
                                                    {schedule.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
    <Button
        variant="outlined"
        size="small"
        onClick={() => handleOpenEditDialog(schedule)}
    >
        Edit
    </Button>
   <Button
    variant="outlined"
    color="error"
    size="small"
    onClick={() => {
        setSelectedSchedule(schedule);
        setOpenDeleteDialog(true);
    }}
>
    Delete
</Button> 
</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>
            )}

            {/* Create Availability Dialog */}
            <Dialog
                open={openCreateDialog}
                onClose={() => !saving && setOpenCreateDialog(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Add Doctor Availability</DialogTitle>

                <DialogContent>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}>
                        <FormControl fullWidth>
                            <InputLabel id="day-select-label">
                                Day of Week
                            </InputLabel>

                            <Select
                                labelId="day-select-label"
                                value={formData.dayOfWeek}
                                label="Day of Week"
                                onChange={(event) =>
                                    handleFormChange(
                                        "dayOfWeek",
                                        Number(event.target.value)
                                    )
                                }
                            >
                                {daysOfWeek.map((day, index) => (
                                    <MenuItem key={day} value={index}>
                                        {day}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField
                            label="Start Time"
                            type="time"
                            value={formData.startTime}
                            onChange={(event) =>
                                handleFormChange("startTime", event.target.value)
                            }
                            fullWidth
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                        />

                        <TextField
                            label="End Time"
                            type="time"
                            value={formData.endTime}
                            onChange={(event) =>
                                handleFormChange("endTime", event.target.value)
                            }
                            fullWidth
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                        />

                        <TextField
                            label="Slot Duration (minutes)"
                            type="number"
                            value={formData.slotDurationMinutes}
                            onChange={(event) =>
                                handleFormChange(
                                    "slotDurationMinutes",
                                    Number(event.target.value)
                                )
                            }

                            fullWidth
                        />
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() => setOpenCreateDialog(false)}
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleCreateAvailability}
                        disabled={
                            saving ||
                            !formData.startTime ||
                            !formData.endTime ||
                            formData.slotDurationMinutes <= 0 ||
                            formData.endTime <= formData.startTime
                        }
                    >
                        {saving ? "Saving..." : "Save Availability"}
                    </Button>
                </DialogActions>
            </Dialog>
            <CreateAvailabilityDialog
    open={openCreateDialog}
    doctorId={selectedDoctorId}
    onClose={() => setOpenCreateDialog(false)}
    onCreated={fetchAvailability}
/>

<EditAvailabilityDialog
    open={openEditDialog}
    schedule={selectedSchedule}
    onClose={() => {
        setOpenEditDialog(false);
        setSelectedSchedule(null);
    }}
    onUpdated={fetchAvailability}
/>
<DeleteAvailabilityDialog
    open={openDeleteDialog}
    deleting={deleting}
    onClose={() => {
        setOpenDeleteDialog(false);
        setSelectedSchedule(null);
    }}
    onConfirm={handleDeleteAvailability}
/>

        </Box>
    );
}

export default AvailabilityPage;
