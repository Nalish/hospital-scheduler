import api from "../services/api";

import type {
    Prescription,
    PrescriptionsListResponse,
    PrescriptionResponse,
    CreatePrescriptionPayload,
    UpdatePrescriptionPayload,
} from "../types/prescription.types";

// Get patient prescriptions
export const getPatientPrescriptions = async (): Promise<Prescription[]> => {
    const response = await api.get<PrescriptionsListResponse>(
        "/prescriptions/patient"
    );

    return response.data.data;
};

// Get doctor prescriptions
export const getDoctorPrescriptions = async (): Promise<Prescription[]> => {
    const response = await api.get<PrescriptionsListResponse>(
        "/prescriptions/doctor"
    );

    return response.data.data;
};

// Get one prescription
export const getPrescriptionById = async (
    id: string
): Promise<Prescription> => {
    const response = await api.get<PrescriptionResponse>(
        `/prescriptions/${id}`
    );

    return response.data.data;
};

// Create prescription
export const createPrescription = async (
    payload: CreatePrescriptionPayload
): Promise<Prescription> => {
    const response = await api.post<PrescriptionResponse>(
        "/prescriptions",
        payload
    );

    return response.data.data;
};

// Update prescription
export const updatePrescription = async (
    id: string,
    payload: UpdatePrescriptionPayload
): Promise<Prescription> => {
    const response = await api.put<PrescriptionResponse>(
        `/prescriptions/${id}`,
        payload
    );

    return response.data.data;
};

// Cancel prescription
export const cancelPrescription = async (
    id: string
): Promise<Prescription> => {
    const response = await api.patch<PrescriptionResponse>(
        `/prescriptions/${id}/cancel`
    );

    return response.data.data;
};

// Get all prescriptions (Admin)
export const getAllPrescriptions = async (): Promise<Prescription[]> => {
    const response = await api.get<PrescriptionsListResponse>(
        "/prescriptions/admin"
    );

    return response.data.data;
};