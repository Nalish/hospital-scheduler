
import { Router } from "express";

import {
  getUsers,
  getUser,
  editUser,
  changeUserStatus,
  createUserAccount
} from "../controllers/user.controller.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

const router = Router();

// All user management endpoints require authentication
// Only administrators can access these endpoints

router.use(authenticate, authorize("ADMIN"));

router.post("/", createUserAccount);

// GET ALL USERS
router.get("/", getUsers);

// GET USER BY ID
router.get("/:id", getUser);

// UPDATE USER
router.put("/:id", editUser);

// ACTIVATE / DEACTIVATE USER
router.patch("/:id/status", changeUserStatus);

export default router;
