
import { Router } from "express";

import {
  addDoctor,
  getDoctors,
  getDoctor,
  editDoctor,
  changeDoctorStatus
} from "../controllers/doctor.controller.js";

import {
  authenticate,
  authorize
} from "../middleware/auth.middleware.js";

const router = Router();

// All doctor routes require authentication
router.use(authenticate);

// Admin registers a doctor
router.post("/", authorize("ADMIN"), addDoctor);

// Authenticated users can view doctors
router.get("/", getDoctors);
router.get("/:id", getDoctor);

// Only admin can update doctor information
router.put("/:id", authorize("ADMIN"), editDoctor);

// Only admin can activate or deactivate doctor accounts
router.patch("/:id/status", authorize("ADMIN"), changeDoctorStatus);

export default router;
