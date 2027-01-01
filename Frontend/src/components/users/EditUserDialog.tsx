
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";

import { updateUser } from "../../api/user.api";

import type {
  User,
  UserRole,
  UpdateUserPayload,
} from "../../types/user.types";

interface EditUserDialogProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onUpdated: (updatedUser: User) => void;
}

function EditUserDialog({
  open,
  user,
  onClose,
  onUpdated,
}: EditUserDialogProps) {
  const [formData, setFormData] = useState<UpdateUserPayload>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "PATIENT",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
      });

      setError("");
    }
  }, [user]);

  const handleChange = (
    field: keyof UpdateUserPayload,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!user) return;

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim()
    ) {
      setError("First name, last name and email are required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const updatedUser = await updateUser(user.id, {
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone?.trim() || null,
      });

      onUpdated(updatedUser);
      onClose();
    } catch (err: any) {
      console.error("Update user error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update user. Please try again."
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
      <DialogTitle sx={{ fontWeight: 700 }}>
        Edit User
      </DialogTitle>

      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="First Name"
            fullWidth
            required
            value={formData.firstName}
            onChange={(e) =>
              handleChange("firstName", e.target.value)
            }
          />

          <TextField
            label="Last Name"
            fullWidth
            required
            value={formData.lastName}
            onChange={(e) =>
              handleChange("lastName", e.target.value)
            }
          />

          <TextField
            label="Email Address"
            type="email"
            fullWidth
            required
            value={formData.email}
            onChange={(e) =>
              handleChange("email", e.target.value)
            }
          />

          <TextField
            label="Phone Number"
            fullWidth
            value={formData.phone || ""}
            onChange={(e) =>
              handleChange("phone", e.target.value)
            }
          />

          <FormControl fullWidth>
            <InputLabel>Role</InputLabel>

            <Select
              value={formData.role}
              label="Role"
              onChange={(e) =>
                handleChange("role", e.target.value as UserRole)
              }
            >
              <MenuItem value="PATIENT">Patient</MenuItem>
              <MenuItem value="DOCTOR">Doctor</MenuItem>
              <MenuItem value="ADMIN">Administrator</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          color="inherit"
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default EditUserDialog;
