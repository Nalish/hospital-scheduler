
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    Divider,
} from "@mui/material";

import type { Appointment } from "../../types/appointment.types";

interface AppointmentDetailsDialogProps {
    open: boolean;
    appointment: Appointment | null;
    onClose: () => void;
}

const AppointmentDetailsDialog = ({
    open,
    appointment,
    onClose,
}: AppointmentDetailsDialogProps) => {
    if (!appointment) return null;

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-KE", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "Africa/Nairobi",
        });

    const formatTime = (date: string) =>
        new Date(date).toLocaleTimeString("en-KE", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            timeZone: "Africa/Nairobi",
        });

    const fullName = (firstName: string, lastName: string) =>
        `${firstName} ${lastName}`;

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Appointment Details</DialogTitle>

            <DialogContent dividers>
                <Box sx={{mb:3}} >
                    <Typography variant="subtitle2" color="text.secondary">
                        Patient
                    </Typography>
                    <Typography variant="body1">
                        {fullName(
                            appointment.patient.user.firstName,
                            appointment.patient.user.lastName
                        )}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{mb:3}}>
                    <Typography variant="subtitle2" color="text.secondary">
                        Doctor
                    </Typography>
                    <Typography variant="body1">
                        {fullName(
                            appointment.doctor.user.firstName,
                            appointment.doctor.user.lastName
                        )}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{mb:3}}>
                    <Typography variant="subtitle2" color="text.secondary">
                        Department
                    </Typography>
                    <Typography variant="body1">
                        {appointment.doctor.department.name}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{mb:3}}>
                    <Typography variant="subtitle2" color="text.secondary">
                        Appointment Date
                    </Typography>
                    <Typography variant="body1">
                        {formatDate(appointment.startAt)}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

               <Box sx={{mb:3}}>
                    <Typography variant="subtitle2" color="text.secondary">
                        Appointment Time
                    </Typography>
                    <Typography variant="body1">
                        {formatTime(appointment.startAt)} –{" "}
                        {formatTime(appointment.endAt)}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

              <Box sx={{mb:3}}>
                    <Typography variant="subtitle2" color="text.secondary">
                        Reason for Appointment
                    </Typography>
                    <Typography variant="body1">
                        {appointment.reason || "No reason provided"}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                        Status
                    </Typography>
                    <Typography variant="body1">
                        {appointment.status}
                    </Typography>
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} variant="outlined">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AppointmentDetailsDialog;
