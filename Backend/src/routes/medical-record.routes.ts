
import { Router } from "express";

import {
  createMedicalRecordController,
  getPatientMedicalRecordsController,
  getDoctorMedicalRecordsController,
  getMedicalRecordByIdController,
  updateMedicalRecordController,
  getAllMedicalRecordsController
} from "../controllers/medical-record.controller.js";

import {
  authenticate,
  authorize
} from "../middleware/auth.middleware.js";

const router = Router();

// All medical record endpoints require authentication
router.use(authenticate);

// Doctor creates a medical record
router.post(
  "/",
  authorize("DOCTOR"),
  createMedicalRecordController
);

// Patient views their medical history
router.get(
  "/patient",
  authorize("PATIENT"),
  getPatientMedicalRecordsController
);

// Doctor views records they created
router.get(
  "/doctor",
  authorize("DOCTOR"),
  getDoctorMedicalRecordsController
);

// Patient or doctor views a specific record
router.get(
  "/:id",
  authorize("PATIENT", "DOCTOR"),
  getMedicalRecordByIdController
);

// Doctor updates a medical record
router.put(
  "/:id",
  authorize("DOCTOR"),
  updateMedicalRecordController
);

// Admin views all medical records
router.get(
  "/",
  authorize("ADMIN"),
  getAllMedicalRecordsController
);

export default router;
