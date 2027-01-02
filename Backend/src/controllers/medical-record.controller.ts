
import type { Request, Response } from "express";

import {
  createMedicalRecord,
  getPatientMedicalRecords,
  getDoctorMedicalRecords,
  getMedicalRecordById,
  updateMedicalRecord,
  getAllMedicalRecords
} from "../services/medical-record.service.js";

// Create a medical record
export async function createMedicalRecordController(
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
      appointmentId,
      symptoms,
      diagnosis,
      treatment,
      consultationNotes,
      followUpDate
    } = req.body;

    if (!appointmentId || !diagnosis) {
      return res.status(400).json({
        message: "Appointment ID and diagnosis are required"
      });
    }

    const record = await createMedicalRecord({
      doctorUserId,
      appointmentId,
      symptoms,
      diagnosis,
      treatment,
      consultationNotes,
      followUpDate
    });

    return res.status(201).json({
      message: "Medical record created successfully",
      data: record
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to create medical record"
    });
  }
}

// Get patient's medical history
export async function getPatientMedicalRecordsController(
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

    const records = await getPatientMedicalRecords(patientUserId);

    return res.status(200).json({
      message: "Medical records retrieved successfully",
      data: records
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve medical records"
    });
  }
}

// Get doctor's medical records
export async function getDoctorMedicalRecordsController(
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

    const records = await getDoctorMedicalRecords(doctorUserId);

    return res.status(200).json({
      message: "Medical records retrieved successfully",
      data: records
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve medical records"
    });
  }
}

// Get a specific medical record

export async function getMedicalRecordByIdController(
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

    const record = await getMedicalRecordById(
      String(req.params.id),
      userId,
      role
    );

    return res.status(200).json({
      message: "Medical record retrieved successfully",
      data: record
    });

  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve medical record"
    });
  }
}


// Update a medical record
// Update a medical record
export async function updateMedicalRecordController(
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
      symptoms,
      diagnosis,
      treatment,
      consultationNotes,
      followUpDate
    } = req.body;

    const record = await updateMedicalRecord(
      String(req.params.id),
      doctorUserId,
      {
        symptoms,
        diagnosis,
        treatment,
        consultationNotes,
        followUpDate
      }
    );

    return res.status(200).json({
      message: "Medical record updated successfully",
      data: record
    });

  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error
        ? error.message
        : "Failed to update medical record"
    });
  }
}
// Admin views all medical records
export async function getAllMedicalRecordsController(
  req: Request,
  res: Response
) {
  try {
    const records = await getAllMedicalRecords();

    return res.status(200).json({
      message: "Medical records retrieved successfully",
      data: records
    });
  } catch (error) {
    return res.status(500).json({
      message: error instanceof Error
        ? error.message
        : "Failed to retrieve medical records"
    });
  }
}
