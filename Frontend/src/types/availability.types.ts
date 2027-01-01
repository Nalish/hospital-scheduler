
export interface DoctorAvailability {
    id: string;
    doctorId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface AvailabilityResponse {
    count: number;
    availability: DoctorAvailability[];
}

export interface SingleAvailabilityResponse {
    message?: string;
    availability: DoctorAvailability;
}

export interface CreateAvailabilityPayload {
    doctorId: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotDurationMinutes?: number;
}

export interface UpdateAvailabilityPayload {
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    slotDurationMinutes?: number;
}

export interface UpdateAvailabilityStatusPayload {
    isActive: boolean;
}
