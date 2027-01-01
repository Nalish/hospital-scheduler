
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";

import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    TextField,
} from "@mui/material";

import type { Doctor, UpdateDoctorPayload } from "../../types/doctor.types";
import type { Department } from "../../types/department.types";
import { updateDoctor } from "../../api/doctor.api";

interface EditDoctorDialogProps {
    open: boolean;
    doctor: Doctor | null;
    departments: Department[];
    onClose: () => void;
    onUpdated: () => void;
}

function EditDoctorDialog({
    open,
    doctor,
    departments,
    onClose,
    onUpdated,
}: EditDoctorDialogProps) {
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        departmentId: "",
        specialization: "",
        licenseNumber: "",
        consultationFee: "",
        bio: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (open && doctor) {
            setForm({
                firstName: doctor.user.firstName,
                lastName: doctor.user.lastName,
                phone: doctor.user.phone || "",
                departmentId: doctor.departmentId,
                specialization: doctor.specialization,
                licenseNumber: doctor.licenseNumber,
                consultationFee:
                    doctor.consultationFee !== null
                        ? String(doctor.consultationFee)
                        : "",
                bio: doctor.bio || "",
            });

            setError("");
        }
    }, [open, doctor]);

    const handleChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async () => {
        if (!doctor) return;

        setError("");

        if (
            !form.firstName.trim() ||
            !form.lastName.trim() ||
            !form.departmentId ||
            !form.specialization.trim() ||
            !form.licenseNumber.trim()
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (
            form.consultationFee !== "" &&
            (!Number.isFinite(Number(form.consultationFee)) ||
                Number(form.consultationFee) < 0)
        ) {
            setError("Enter a valid consultation fee.");
            return;
        }

        const payload: UpdateDoctorPayload = {
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            phone: form.phone.trim(),
            departmentId: form.departmentId,
            specialization: form.specialization.trim(),
            licenseNumber: form.licenseNumber.trim(),
            consultationFee:
                form.consultationFee === ""
                    ? undefined
                    : Number(form.consultationFee),
            bio: form.bio.trim(),
        };

        try {
            setLoading(true);

            await updateDoctor(doctor.id, payload);

            onUpdated();
            onClose();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to update doctor details. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>Edit Doctor Details</DialogTitle>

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
                    value={doctor?.user.email || ""}
                    fullWidth
                    margin="normal"
                    disabled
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
                    select
                    label="Department"
                    name="departmentId"
                    value={form.departmentId}
                    onChange={handleChange}
                    fullWidth
                    required
                    margin="normal"
                >
                    {departments
                        .filter(
                            (department) =>
                                department.isActive ||
                                department.id === form.departmentId
                        )
                        .map((department) => (
                            <MenuItem
                                key={department.id}
                                value={department.id}
                            >
                                {department.name}
                            </MenuItem>
                        ))}
                </TextField>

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
                    disabled={loading || !doctor}
                >
                    {loading ? "Saving..." : "Save Changes"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default EditDoctorDialog;
