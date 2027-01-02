export type PrescriptionStatus = "ACTIVE" | "CANCELLED" | "COMPLETED";

export interface PrescriptionItem {
  id: string;
  prescriptionId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionDoctor {
  id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  department: {
    id: string;
    name: string;
  };
}

export interface Prescription {
  id: string;
  medicalRecordId: string;
  doctorId: string;
  status: PrescriptionStatus;
  notes: string | null;
  items: PrescriptionItem[];
  doctor: PrescriptionDoctor;
 medicalRecord: {
    id: string;
    diagnosis: string;
    appointment: {
        id: string;
        patient: {
            id: string;
            user: {
                firstName: string;
                lastName: string;
                email: string;
            };
        };
    };
};
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionsListResponse {
  message: string;
  data: Prescription[];
}

export interface PrescriptionResponse {
  message: string;
  data: Prescription;
}

export interface PrescriptionItemPayload {
    medicationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
}

export interface CreatePrescriptionPayload {
    medicalRecordId: string;
    notes?: string;
    items: PrescriptionItemPayload[];
}

export interface UpdatePrescriptionPayload {
    notes?: string;
    items?: PrescriptionItemPayload[];
}