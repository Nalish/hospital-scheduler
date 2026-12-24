
import { Router } from "express";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

import {
  getHospitalOverviewController,
  getAppointmentReportController,
  getRevenueReportController,
  getPatientReportController,
} from "../controllers/report.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

// Hospital-wide statistics.
router.get("/overview", getHospitalOverviewController);

// Appointment statistics.
router.get("/appointments", getAppointmentReportController);

// Revenue and payments.
router.get("/revenue", getRevenueReportController);

// Patient registrations.
router.get("/patients", getPatientReportController);

export default router;
