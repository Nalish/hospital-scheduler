import api from "../services/api";
import type {
  Prescription,
  PrescriptionsListResponse,
  PrescriptionResponse,
} from "../types/prescription.types";

export const getPatientPrescriptions = async (): Promise<Prescription[]> => {
  const response = await api.get<PrescriptionsListResponse>(
    "/prescriptions/patient"
  );

  return response.data.data;
};

export const getPrescriptionById = async (
  id: string
): Promise<Prescription> => {
  const response = await api.get<PrescriptionResponse>(
    `/prescriptions/${id}`
  );

  return response.data.data;
};