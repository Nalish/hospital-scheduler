
export type AppointmentStatus =
    | "PENDING"
    | "CONFIRMED"
    | "REJECTED"
    | "CANCELLED"
    | "COMPLETED"
    | "RESCHEDULED";

export interface AppointmentUser {
    firstName: string;
    lastName: string;
}

export interface AppointmentPatient {
    id: string;
    user: AppointmentUser;
}

export interface AppointmentDoctor {
    id: string;
    user: AppointmentUser;
    department: {
        id: string;
        name: string;
    };
}

export interface Appointment {
    id: string;
    startAt: string;
    endAt: string;
    reason: string | null;
    status: AppointmentStatus;
    patient: AppointmentPatient;
    doctor: AppointmentDoctor;
}

export interface AppointmentResponse {
    count: number;
    appointments: Appointment[];
}

export interface SingleAppointmentResponse {
    message: string;
    appointment: Appointment;
}

export interface UpdateAppointmentStatusPayload {
    status: AppointmentStatus;
}
