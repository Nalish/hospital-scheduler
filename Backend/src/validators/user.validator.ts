
import { z } from "zod";

const baseUserFields = {
  firstName: z.string().min(2, "First name must have at least 2 characters"),
  lastName: z.string().min(2, "Last name must have at least 2 characters"),
  email: z.string().email("Please provide a valid email address"),
  phone: z.string().optional(),
  password: z.string().min(8, "Password must have at least 8 characters")
};

const patientUserSchema = z.object({
  ...baseUserFields,
  role: z.literal("PATIENT"),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  emergencyContact: z.string().optional()
});

const doctorUserSchema = z.object({
  ...baseUserFields,
  role: z.literal("DOCTOR"),
  departmentId: z.string().uuid("Please select a valid department"),
  specialization: z.string().min(2, "Specialization is required"),
  licenseNumber: z.string().min(1, "License number is required"),
  consultationFee: z.coerce.number().nonnegative().optional(),
  bio: z.string().optional()
});

const adminUserSchema = z.object({
  ...baseUserFields,
  role: z.literal("ADMIN")
});

export const createUserSchema = z.discriminatedUnion("role", [
  patientUserSchema,
  doctorUserSchema,
  adminUserSchema
]);

export type CreateUserInput = z.infer<typeof createUserSchema>;
