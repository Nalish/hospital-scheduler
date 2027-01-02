
import api from "../services/api";

import type {
    MedicalRecord,
    CreateMedicalRecordPayload,
    UpdateMedicalRecordPayload,
    MedicalRecordResponse,
    MedicalRecordsListResponse,
} from "../types/medical-record.types";

// Get medical records created by the authenticated doctor
export const getDoctorMedicalRecords = async (): Promise<MedicalRecord[]> => {
    const response = await api.get<MedicalRecordsListResponse>(
        "/medical-records/doctor"
    );

    return response.data.data;
};

// Get medical history belonging to the authenticated patient
export const getPatientMedicalRecords = async (): Promise<MedicalRecord[]> => {
    const response = await api.get<MedicalRecordsListResponse>(
        "/medical-records/patient"
    );

    return response.data.data;
};

// Get a specific medical record
export const getMedicalRecordById = async (
    id: string
): Promise<MedicalRecord> => {
    const response = await api.get<MedicalRecordResponse>(
        `/medical-records/${id}`
    );

    return response.data.data;
};

// Create a medical record
export const createMedicalRecord = async (
    payload: CreateMedicalRecordPayload
): Promise<MedicalRecord> => {
    const response = await api.post<MedicalRecordResponse>(
        "/medical-records",
        payload
    );

    return response.data.data;
};

// Update a medical record
export const updateMedicalRecord = async (
    id: string,
    payload: UpdateMedicalRecordPayload
): Promise<MedicalRecord> => {
    const response = await api.put<MedicalRecordResponse>(
        `/medical-records/${id}`,
        payload
    );

    return response.data.data;
};
// Get all medical records (Admin)
export const getAllMedicalRecords = async (): Promise<MedicalRecord[]> => {
  const response = await api.get<MedicalRecordsListResponse>(
    "/medical-records"
  );

  return response.data.data;
};
