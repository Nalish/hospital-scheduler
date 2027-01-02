
import { Router } from "express";

import {
  createPrescriptionController,
  getPatientPrescriptionsController,
  getDoctorPrescriptionsController,
  getPrescriptionByIdController,
  updatePrescriptionController,
  cancelPrescriptionController,
  getAllPrescriptionsController
} from "../controllers/prescription.controller.js";

import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = Router();

// All prescription routes require authentication
router.use(authenticate);

// Doctor routes
router.post(
  "/",
  authorize("DOCTOR"),
  createPrescriptionController
);

router.get(
  "/doctor",
  authorize("DOCTOR"),
  getDoctorPrescriptionsController
);

router.put(
  "/:id",
  authorize("DOCTOR"),
  updatePrescriptionController
);

router.patch(
  "/:id/cancel",
  authorize("DOCTOR"),
  cancelPrescriptionController
);

// Patient routes
router.get(
  "/patient",
  authorize("PATIENT"),
  getPatientPrescriptionsController
);

// Admin routes
router.get(
  "/admin",
  authorize("ADMIN"),
  getAllPrescriptionsController
);

// Patient and doctor can retrieve an individual prescription
router.get(
  "/:id",
  authorize("PATIENT", "DOCTOR"),
  getPrescriptionByIdController
);

export default router;
