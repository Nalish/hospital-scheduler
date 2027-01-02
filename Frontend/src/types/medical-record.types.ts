
export interface MedicalRecordUser {
    id?: string;
    firstName: string;
    lastName: string;
    email?: string;
}

export interface MedicalRecordPatient {
    id: string;
    user: MedicalRecordUser;
}

export interface MedicalRecordDoctor {
    id: string;
    user: MedicalRecordUser;
    department?: {
        id: string;
        name: string;
    };
}

export interface MedicalRecordAppointment {
    id: string;
    startAt: string;
    status: string;
    patient?: MedicalRecordPatient;
}

export interface MedicalRecord {
    id: string;
    appointmentId: string;
    doctorId: string;
    symptoms: string | null;
    diagnosis: string;
    treatment: string | null;
    consultationNotes: string | null;
    followUpDate: string | null;
    createdAt: string;
    updatedAt: string;
    doctor?: MedicalRecordDoctor;
    appointment?: MedicalRecordAppointment;
}

export interface MedicalRecordResponse {
    message: string;
    data: MedicalRecord;
}

export interface MedicalRecordsListResponse {
    message: string;
    data: MedicalRecord[];
}

export interface CreateMedicalRecordPayload {
    appointmentId: string;
    symptoms?: string;
    diagnosis: string;
    treatment?: string;
    consultationNotes?: string;
    followUpDate?: string;
}

export interface UpdateMedicalRecordPayload {
    symptoms?: string;
    diagnosis?: string;
    treatment?: string;
    consultationNotes?: string;
    followUpDate?: string | null;
}
