
import { Request, Response } from "express";

import {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  activateDepartment,
  deactivateDepartment,
} from "../services/department.service.js";

// CREATE DEPARTMENT
export const addDepartment = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Department name is required",
      });
    }

    const department = await createDepartment({
      name: name.trim(),
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department,
    });
  } catch (error) {
    console.error("Create department error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create department",
    });
  }
};

// GET ALL DEPARTMENTS
export const getDepartments = async (
  req: Request,
  res: Response
) => {
  try {
    const departments = await getAllDepartments();

    return res.status(200).json({
      success: true,
      data: departments,
    });
  } catch (error) {
    console.error("Get departments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve departments",
    });
  }
};

// GET DEPARTMENT BY ID
export const getDepartment = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const department = await getDepartmentById(id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    console.error("Get department error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve department",
    });
  }
};

// UPDATE DEPARTMENT
export const editDepartment = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const { name, description } = req.body;

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Department name must be a non-empty string",
      });
    }

    const department = await updateDepartment(id, {
      name: name?.trim(),
      description,
    });

    return res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: department,
    });
  } catch (error) {
    console.error("Update department error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update department",
    });
  }
};

// DEACTIVATE DEPARTMENT
export const disableDepartment = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const department = await deactivateDepartment(id);

    return res.status(200).json({
      success: true,
      message: "Department deactivated successfully",
      data: department,
    });
  } catch (error) {
    console.error("Deactivate department error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate department",
    });
  }
};

// ACTIVATE DEPARTMENT
export const enableDepartment = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    const department = await activateDepartment(id);

    return res.status(200).json({
      success: true,
      message: "Department activated successfully",
      data: department,
    });
  } catch (error) {
    console.error("Activate department error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to activate department",
    });
  }
};
