
import { useEffect, useState } from "react";
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    TextField,
} from "@mui/material";

import type { Department } from "../../types/department.types";
import type { CreateDoctorPayload } from "../../types/doctor.types";
import { createDoctor } from "../../api/doctor.api";

interface CreateDoctorDialogProps {
    open: boolean;
    departments: Department[];
    onClose: () => void;
    onCreated: () => void;
}

function CreateDoctorDialog({
    open,
    departments,
    onClose,
    onCreated,
}: CreateDoctorDialogProps) {
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        departmentId: "",
        specialization: "",
        licenseNumber: "",
        consultationFee: "",
        bio: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setForm({
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                password: "",
                departmentId: "",
                specialization: "",
                licenseNumber: "",
                consultationFee: "",
                bio: "",
            });
            setError("");
        }
    }, [open]);

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async () => {
        setError("");

        if (
            !form.firstName.trim() ||
            !form.lastName.trim() ||
            !form.email.trim() ||
            !form.password ||
            !form.departmentId ||
            !form.specialization.trim() ||
            !form.licenseNumber.trim()
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        const payload: CreateDoctorPayload = {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            password: form.password,
            departmentId: form.departmentId,
            specialization: form.specialization.trim(),
            licenseNumber: form.licenseNumber.trim(),
            ...(form.phone.trim() && { phone: form.phone.trim() }),
            ...(form.consultationFee !== "" && {
                consultationFee: Number(form.consultationFee),
            }),
            ...(form.bio.trim() && { bio: form.bio.trim() }),
        };

        if (
            form.consultationFee !== "" &&
            (!Number.isFinite(Number(form.consultationFee)) ||
                Number(form.consultationFee) < 0)
        ) {
            setError("Enter a valid consultation fee.");
            return;
        }

        try {
            setLoading(true);
            await createDoctor(payload);
            onCreated();
            onClose();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to register doctor. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
            <DialogTitle>Register Doctor</DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mt: 1, mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <TextField
                    label="First Name"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                />

                <TextField
                    label="Last Name"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                />

                <TextField
                    label="Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                />

                <TextField
                    label="Phone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />

                <TextField
                    label="Temporary Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                />

                <FormControl fullWidth margin="normal" required>
                    <InputLabel>Department</InputLabel>
                    <TextField
                        select
                        name="departmentId"
                        value={form.departmentId}
                        onChange={handleChange}
                        label="Department"
                    >
                        {departments
                            .filter((department) => department.isActive)
                            .map((department) => (
                                <MenuItem key={department.id} value={department.id}>
                                    {department.name}
                                </MenuItem>
                            ))}
                    </TextField>
                </FormControl>

                <TextField
                    label="Specialization"
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                />

                <TextField
                    label="License Number"
                    name="licenseNumber"
                    value={form.licenseNumber}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                />

                <TextField
                    label="Consultation Fee (KES)"
                    name="consultationFee"
                    type="number"
                    value={form.consultationFee}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    
                />

                <TextField
                    label="Professional Bio"
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    fullWidth
                    multiline
                    rows={3}
                    margin="normal"
                />
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading ? "Registering..." : "Register Doctor"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default CreateDoctorDialog;
