
import api from "../services/api";

import type {
    Appointment,
    AppointmentResponse,
    SingleAppointmentResponse,
    UpdateAppointmentStatusPayload,
} from "../types/appointment.types";

// Get all appointments (Admin)
export const getAllAppointments = async (): Promise<Appointment[]> => {
    const response = await api.get<AppointmentResponse>("/appointments");

    return response.data.appointments;
};

// Update appointment status
export const updateAppointmentStatus = async (
    id: string,
    payload: UpdateAppointmentStatusPayload
): Promise<Appointment> => {
    const response = await api.patch<SingleAppointmentResponse>(
        `/appointments/${id}/status`,
        payload
    );

    return response.data.appointment;
};


// Get appointments belonging to the authenticated patient
export const getMyAppointments = async (): Promise<Appointment[]> => {
    const response = await api.get<AppointmentResponse>(
        "/appointments/my-appointments"
    );

    return response.data.appointments;
};

// Get appointments belonging to the authenticated doctor
export const getDoctorAppointments = async (): Promise<Appointment[]> => {
    const response = await api.get<AppointmentResponse>(
        "/appointments/doctor-appointments"
    );

    return response.data.appointments;
};

