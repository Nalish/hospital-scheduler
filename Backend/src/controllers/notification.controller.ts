
import type { Request, Response } from "express";

import {
  getUserNotifications,
  getUnreadNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/notification.service.js";

// Get all notifications for the logged-in user.
export async function getNotificationsController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const notifications = await getUserNotifications(userId);

    return res.status(200).json({
      message: "Notifications retrieved successfully.",
      data: notifications,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve notifications.",
    });
  }
}

// Get unread notifications.
export async function getUnreadNotificationsController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const notifications = await getUnreadNotifications(userId);

    return res.status(200).json({
      message: "Unread notifications retrieved successfully.",
      data: notifications,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve unread notifications.",
    });
  }
}

// Get the unread notification count.
export async function getUnreadNotificationCountController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const count = await getUnreadNotificationCount(userId);

    return res.status(200).json({
      message: "Unread notification count retrieved successfully.",
      data: { count },
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve notification count.",
    });
  }
}

// Mark one notification as read.
export async function markNotificationAsReadController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const notification = await markNotificationAsRead(id, userId);

    return res.status(200).json({
      message: "Notification marked as read.",
      data: notification,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to mark notification as read.";

    return res.status(message === "Notification not found." ? 404 : 500).json({
      message,
    });
  }
}

// Mark all notifications as read.
export async function markAllNotificationsAsReadController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const result = await markAllNotificationsAsRead(userId);

    return res.status(200).json({
      message: "All notifications marked as read.",
      data: {
        updatedCount: result.count,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to mark notifications as read.",
    });
  }
}

// Delete one notification.
export async function deleteNotificationController(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    await deleteNotification(id, userId);

    return res.status(200).json({
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete notification.";

    return res.status(message === "Notification not found." ? 404 : 500).json({
      message,
    });
  }
}
