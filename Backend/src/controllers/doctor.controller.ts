
import type { Request, Response } from "express";
import {
  createDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  updateDoctorStatus
} from "../services/doctor.service.js";

// Register a new doctor
export async function addDoctor(req: Request, res: Response) {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      departmentId,
      specialization,
      licenseNumber,
      consultationFee,
      bio
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !departmentId ||
      !specialization ||
      !licenseNumber
    ) {
      return res.status(400).json({
        message: "Please provide all required doctor details"
      });
    }

    const doctor = await createDoctor({
      firstName,
      lastName,
      email,
      phone,
      password,
      departmentId,
      specialization,
      licenseNumber,
      consultationFee:
        consultationFee !== undefined
          ? Number(consultationFee)
          : undefined,
      bio
    });

    return res.status(201).json({
      message: "Doctor registered successfully",
      doctor
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to register doctor";

    if (
      message.includes("already exists") ||
      message.includes("not found or inactive")
    ) {
      return res.status(409).json({ message });
    }

    console.error("Add doctor error:", error);

    return res.status(500).json({
      message: "Failed to register doctor"
    });
  }
}

// Get all doctors
export async function getDoctors(req: Request, res: Response) {
  try {
    const doctors = await getAllDoctors();

    return res.status(200).json({
      count: doctors.length,
      doctors
    });
  } catch (error) {
    console.error("Get doctors error:", error);

    return res.status(500).json({
      message: "Failed to retrieve doctors"
    });
  }
}

// Get one doctor
export async function getDoctor(req: Request, res: Response) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    const doctor = await getDoctorById(id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    return res.status(200).json({ doctor });
  } catch (error) {
    console.error("Get doctor error:", error);

    return res.status(500).json({
      message: "Failed to retrieve doctor"
    });
  }
}

// Update doctor details
export async function editDoctor(req: Request, res: Response) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    const doctor = await updateDoctor(id, req.body);

    return res.status(200).json({
      message: "Doctor updated successfully",
      doctor
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update doctor";

    if (message === "Doctor not found") {
      return res.status(404).json({ message });
    }

    if (message === "Department not found or inactive") {
      return res.status(400).json({ message });
    }

    console.error("Update doctor error:", error);

    return res.status(500).json({
      message: "Failed to update doctor"
    });
  }
}

// Activate or deactivate doctor account
export async function changeDoctorStatus(req: Request, res: Response) {
  try {
    const id = req.params.id;
    const { isActive } = req.body;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false"
      });
    }

    const doctor = await updateDoctorStatus(id, isActive);

    return res.status(200).json({
      message: `Doctor account ${isActive ? "activated" : "deactivated"} successfully`,
      doctor
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update doctor status";

    if (message === "Doctor not found") {
      return res.status(404).json({ message });
    }

    console.error("Change doctor status error:", error);

    return res.status(500).json({
      message: "Failed to update doctor status"
    });
  }
}
