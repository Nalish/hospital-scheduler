
import { prisma } from "../config/database.js";

// Fields that can be updated by an administrator
interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  role?: "PATIENT" | "DOCTOR" | "ADMIN";
  isActive?: boolean;
}

// Fields returned when fetching users
const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

// Get all users
export async function getAllUsers() {
  return prisma.user.findMany({
    select: userSelect,
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Get a single user by ID
export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });
}

// Update user details
export async function updateUser(
  id: string,
  data: UpdateUserData
) {
  return prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });
}

// Activate or deactivate a user
export async function updateUserStatus(
  id: string,
  isActive: boolean
) {
  return prisma.user.update({
    where: { id },
    data: { isActive },
    select: userSelect,
  });
}
