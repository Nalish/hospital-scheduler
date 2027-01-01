import { Router } from "express";

import {
  addAvailability,
  getAvailability,
  editAvailability,
  changeAvailabilityStatus,
  removeAvailability
} from "../controllers/availability.controller.js";

import {
  authenticate,
  authorize
} from "../middleware/auth.middleware.js";

const router = Router();

// All availability endpoints require authentication
router.use(authenticate);

// Admin creates a doctor's working schedule
router.post("/", authorize("ADMIN"), addAvailability);

// Authenticated users can view a doctor's schedule
router.get("/doctor/:doctorId", getAvailability);

// Admin updates a working schedule
router.put("/:id", authorize("ADMIN"), editAvailability);

// Admin activates or deactivates a schedule
router.patch("/:id/status", authorize("ADMIN"), changeAvailabilityStatus);

router.delete("/:id", authorize("ADMIN"), removeAvailability);

export default router;
