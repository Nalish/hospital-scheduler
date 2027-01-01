
import type { Department } from "./department.types";

export interface Doctor {
    id: string;
    userId: string;
    departmentId: string;
    specialization: string;
    licenseNumber: string;
    consultationFee: number | string | null;
    bio: string | null;
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;

    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        isActive: boolean;
    };

    department: Department;
}

export interface DoctorsResponse {
    count: number;
    doctors: Doctor[];
}

export interface DoctorResponse {
    message?: string;
    doctor: Doctor;
}

export interface DoctorStatusResponse {
    message: string;
    doctor: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: string;
        isActive: boolean;
    };
}

export interface CreateDoctorPayload {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
    departmentId: string;
    specialization: string;
    licenseNumber: string;
    consultationFee?: number;
    bio?: string;
}

export interface UpdateDoctorPayload {
    firstName?: string;
    lastName?: string;
    phone?: string;
    departmentId?: string;
    specialization?: string;
    licenseNumber?: string;
    consultationFee?: number;
    bio?: string;
}

export interface UpdateDoctorStatusPayload {
    isActive: boolean;
}
