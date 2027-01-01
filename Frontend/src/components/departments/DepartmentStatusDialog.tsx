
import { useState } from "react";

import {
    Alert,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";

import {
    activateDepartment,
    deactivateDepartment,
} from "../../api/department.api";

import type { Department } from "../../types/department.types";

interface DepartmentStatusDialogProps {
    open: boolean;
    department: Department | null;
    onClose: () => void;
    onUpdated: (department: Department) => void;
}

function DepartmentStatusDialog({
    open,
    department,
    onClose,
    onUpdated,
}: DepartmentStatusDialogProps) {
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (!department) return null;

    const isActive = department.isActive;

    const handleClose = () => {
        if (submitting) return;
        setError("");
        onClose();
    };

    const handleStatusChange = async () => {
        setError("");

        try {
            setSubmitting(true);

            const updatedDepartment = isActive
                ? await deactivateDepartment(department.id)
                : await activateDepartment(department.id);

            onUpdated(updatedDepartment);
            onClose();
        } catch (err: any) {
            console.error("Failed to update department status:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update department status. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="xs"
        >
            <DialogTitle>
                {isActive ? "Deactivate Department" : "Activate Department"}
            </DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Typography>
                    Are you sure you want to{" "}
                    {isActive ? "deactivate" : "activate"}{" "}
                    <strong>{department.name}</strong>?
                </Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 2 }}
                >
                    {isActive
                        ? "This department will no longer be available for new doctor assignments."
                        : "This department will become available for use again."}
                </Typography>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button
                    onClick={handleClose}
                    disabled={submitting}
                    color="inherit"
                >
                    Cancel
                </Button>

                <Button
                    onClick={handleStatusChange}
                    disabled={submitting}
                    variant="contained"
                    color={isActive ? "error" : "success"}
                >
                    {submitting ? (
                        <CircularProgress size={22} color="inherit" />
                    ) : isActive ? (
                        "Deactivate"
                    ) : (
                        "Activate"
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default DepartmentStatusDialog;
