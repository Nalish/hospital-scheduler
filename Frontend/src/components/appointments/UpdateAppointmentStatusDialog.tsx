
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from "@mui/material";

import type { AppointmentStatus } from "../../types/appointment.types";

interface UpdateAppointmentStatusDialogProps {
    open: boolean;
    status: AppointmentStatus | null;
    loading: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const UpdateAppointmentStatusDialog = ({
    open,
    status,
    loading,
    onClose,
    onConfirm,
}: UpdateAppointmentStatusDialogProps) => {
    if (!status) return null;

    const actionLabels: Record<string, string> = {
        CONFIRMED: "confirm",
        REJECTED: "reject",
        CANCELLED: "cancel",
        COMPLETED: "mark as completed",
    };

    const action = actionLabels[status] || "update";

    return (
        <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Confirm Status Change</DialogTitle>

            <DialogContent>
                <Typography>
                    Are you sure you want to {action} this appointment?
                </Typography>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    Back
                </Button>

                <Button
                    onClick={onConfirm}
                    variant="contained"
                    color={status === "REJECTED" || status === "CANCELLED" ? "error" : "primary"}
                    disabled={loading}
                >
                    {loading ? "Updating..." : "Confirm"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default UpdateAppointmentStatusDialog;
