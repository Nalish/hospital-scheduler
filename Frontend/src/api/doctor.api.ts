
import api from "../services/api";

import type {
    Doctor,
    DoctorsResponse,
    DoctorResponse,
    DoctorStatusResponse,
    CreateDoctorPayload,
    UpdateDoctorPayload,
    UpdateDoctorStatusPayload,
} from "../types/doctor.types";

// Get all doctors
export const getDoctors = async (): Promise<Doctor[]> => {
    const response = await api.get<DoctorsResponse>("/doctors");

    return response.data.doctors;
};

// Get one doctor
export const getDoctorById = async (id: string): Promise<Doctor> => {
    const response = await api.get<DoctorResponse>(`/doctors/${id}`);

    return response.data.doctor;
};

// Register a doctor
export const createDoctor = async (
    payload: CreateDoctorPayload
): Promise<Doctor> => {
    const response = await api.post<DoctorResponse>("/doctors", payload);

    return response.data.doctor;
};

// Update doctor details
export const updateDoctor = async (
    id: string,
    payload: UpdateDoctorPayload
): Promise<Doctor> => {
    const response = await api.put<DoctorResponse>(
        `/doctors/${id}`,
        payload
    );

    return response.data.doctor;
};

// Activate or deactivate doctor account
export const updateDoctorStatus = async (
    id: string,
    payload: UpdateDoctorStatusPayload
): Promise<DoctorStatusResponse["doctor"]> => {
    const response = await api.patch<DoctorStatusResponse>(
        `/doctors/${id}/status`,
        payload
    );

    return response.data.doctor;
};
