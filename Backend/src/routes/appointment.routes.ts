
import { Router } from "express";

import {
  createAppointment,
  getMyAppointments,
  getMyDoctorAppointments,
  getAppointments,
  changeAppointmentStatus
} from "../controllers/appointment.controller.js";

import {
  authenticate,
  authorize
} from "../middleware/auth.middleware.js";

const router = Router();

// All appointment routes require authentication
router.use(authenticate);

// Patient books an appointment
router.post("/", authorize("PATIENT"), createAppointment);

// Patient views their own appointments
router.get("/my-appointments", authorize("PATIENT"), getMyAppointments);

// Doctor views their assigned appointments
router.get("/doctor-appointments", authorize("DOCTOR"), getMyDoctorAppointments);

// Admin views all appointments
router.get("/", authorize("ADMIN"), getAppointments);

// Doctor or admin updates appointment status
router.patch(
  "/:id/status",
  authorize("DOCTOR", "ADMIN"),
  changeAppointmentStatus
);

export default router;
