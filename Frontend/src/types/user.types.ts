
export type UserRole = "PATIENT" | "DOCTOR" | "ADMIN";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsersResponse {
  success: boolean;
  message: string;
  data: User[];
}

export interface UserResponse {
  success: boolean;
  message?: string;
  data: User;
}

export interface UpdateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: UserRole;
}

export interface UpdateUserStatusPayload {
  isActive: boolean;
}


export interface CreateUserBasePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface CreatePatientPayload extends CreateUserBasePayload {
  role: "PATIENT";
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
}

export interface CreateDoctorPayload extends CreateUserBasePayload {
  role: "DOCTOR";
  departmentId: string;
  specialization: string;
  licenseNumber: string;
  consultationFee?: number;
  bio?: string;
}

export interface CreateAdminPayload extends CreateUserBasePayload {
  role: "ADMIN";
}

export type CreateUserPayload =
  | CreatePatientPayload
  | CreateDoctorPayload
  | CreateAdminPayload;