
import { useCallback, useEffect, useMemo, useState } from "react";
import CreateUserDialog from "../../components/users/CreateUserDialog";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";

import { getUsers } from "../../api/user.api";
import EditUserDialog from "../../components/users/EditUserDialog";
import UserStatusDialog from "../../components/users/UserStatusDialog";

import type { User } from "../../types/user.types";

function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [statusUser, setStatusUser] = useState<User | null>(null);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    // Fetch users from the backend
   const fetchUsers = useCallback(async () => {
    try {
        setLoading(true);
        setError("");

        const data = await getUsers();

        setUsers(data);
    } catch (err: any) {
        console.error("Failed to fetch users:", err);

        setError(
            err.response?.data?.message ||
            "Failed to load users. Please try again."
        );
    } finally {
        setLoading(false);
    }
}, []);

useEffect(() => {
    fetchUsers();
}, [fetchUsers]);

    const handleEdit = (user: User) => {
        setSelectedUser(user);
        setEditDialogOpen(true);
    };

    const handleStatusUpdate = (updatedUser: User) => {
        setUsers((previous) =>
            previous.map((user) =>
                user.id === updatedUser.id ? updatedUser : user
            )
        );
    };
    const handleStatusClick = (user: User) => {
        setStatusUser(user);
        setStatusDialogOpen(true);
    };

    const handleUserUpdated = (updatedUser: User) => {
        setUsers((previous) =>
            previous.map((user) =>
                user.id === updatedUser.id ? updatedUser : user
            )
        );
    };

    // Filter users
    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const fullName =
                `${user.firstName} ${user.lastName}`.toLowerCase();

            const matchesSearch =
                fullName.includes(search.toLowerCase()) ||
                user.email.toLowerCase().includes(search.toLowerCase());

            const matchesRole =
                roleFilter === "ALL" || user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const activeUsers = users.filter((user) => user.isActive).length;
    const inactiveUsers = users.length - activeUsers;

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString();
    };

    return (
        <Box>
            {/* Page Header */}
            {/* Page Header */}
<Box
    sx={{
        mb: 4,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 2
    }}
>
    <Box>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
            User Management
        </Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
            Manage registered users and their account status.
        </Typography>
    </Box>

    <Button
        variant="contained"
        onClick={() => setCreateDialogOpen(true)}
    >
        Create User
    </Button>
</Box>

            {/* User Statistics */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(3, 1fr)",
                    },
                    gap: 3,
                    mb: 4,
                }}
            >
                {[
                    { label: "Total Users", value: users.length },
                    { label: "Active Users", value: activeUsers },
                    { label: "Inactive Users", value: inactiveUsers },
                ].map((item) => (
                    <Paper
                        key={item.label}
                        elevation={0}
                        sx={{
                            p: 3,
                            border: "1px solid #e5e7eb",
                            borderRadius: 2,
                        }}
                    >
                        <Typography color="text.secondary" variant="body2">
                            {item.label}
                        </Typography>

                        <Typography variant="h4" sx={{ mt: 1, fontWeight: 700 }}>
                            {item.value}
                        </Typography>
                    </Paper>
                ))}
            </Box>

            {/* Users Table */}
            <Paper
                elevation={0}
                sx={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
                <Box
                    sx={{
                        p: 3,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 2,
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Registered Users
                    </Typography>

                    <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                        <TextField
                            size="small"
                            placeholder="Search name or email"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            sx={{ minWidth: 220 }}
                        />

                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>Filter Role</InputLabel>

                            <Select
                                value={roleFilter}
                                label="Filter Role"
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <MenuItem value="ALL">All Roles</MenuItem>
                                <MenuItem value="ADMIN">Admin</MenuItem>
                                <MenuItem value="DOCTOR">Doctor</MenuItem>
                                <MenuItem value="PATIENT">Patient</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Box>

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
                        <CircularProgress />
                    </Box>
                ) : error ? (
                    <Box sx={{ p: 3 }}>
                        <Alert severity="error">{error}</Alert>
                    </Box>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                                    <TableCell sx={{ fontWeight: 700 }}>Full Name</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Actions</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Date Created</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map((user) => (
                                        <TableRow key={user.id} hover>
                                            <TableCell>
                                                {user.firstName} {user.lastName}
                                            </TableCell>

                                            <TableCell>{user.email}</TableCell>

                                            <TableCell>{user.phone || "N/A"}</TableCell>

                                            <TableCell>{user.role}</TableCell>

                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        fontWeight: 600,
                                                        color: user.isActive
                                                            ? "success.main"
                                                            : "error.main",
                                                    }}
                                                >
                                                    {user.isActive ? "Active" : "Inactive"}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Box sx={{ display: "flex", gap: 1 }}>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        onClick={() => handleEdit(user)}
                                                    >
                                                        Edit
                                                    </Button>

                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color={user.isActive ? "error" : "success"}
                                                        onClick={() => handleStatusClick(user)}
                                                    >
                                                        {user.isActive ? "Deactivate" : "Activate"}
                                                    </Button>
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                {formatDate(user.createdAt)}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                                            No users found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {!loading && !error && (
                    <Box sx={{ p: 2, borderTop: "1px solid #e5e7eb" }}>
                        <Typography variant="body2" color="text.secondary">
                            Showing {filteredUsers.length} of {users.length} users
                        </Typography>
                    </Box>
                )}
            </Paper>

            <EditUserDialog
                open={editDialogOpen}
                user={selectedUser}
                onClose={() => setEditDialogOpen(false)}
                onUpdated={handleUserUpdated}
            />

            <UserStatusDialog
                open={statusDialogOpen}
                user={statusUser}
                onClose={() => setStatusDialogOpen(false)}
                onUpdated={handleStatusUpdate}
            />
            <CreateUserDialog
    open={createDialogOpen}
    onClose={() => setCreateDialogOpen(false)}
    onCreated={() => {
        fetchUsers();
    }}
/>
        </Box>
    );
}

export default UsersPage;
