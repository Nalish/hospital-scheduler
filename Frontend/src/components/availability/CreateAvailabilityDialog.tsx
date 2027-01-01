
import { useState } from "react";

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

import type { CreateAvailabilityPayload } from "../../types/availability.types";
import { createAvailability } from "../../api/availabilty.api";

interface CreateAvailabilityDialogProps {
    open: boolean;
    doctorId: string;
    onClose: () => void;
    onCreated: () => void;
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

function CreateAvailabilityDialog({
    open,
    doctorId,
    onClose,
    onCreated,
}: CreateAvailabilityDialogProps) {
    const [formData, setFormData] = useState({
        dayOfWeek: 1,
        startTime: "08:00",
        endTime: "17:00",
        slotDurationMinutes: 30,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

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
        try {
            setSaving(true);
            setError("");

            const payload: CreateAvailabilityPayload = {
                doctorId,
                ...formData,
            };

            await createAvailability(payload);

            onCreated();
            handleClose();
        } catch (err: any) {
            console.error("Failed to create availability:", err);

            setError(
        err.response?.data?.message ||
        "Double booking is not allowed. The doctor already has an overlapping schedule."
    );
        } finally {
            setSaving(false);
        }
    };

    const handleClose = () => {
        setFormData({
            dayOfWeek: 1,
            startTime: "08:00",
            endTime: "17:00",
            slotDurationMinutes: 30,
        });

        setError("");
        onClose();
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
            onClose={() => !saving && handleClose()}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>Add Doctor Availability</DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        pt: 2,
                    }}
                >
                    <FormControl fullWidth>
                        <InputLabel id="create-day-select-label">
                            Day of Week
                        </InputLabel>

                        <Select
                            labelId="create-day-select-label"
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
                <Button onClick={handleClose} disabled={saving}>
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleSubmit}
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
    );
}

export default CreateAvailabilityDialog;
