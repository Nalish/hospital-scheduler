
import { Request, Response } from "express";

import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
} from "../services/user.service.js";

import { createUserSchema } from "../validators/user.validator.js";

// GET ALL USERS
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await getAllUsers();

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};

// GET USER BY ID
export const getUser = async (req: Request, res: Response) => {
  try {
   const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid user ID",
  });
}

const user = await getUserById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user",
    });
  }
};

// UPDATE USER
export const editUser = async (req: Request, res: Response) => {
  try {
  const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid user ID",
  });
}

    const {
      firstName,
      lastName,
      email,
      phone,
      role,
    } = req.body;

    const user = await updateUser(id, {
      firstName,
      lastName,
      email,
      phone,
      role,
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Update user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

// ACTIVATE / DEACTIVATE USER
export const changeUserStatus = async (
  req: Request,
  res: Response
) => {
  try {
  const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    success: false,
    message: "Invalid user ID",
  });
}
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await updateUserStatus(id, isActive);

    return res.status(200).json({
      success: true,
      message: isActive
        ? "User activated successfully"
        : "User deactivated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Change user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
};


export async function createUserAccount(req: Request, res: Response) {
  try {
    const validation = createUserSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten()
      });
    }

    const user = await createUser(validation.data);

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "User creation failed";

    return res.status(400).json({
      success: false,
      message
    });
  }
}