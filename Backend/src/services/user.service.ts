
import { prisma } from "../config/database.js";
import bcrypt from "bcrypt";
import type { CreateUserInput } from "../validators/user.validator.js";
import { createDoctor } from "./doctor.service.js";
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

export async function createUser(data: CreateUserInput) {
  if (data.role === "DOCTOR") {
    return createDoctor(data);
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  if (data.role === "PATIENT") {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          passwordHash,
          role: "PATIENT"
        }
      });

      const patient = await tx.patient.create({
        data: {
          userId: user.id,
          dateOfBirth: data.dateOfBirth
            ? new Date(data.dateOfBirth)
            : undefined,
          address: data.address,
          emergencyContact: data.emergencyContact
        }
      });

      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        patientId: patient.id
      };
    });
  }

  return prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      passwordHash,
      role: "ADMIN"
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });
}