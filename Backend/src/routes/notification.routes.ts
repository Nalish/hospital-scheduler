
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  getNotificationsController,
  getUnreadNotificationsController,
  getUnreadNotificationCountController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
  deleteNotificationController,
} from "../controllers/notification.controller.js";

const router = Router();

router.use(authenticate);

// Get all notifications.
router.get("/", getNotificationsController);

// Get unread notifications.
router.get("/unread", getUnreadNotificationsController);

// Get unread notification count.
router.get("/unread/count", getUnreadNotificationCountController);

// Mark all notifications as read.
router.patch("/read-all", markAllNotificationsAsReadController);

// Mark one notification as read.
router.patch("/:id/read", markNotificationAsReadController);

// Delete one notification.
router.delete("/:id", deleteNotificationController);

export default router;
