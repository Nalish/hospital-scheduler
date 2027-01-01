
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
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@mui/material";

import type { SelectChangeEvent } from "@mui/material";

import { createUser } from "../../api/user.api";
import { getDepartments } from "../../api/department.api";

import type { Department } from "../../types/department.types";
import type { UserRole } from "../../types/user.types";

interface CreateUserDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  departmentId: string;
  specialization: string;
  licenseNumber: string;
  consultationFee: string;
  bio: string;
}

const initialFormData: FormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  role: "PATIENT",
  dateOfBirth: "",
  address: "",
  emergencyContact: "",
  departmentId: "",
  specialization: "",
  licenseNumber: "",
  consultationFee: "",
  bio: ""
};

export default function CreateUserDialog({
  open,
  onClose,
  onCreated
}: CreateUserDialogProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && formData.role === "DOCTOR") {
      loadDepartments();
    }
  }, [open, formData.role]);

  const loadDepartments = async () => {
    try {
      setLoadingDepartments(true);
      setError("");

      const result = await getDepartments();

      setDepartments(result.filter((department) => department.isActive));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load departments"
      );
    } finally {
      setLoadingDepartments(false);
    }
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleRoleChange = (event: SelectChangeEvent<UserRole>) => {
    setFormData((previous) => ({
      ...previous,
      role: event.target.value as UserRole,
      departmentId: ""
    }));

    setError("");
  };

  const handleClose = () => {
    if (submitting) return;

    setFormData(initialFormData);
    setError("");
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      const commonFields = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
        password: formData.password
      };

      if (formData.role === "PATIENT") {
        await createUser({
          ...commonFields,
          role: "PATIENT",
          dateOfBirth: formData.dateOfBirth || undefined,
          address: formData.address.trim() || undefined,
          emergencyContact:
            formData.emergencyContact.trim() || undefined
        });
      } else if (formData.role === "DOCTOR") {
        await createUser({
          ...commonFields,
          role: "DOCTOR",
          departmentId: formData.departmentId,
          specialization: formData.specialization.trim(),
          licenseNumber: formData.licenseNumber.trim(),
          consultationFee: formData.consultationFee
            ? Number(formData.consultationFee)
            : undefined,
          bio: formData.bio.trim() || undefined
        });
      } else {
        await createUser({
          ...commonFields,
          role: "ADMIN"
        });
      }

      setFormData(initialFormData);
      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create user"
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
        <DialogTitle>Create New User</DialogTitle>

        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Enter the account details below.
          </Typography>

          <FormControl fullWidth margin="normal">
            <InputLabel>User Role</InputLabel>
            <Select
              value={formData.role}
              label="User Role"
              onChange={handleRoleChange}
            >
              <MenuItem value="PATIENT">Patient</MenuItem>
              <MenuItem value="DOCTOR">Doctor</MenuItem>
              <MenuItem value="ADMIN">Administrator</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            required
            margin="normal"
            label="First Name"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            required
            margin="normal"
            label="Last Name"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            required
            type="email"
            margin="normal"
            label="Email Address"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            margin="normal"
            label="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />

          <TextField
            fullWidth
            required
            type="password"
            margin="normal"
            label="Temporary Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            helperText="Must contain at least 8 characters."
          />

          {formData.role === "PATIENT" && (
            <>
              <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>
                Patient Information
              </Typography>

              <TextField
                fullWidth
                type="date"
                margin="normal"
                label="Date of Birth"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                slotProps={{
                  inputLabel: { shrink: true }
                }}
              />

              <TextField
                fullWidth
                margin="normal"
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
              />

              <TextField
                fullWidth
                margin="normal"
                label="Emergency Contact"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
              />
            </>
          )}

          {formData.role === "DOCTOR" && (
            <>
              <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>
                Doctor Information
              </Typography>

              <FormControl fullWidth margin="normal" required>
                <InputLabel>Department</InputLabel>
                <Select
                  name="departmentId"
                  value={formData.departmentId}
                  label="Department"
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      departmentId: event.target.value
                    }))
                  }
                  disabled={loadingDepartments}
                >
                  {departments.map((department) => (
                    <MenuItem
                      key={department.id}
                      value={department.id}
                    >
                      {department.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {loadingDepartments && (
                <Typography variant="body2" color="text.secondary">
                  Loading departments...
                </Typography>
              )}

              {!loadingDepartments && departments.length === 0 && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                  No active departments found. Create or activate a
                  department before registering a doctor.
                </Alert>
              )}

              <TextField
                fullWidth
                required
                margin="normal"
                label="Specialization"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
              />

              <TextField
                fullWidth
                required
                margin="normal"
                label="License Number"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
              />

              <TextField
                fullWidth
                type="number"
                margin="normal"
                label="Consultation Fee"
                name="consultationFee"
                value={formData.consultationFee}
                onChange={handleChange}
                slotProps={{
                  htmlInput: { min: 0 }
                }}
              />

              <TextField
                fullWidth
                multiline
                rows={3}
                margin="normal"
                label="Doctor Biography"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
              />
            </>
          )}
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
            disabled={
              submitting ||
              (formData.role === "DOCTOR" &&
                (loadingDepartments || departments.length === 0))
            }
          >
            {submitting ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Create User"
            )}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
