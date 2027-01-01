import api from "../services/api";

import type {
  Department,
  DepartmentsResponse,
  DepartmentResponse,
  CreateDepartmentPayload,
  UpdateDepartmentPayload
} from "../types/department.types";

// Get all departments
export const getDepartments = async (): Promise<Department[]> => {
  const response = await api.get<DepartmentsResponse>("/departments");

  return response.data.data;
};

// Get one department
export const getDepartmentById = async (
  id: string
): Promise<Department> => {
  const response = await api.get<DepartmentResponse>(
    `/departments/${id}`
  );

  return response.data.data;
};

// Create department
export const createDepartment = async (
  payload: CreateDepartmentPayload
): Promise<Department> => {
  const response = await api.post<DepartmentResponse>(
    "/departments",
    payload
  );

  return response.data.data;
};

// Update department
export const updateDepartment = async (
  id: string,
  payload: UpdateDepartmentPayload
): Promise<Department> => {
  const response = await api.put<DepartmentResponse>(
    `/departments/${id}`,
    payload
  );

  return response.data.data;
};

// Activate department
export const activateDepartment = async (
  id: string
): Promise<Department> => {
  const response = await api.patch<DepartmentResponse>(
    `/departments/${id}/activate`
  );

  return response.data.data;
};

// Deactivate department
export const deactivateDepartment = async (
  id: string
): Promise<Department> => {
  const response = await api.patch<DepartmentResponse>(
    `/departments/${id}/deactivate`
  );

  return response.data.data;
};