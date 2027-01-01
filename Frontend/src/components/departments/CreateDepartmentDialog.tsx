
import { useState } from "react";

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

import { createDepartment } from "../../api/department.api";

interface CreateDepartmentDialogProps {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
}

function CreateDepartmentDialog({
    open,
    onClose,
    onCreated,
}: CreateDepartmentDialogProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleClose = () => {
        if (submitting) return;

        setName("");
        setDescription("");
        setError("");
        onClose();
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setError("");

        try {
            setSubmitting(true);

            await createDepartment({
                name: name.trim(),
                description: description.trim() || undefined,
            });

            setName("");
            setDescription("");

            onCreated();
            onClose();
        } catch (err: any) {
            console.error("Failed to create department:", err);

            setError(
                err.response?.data?.message ||
                "Failed to create department. Please try again."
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
                <DialogTitle>Create Department</DialogTitle>

                <DialogContent dividers>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <TextField
                        fullWidth
                        required
                        autoFocus
                        margin="normal"
                        label="Department Name"
                        placeholder="e.g. Cardiology"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        margin="normal"
                        label="Description"
                        placeholder="Enter department description"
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
                        disabled={submitting || !name.trim()}
                    >
                        {submitting ? (
                            <CircularProgress size={22} color="inherit" />
                        ) : (
                            "Create Department"
                        )}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

export default CreateDepartmentDialog;
