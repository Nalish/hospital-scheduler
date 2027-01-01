
import api from "../services/api";

import type {
  User,
  UsersResponse,
  UserResponse,
  UpdateUserPayload,
  UpdateUserStatusPayload,
  CreateUserPayload
} from "../types/user.types";


//CREATE USER
export const createUser = async (
  payload: CreateUserPayload
): Promise<User> => {
  const response = await api.post<UserResponse>("/users", payload);
  return response.data.data;
};

// GET ALL USERS
export const getUsers = async (): Promise<User[]> => {
  const response = await api.get<UsersResponse>("/users");
  return response.data.data;
};

// GET USER BY ID
export const getUserById = async (id: string): Promise<User> => {
  const response = await api.get<UserResponse>(`/users/${id}`);
  return response.data.data;
};

// UPDATE USER
export const updateUser = async (
  id: string,
  payload: UpdateUserPayload
): Promise<User> => {
  const response = await api.put<UserResponse>(`/users/${id}`, payload);
  return response.data.data;
};

// ACTIVATE / DEACTIVATE USER
export const updateUserStatus = async (
  id: string,
  payload: UpdateUserStatusPayload
): Promise<User> => {
  const response = await api.patch<UserResponse>(
    `/users/${id}/status`,
    payload
  );

  return response.data.data;
};
