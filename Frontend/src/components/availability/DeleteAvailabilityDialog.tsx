
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
} from "@mui/material";

interface DeleteAvailabilityDialogProps {
    open: boolean;
    deleting: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function DeleteAvailabilityDialog({
    open,
    deleting,
    onClose,
    onConfirm,
}: DeleteAvailabilityDialogProps) {
    return (
        <Dialog
            open={open}
            onClose={deleting ? undefined : onClose}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle>Delete Availability</DialogTitle>

            <DialogContent>
                Are you sure you want to permanently delete this
                availability schedule?

                This action cannot be undone.
            </DialogContent>

            <DialogActions>
                <Button
                    onClick={onClose}
                    disabled={deleting}
                >
                    Cancel
                </Button>

                <Button
                    color="error"
                    variant="contained"
                    onClick={onConfirm}
                    disabled={deleting}
                >
                    {deleting ? "Deleting..." : "Delete"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
