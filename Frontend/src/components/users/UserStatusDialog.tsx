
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

import { updateUserStatus } from "../../api/user.api";

import type { User } from "../../types/user.types";

interface UserStatusDialogProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onUpdated: (updatedUser: User) => void;
}

function UserStatusDialog({
  open,
  user,
  onClose,
  onUpdated,
}: UserStatusDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const activating = !user.isActive;

  const handleStatusChange = async () => {
    try {
      setLoading(true);
      setError("");

      const updatedUser = await updateUserStatus(user.id, {
        isActive: activating,
      });

      onUpdated(updatedUser);
      onClose();
    } catch (err: any) {
      console.error("User status update error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update account status. Please try again."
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
      <DialogTitle sx={{ fontWeight: 700 }}>
        {activating ? "Activate User" : "Deactivate User"}
      </DialogTitle>

      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Typography>
          Are you sure you want to{" "}
          {activating ? "activate" : "deactivate"}{" "}
          <strong>
            {user.firstName} {user.lastName}
          </strong>
          ?
        </Typography>

        <Typography
          color="text.secondary"
          variant="body2"
          sx={{ mt: 2 }}
        >
          {activating
            ? "This user will be able to access their account again."
            : "This user will no longer be able to access their account, provided your authentication middleware checks account status."}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          color="inherit"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          color={activating ? "success" : "error"}
          onClick={handleStatusChange}
          disabled={loading}
        >
          {loading
            ? "Updating..."
            : activating
              ? "Activate"
              : "Deactivate"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default UserStatusDialog;
