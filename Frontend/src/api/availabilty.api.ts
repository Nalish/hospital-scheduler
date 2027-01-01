
import api from "../services/api";

import type {
    DoctorAvailability,
    AvailabilityResponse,
    SingleAvailabilityResponse,
    CreateAvailabilityPayload,
    UpdateAvailabilityPayload,
    UpdateAvailabilityStatusPayload,
} from "../types/availability.types";

// Get schedules belonging to a particular doctor
export const getDoctorAvailability = async (
    doctorId: string
): Promise<DoctorAvailability[]> => {
    const response = await api.get<AvailabilityResponse>(
        `/availability/doctor/${doctorId}`
    );

    return response.data.availability;
};

// Create a doctor's working schedule
export const createAvailability = async (
    payload: CreateAvailabilityPayload
): Promise<DoctorAvailability> => {
    const response = await api.post<SingleAvailabilityResponse>(
        "/availability",
        payload
    );

    return response.data.availability;
};

// Update an existing working schedule
export const updateAvailability = async (
    id: string,
    payload: UpdateAvailabilityPayload
): Promise<DoctorAvailability> => {
    const response = await api.put<SingleAvailabilityResponse>(
        `/availability/${id}`,
        payload
    );

    return response.data.availability;
};

// Activate or deactivate a working schedule
export const updateAvailabilityStatus = async (
    id: string,
    payload: UpdateAvailabilityStatusPayload
): Promise<DoctorAvailability> => {
    const response = await api.patch<SingleAvailabilityResponse>(
        `/availability/${id}/status`,
        payload
    );

    return response.data.availability;
};

// Delete a doctor's availability schedule
export const deleteAvailability = async (id: string): Promise<void> => {
    await api.delete(`/availability/${id}`);
};