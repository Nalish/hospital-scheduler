
import { Router } from "express";

import {
  addDepartment,
  getDepartments,
  getDepartment,
  editDepartment,
  disableDepartment,
  enableDepartment,
} from "../controllers/department.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

// All department endpoints require authentication
router.use(authenticate);

// ADMIN ONLY: Create department
router.post(
  "/",
  authorize("ADMIN"),
  addDepartment
);

// All authenticated users: View departments
router.get("/", getDepartments);

router.get("/:id", getDepartment);

// ADMIN ONLY: Update department
router.put(
  "/:id",
  authorize("ADMIN"),
  editDepartment
);

// ADMIN ONLY: Deactivate department
router.patch(
  "/:id/deactivate",
  authorize("ADMIN"),
  disableDepartment
);

// ADMIN ONLY: Activate department
router.patch(
  "/:id/activate",
  authorize("ADMIN"),
  enableDepartment
);

export default router;
