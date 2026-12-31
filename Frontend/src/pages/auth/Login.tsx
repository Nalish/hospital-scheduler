
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Container,
    TextField,
    Typography,
    Paper,
    InputAdornment,
    IconButton,
    Alert,
    CircularProgress,
} from "@mui/material";

import {
    Visibility,
    VisibilityOff,
    LocalHospital,
} from "@mui/icons-material";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import api from "../../services/api";

const loginSchema = z.object({
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
        user: {
            id: string;
            firstName: string;
            lastName: string;
            email: string;
            role: "ADMIN" | "DOCTOR" | "PATIENT";
        };
    };
}

function Login() {
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (values: LoginFormData) => {
        try {
            setError("");

            const response = await api.post<LoginResponse>(
                "/auth/login",
                values
            );
            console.log("Login response:", response.data);

            const { token, user } = response.data.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Redirect according to the authenticated user's role.
            switch (user.role) {
                case "ADMIN":
                    navigate("/admin/dashboard");
                    break;

                case "DOCTOR":
                    navigate("/doctor/dashboard");
                    break;

                case "PATIENT":
                    navigate("/patient/dashboard");
                    break;

                default:
                    setError("Unrecognized user role.");
            }
        } catch (err: any) {
            console.error("Login error:", err.response?.data || err);
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#f4f7fb",
                py: 4,
            }}
        >
            <Container maxWidth="sm">
                <Paper
                    elevation={3}
                    sx={{
                        p: { xs: 3, sm: 5 },
                        borderRadius: 3,
                    }}
                >
                    <Box
                        sx={{
                            textAlign: "center",
                            mb: 4,
                        }}
                    >
                        <LocalHospital
                            sx={{ fontSize: 48, color: "#1976d2" }}
                        />

                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 700,
                                mt: 1,
                            }}
                        >
                            Hospital Scheduler
                        </Typography>

                        <Typography sx={{
                            color: "text.secondary",
                            mt: 1
                        }}>
                            Sign in to access your account
                        </Typography>
                    </Box>

                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    <Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                    >
                        <TextField
                            fullWidth
                            label="Email Address"
                            type="email"
                            margin="normal"
                            {...register("email")}
                            error={!!errors.email}
                            helperText={errors.email?.message}
                        />

                        <TextField
                            fullWidth
                            label="Password"
                            type={showPassword ? "text" : "password"}
                            margin="normal"
                            {...register("password")}
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            slotProps={{
                                input: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() =>
                                                    setShowPassword(!showPassword)
                                                }
                                                edge="end"
                                                aria-label="Toggle password visibility"
                                            >
                                                {showPassword ? (
                                                    <VisibilityOff />
                                                ) : (
                                                    <Visibility />
                                                )}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={isSubmitting}
                            sx={{
                                mt: 3,
                                py: 1.5,
                                textTransform: "none",
                                fontSize: "1rem",
                            }}
                        >
                            {isSubmitting ? (
                                <CircularProgress size={24} color="inherit" />
                            ) : (
                                "Sign In"
                            )}
                        </Button>
                    </Box>

                    <Typography
                        sx={{
                            textAlign: "center",
                            color: "text.secondary",
                            variant: "body2",
                            mt: 4
                        }}
                    >
                        Hospital Scheduler Management System
                    </Typography>
                </Paper>
            </Container>
        </Box>
    );
}

export default Login;
