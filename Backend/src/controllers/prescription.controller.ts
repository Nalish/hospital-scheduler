
import type { Request, Response } from "express";

import {
  createPrescription,
  getPatientPrescriptions,
  getDoctorPrescriptions,
  getPrescriptionById,
  updatePrescription,
  cancelPrescription,
  getAllPrescriptions
} from "../services/prescription.service.js";

// Create a prescription
export async function createPrescriptionController(
  req: Request,
  res: Response
) {
  try {
    const doctorUserId = req.user?.userId;

    if (!doctorUserId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const {
      medicalRecordId,
      notes,
      items
    } = req.body;

    if (!medicalRecordId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Medical record ID and at least one medication are required"
      });
    }

    for (const item of items) {
      if (
        !item.medicationName ||
        !item.dosage ||
        !item.frequency ||
        !item.duration
      ) {
        return res.status(400).json({
          message: "Each medication requires a name, dosage, frequency and duration"
        });
      }
    }

    const prescription = await createPrescription({
      doctorUserId,
      medicalRecordId,
      notes,
      items
    });

    return res.status(201).json({
      message: "Prescription created successfully",
      data: prescription
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to create prescription"
    });
  }
}

// Get patient's prescriptions
export async function getPatientPrescriptionsController(
  req: Request,
  res: Response
) {
  try {
    const patientUserId = req.user?.userId;

    if (!patientUserId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const prescriptions = await getPatientPrescriptions(patientUserId);

    return res.status(200).json({
      message: "Patient prescriptions retrieved successfully",
      data: prescriptions
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve prescriptions"
    });
  }
}

// Get doctor's prescriptions
export async function getDoctorPrescriptionsController(
  req: Request,
  res: Response
) {
  try {
    const doctorUserId = req.user?.userId;

    if (!doctorUserId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const prescriptions = await getDoctorPrescriptions(doctorUserId);

    return res.status(200).json({
      message: "Doctor prescriptions retrieved successfully",
      data: prescriptions
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve prescriptions"
    });
  }
}

// Get one prescription
export async function getPrescriptionByIdController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId || !role) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    if (role !== "PATIENT" && role !== "DOCTOR") {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const prescription = await getPrescriptionById(
      String(req.params.id),
      userId,
      role
    );

    return res.status(200).json({
      message: "Prescription retrieved successfully",
      data: prescription
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve prescription"
    });
  }
}

// Update a prescription
export async function updatePrescriptionController(
  req: Request,
  res: Response
) {
  try {
    const doctorUserId = req.user?.userId;

    if (!doctorUserId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const {
      notes,
      items
    } = req.body;

    if (items !== undefined && !Array.isArray(items)) {
      return res.status(400).json({
        message: "Medications must be provided as an array"
      });
    }

    if (Array.isArray(items)) {
      for (const item of items) {
        if (
          !item.medicationName ||
          !item.dosage ||
          !item.frequency ||
          !item.duration
        ) {
          return res.status(400).json({
            message: "Each medication requires a name, dosage, frequency and duration"
          });
        }
      }
    }

    const prescription = await updatePrescription(
      String(req.params.id),
      doctorUserId,
      {
        notes,
        items
      }
    );

    return res.status(200).json({
      message: "Prescription updated successfully",
      data: prescription
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to update prescription"
    });
  }
}

// Cancel a prescription
export async function cancelPrescriptionController(
  req: Request,
  res: Response
) {
  try {
    const doctorUserId = req.user?.userId;

    if (!doctorUserId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const prescription = await cancelPrescription(
      String(req.params.id),
      doctorUserId
    );

    return res.status(200).json({
      message: "Prescription cancelled successfully",
      data: prescription
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to cancel prescription"
    });
  }
}

// Get all prescriptions (Admin)
export async function getAllPrescriptionsController(
  req: Request,
  res: Response
) {
  try {
    const prescriptions = await getAllPrescriptions();

    return res.status(200).json({
      message: "All prescriptions retrieved successfully",
      data: prescriptions,
    });
  } catch (error) {
    return res.status(500).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve prescriptions",
    });
  }
}
