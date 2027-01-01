
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from "@mui/material";

import type {
    DoctorAvailability,
    UpdateAvailabilityPayload,
} from "../../types/availability.types";

import { updateAvailability } from "../../api/availabilty.api";

interface EditAvailabilityDialogProps {
    open: boolean;
    schedule: DoctorAvailability | null;
    onClose: () => void;
    onUpdated: () => void | Promise<void>;
}

const daysOfWeek = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

function EditAvailabilityDialog({
    open,
    schedule,
    onClose,
    onUpdated,
}: EditAvailabilityDialogProps) {
    const [formData, setFormData] = useState({
        dayOfWeek: 1,
        startTime: "08:00",
        endTime: "17:00",
        slotDurationMinutes: 30,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Populate the form when a schedule is selected
    useEffect(() => {
        if (schedule) {
            setFormData({
                dayOfWeek: schedule.dayOfWeek,
                startTime: schedule.startTime,
                endTime: schedule.endTime,
                slotDurationMinutes: schedule.slotDurationMinutes,
            });
        }
    }, [schedule]);

    const handleChange = (
        field: string,
        value: string | number
    ) => {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async () => {
        if (!schedule) return;

        try {
            setSaving(true);
            setError("");

            const payload: UpdateAvailabilityPayload = {
                dayOfWeek: formData.dayOfWeek,
                startTime: formData.startTime,
                endTime: formData.endTime,
                slotDurationMinutes: formData.slotDurationMinutes,
            };

            await updateAvailability(schedule.id, payload);

            await onUpdated();
            onClose();
        } catch (err: any) {
            console.error("Failed to update availability:", err);

           setError(
        err.response?.data?.message ||
        "Double booking is not allowed. The doctor already has an overlapping schedule."
    );
        } finally {
            setSaving(false);
        }
    };

    const calculateWorkingDuration = () => {
    if (!formData.startTime || !formData.endTime) {
        return "0 hours";
    }

    const [startHours, startMinutes] = formData.startTime
        .split(":")
        .map(Number);

    const [endHours, endMinutes] = formData.endTime
        .split(":")
        .map(Number);

    const start = startHours * 60 + startMinutes;
    const end = endHours * 60 + endMinutes;

    const difference = end - start;

    if (difference <= 0) {
        return "Invalid time range";
    }

    const hours = Math.floor(difference / 60);
    const minutes = difference % 60;

    return `${hours} hours ${minutes} minutes`;
};

    return (
        <Dialog
            open={open}
            onClose={() => !saving && onClose()}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>Edit Doctor Availability</DialogTitle>

            <DialogContent>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        pt: 2,
                    }}
                >
                    {error && (
                        <Alert severity="error">
                            {error}
                        </Alert>
                    )}

                    <FormControl fullWidth>
                        <InputLabel id="edit-day-select-label">
                            Day of Week
                        </InputLabel>

                        <Select
                            labelId="edit-day-select-label"
                            value={formData.dayOfWeek}
                            label="Day of Week"
                            onChange={(event) =>
                                handleChange(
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
                            handleChange("startTime", event.target.value)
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
                            handleChange("endTime", event.target.value)
                        }
                        fullWidth
                        slotProps={{
                            inputLabel: { shrink: true },
                        }}
                    />

                  <TextField
    label="Total Working Hours"
    value={calculateWorkingDuration()}
    fullWidth
    slotProps={{
        input: {
            readOnly: true,
        },
    }}
/>
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
                <Button
                    onClick={onClose}
                    disabled={saving}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={
                        saving ||
                        !formData.startTime ||
                        !formData.endTime ||
                        formData.endTime <= formData.startTime ||
                        formData.slotDurationMinutes <= 0
                    }
                >
                    {saving ? "Saving..." : "Save Changes"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default EditAvailabilityDialog;
