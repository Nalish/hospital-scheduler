
import { useState } from "react";
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";

import type { Doctor } from "../../types/doctor.types";
import { updateDoctorStatus } from "../../api/doctor.api";

interface DoctorStatusDialogProps {
    open: boolean;
    doctor: Doctor | null;
    onClose: () => void;
    onUpdated: () => void;
}

function DoctorStatusDialog({
    open,
    doctor,
    onClose,
    onUpdated,
}: DoctorStatusDialogProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!doctor) return null;

    const isCurrentlyActive = doctor.user.isActive;
    const newStatus = !isCurrentlyActive;

    const handleSubmit = async () => {
        setError("");

        try {
            setLoading(true);

            await updateDoctorStatus(doctor.id, {
                isActive: newStatus,
            });

            onUpdated();
            onClose();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Failed to update doctor account status."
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
            maxWidth="xs"
        >
            <DialogTitle>
                {newStatus ? "Activate Doctor" : "Deactivate Doctor"}
            </DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Typography>
                    Are you sure you want to{" "}
                    {newStatus ? "activate" : "deactivate"} Dr.{" "}
                    {doctor.user.firstName} {doctor.user.lastName}?
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {newStatus
                        ? "The doctor will be able to access their account again."
                        : "The doctor will no longer be able to access their account."}
                </Typography>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    color={newStatus ? "success" : "error"}
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading
                        ? "Updating..."
                        : newStatus
                            ? "Activate"
                            : "Deactivate"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default DoctorStatusDialog;
