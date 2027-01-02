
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
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import { getDoctors } from "../../api/doctor.api";

import {
  getDoctorAvailability,
  createAvailability,
  updateAvailability,
  updateAvailabilityStatus,
  deleteAvailability,
} from "../../api/availabilty.api";

import type { DoctorAvailability } from "../../types/availability.types";

const daysOfWeek = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

const getDayName = (day: number) =>
  daysOfWeek.find((item) => item.value === day)?.label || "Unknown";

const initialForm = {
  dayOfWeek: 1,
  startTime: "09:00",
  endTime: "17:00",
  slotDurationMinutes: 30,
};

export default function DoctorAvailabilityPage() {
  const [doctorId, setDoctorId] = useState("");
  const [availability, setAvailability] = useState<DoctorAvailability[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [selectedSchedule, setSelectedSchedule] =
    useState<DoctorAvailability | null>(null);

  const [form, setForm] = useState(initialForm);

  const loadAvailability = async () => {
    try {
      setLoading(true);
      setError("");

      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        throw new Error("Logged-in user information was not found.");
      }

      const user = JSON.parse(storedUser);

      // Find the doctor's professional profile using the login user ID.
      const doctors = await getDoctors();

      const doctor = doctors.find(
        (item) => item.userId === user.id
      );

      if (!doctor) {
        throw new Error("Your doctor profile could not be found.");
      }

      setDoctorId(doctor.id);

      const schedules = await getDoctorAvailability(doctor.id);

      setAvailability(schedules);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load your availability."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, []);

  const handleAdd = () => {
    setSelectedSchedule(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const handleEdit = (schedule: DoctorAvailability) => {
    setSelectedSchedule(schedule);

    setForm({
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      slotDurationMinutes: schedule.slotDurationMinutes,
    });

    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!form.startTime || !form.endTime) {
        setError("Please provide both consultation times.");
        return;
      }

      if (form.startTime >= form.endTime) {
        setError("End time must be later than start time.");
        return;
      }

      if (form.slotDurationMinutes <= 0) {
        setError("Slot duration must be greater than zero.");
        return;
      }

      if (selectedSchedule) {
        await updateAvailability(selectedSchedule.id, form);
        setSuccess("Availability updated successfully.");
      } else {
        await createAvailability({
          doctorId,
          ...form,
        });

        setSuccess("Availability added successfully.");
      }

      setDialogOpen(false);
      await loadAvailability();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to save availability."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (
    schedule: DoctorAvailability
  ) => {
    try {
      setError("");
      setSuccess("");

      await updateAvailabilityStatus(schedule.id, {
        isActive: !schedule.isActive,
      });

      setSuccess(
        schedule.isActive
          ? "Schedule deactivated successfully."
          : "Schedule activated successfully."
      );

      await loadAvailability();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to update schedule status."
      );
    }
  };

  const handleDelete = async () => {
    if (!selectedSchedule) return;

    try {
      setSaving(true);
      setError("");

      await deleteAvailability(selectedSchedule.id);

      setDeleteDialogOpen(false);
      setSelectedSchedule(null);

      setSuccess("Availability deleted successfully.");

      await loadAvailability();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to delete availability."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{display:"flex", justifyContent:"center" ,mt:5}} >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box
      sx={{
        display:"flex",
        justifyContent:"space-between",
        alignItems:"center",
        flexWrap:"wrap",
        gap:2,
        mb:1
        }}
      >
        <Typography variant="h4" sx={{fontWeight:600}} >
          My Availability
        </Typography>

        <Button variant="contained" onClick={handleAdd}>
          Add Schedule
        </Button>
      </Box>

      <Typography sx={{color:"text.secondary", mb:3}} >
        Manage your consultation days and working hours.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography color="text.secondary">
          Total schedules
        </Typography>

        <Typography variant="h4" sx={{fontWeight:600}} >
          {availability.length}
        </Typography>

        <Typography sx={{color:"text.secondary", mt:1}} >
          Active schedules:{" "}
          {availability.filter((item) => item.isActive).length}
        </Typography>
      </Paper>

      {availability.length === 0 ? (
        <Alert severity="info">
          You have not added any availability schedules yet.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Day</TableCell>
                <TableCell>Start Time</TableCell>
                <TableCell>End Time</TableCell>
                <TableCell>Slot Duration</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {availability.map((schedule) => (
                <TableRow key={schedule.id} hover>
                  <TableCell>
                    {getDayName(schedule.dayOfWeek)}
                  </TableCell>

                  <TableCell>{schedule.startTime}</TableCell>

                  <TableCell>{schedule.endTime}</TableCell>

                  <TableCell>
                    {schedule.slotDurationMinutes} minutes
                  </TableCell>

                  <TableCell>
                    <Typography
                      color={schedule.isActive ? "success.main" : "text.secondary"}
                      sx={{ fontWeight:600}}
                    >
                      {schedule.isActive ? "Active" : "Inactive"}
                    </Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Box sx={{display:"flex", justifyContent:"flex-end" , gap:1}} >
                      <Button
                        size="small"
                        onClick={() => handleEdit(schedule)}
                      >
                        Edit
                      </Button>

                      <Button
                        size="small"
                        color={schedule.isActive ? "warning" : "success"}
                        onClick={() => handleToggleStatus(schedule)}
                      >
                        {schedule.isActive ? "Deactivate" : "Activate"}
                      </Button>

                      <Button
                        size="small"
                        color="error"
                        onClick={() => {
                          setSelectedSchedule(schedule);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add / Edit Schedule Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => !saving && setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {selectedSchedule ? "Edit Availability" : "Add Availability"}
        </DialogTitle>

        <DialogContent dividers>
          <Box sx={{ display:"flex", flexDirection:"column" , gap:2, pt:1}}>
            <TextField
              select
              label="Day of Week"
              value={form.dayOfWeek}
              onChange={(e) =>
                setForm({
                  ...form,
                  dayOfWeek: Number(e.target.value),
                })
              }
              fullWidth
            >
              {daysOfWeek.map((day) => (
                <MenuItem key={day.value} value={day.value}>
                  {day.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              type="time"
              label="Start Time"
              value={form.startTime}
              onChange={(e) =>
                setForm({ ...form, startTime: e.target.value })
              }
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              type="time"
              label="End Time"
              value={form.endTime}
              onChange={(e) =>
                setForm({ ...form, endTime: e.target.value })
              }
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              type="number"
              label="Appointment Slot Duration (minutes)"
              value={form.slotDurationMinutes}
              onChange={(e) =>
                setForm({
                  ...form,
                  slotDurationMinutes: Number(e.target.value),
                })
              }
            //   inputProps={{ min: 1 }}
              fullWidth
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setDialogOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Schedule"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !saving && setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Availability</DialogTitle>

        <DialogContent>
          Are you sure you want to delete this availability schedule?
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={saving}
          >
            {saving ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
