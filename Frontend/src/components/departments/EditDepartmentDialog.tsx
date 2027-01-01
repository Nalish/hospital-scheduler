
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
    TextField,
} from "@mui/material";

import { updateDepartment } from "../../api/department.api";
import type { Department } from "../../types/department.types";

interface EditDepartmentDialogProps {
    open: boolean;
    department: Department | null;
    onClose: () => void;
    onUpdated: (department: Department) => void;
}

function EditDepartmentDialog({
    open,
    department,
    onClose,
    onUpdated,
}: EditDepartmentDialogProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (department) {
            setName(department.name);
            setDescription(department.description || "");
            setError("");
        }
    }, [department]);

    const handleClose = () => {
        if (submitting) return;
        setError("");
        onClose();
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setError("");

        if (!department) return;

        try {
            setSubmitting(true);

            const updatedDepartment = await updateDepartment(
                department.id,
                {
                    name: name.trim(),
                    description: description.trim() || undefined,
                }
            );

            onUpdated(updatedDepartment);
            onClose();
        } catch (err: any) {
            console.error("Failed to update department:", err);

            setError(
                err.response?.data?.message ||
                "Failed to update department. Please try again."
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
            maxWidth="sm"
        >
            <Box component="form" onSubmit={handleSubmit}>
                <DialogTitle>Edit Department</DialogTitle>

                <DialogContent dividers>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <TextField
                        fullWidth
                        required
                        margin="normal"
                        label="Department Name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        margin="normal"
                        label="Description"
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                    />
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
                        type="submit"
                        variant="contained"
                        disabled={submitting || !name.trim() || !department}
                    >
                        {submitting ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : (
                            "Save Changes"
                        )}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default EditDepartmentDialog;
