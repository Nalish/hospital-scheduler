
import { prisma } from "../config/database.js";

type NotificationType =
  | "APPOINTMENT"
  | "PRESCRIPTION"
  | "BILLING"
  | "SYSTEM";

type CreateNotificationInput = {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
};

// Create a notification for a user.
export async function createNotification(
  data: CreateNotificationInput
) {
  if (!data.userId || !data.title?.trim() || !data.message?.trim()) {
    throw new Error("User ID, title and message are required.");
  }

  const user = await prisma.user.findUnique({
    where: { id: data.userId },
    select: { id: true },
  });

  if (!user) {
    throw new Error("User not found.");
  }

  return prisma.notification.create({
    data: {
      userId: data.userId,
      title: data.title.trim(),
      message: data.message.trim(),
      type: data.type,
    },
  });
}

// Get all notifications belonging to a user.
export async function getUserNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Get unread notifications belonging to a user.
export async function getUnreadNotifications(userId: string) {
  return prisma.notification.findMany({
    where: {
      userId,
      isRead: false,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Count unread notifications.
export async function getUnreadNotificationCount(userId: string) {
  return prisma.notification.count({
    where: {
      userId,
      isRead: false,
    },
  });
}

// Mark one notification as read.
export async function markNotificationAsRead(
  notificationId: string,
  userId: string
) {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
  });

  if (!notification) {
    throw new Error("Notification not found.");
  }

  if (notification.isRead) {
    return notification;
  }

  return prisma.notification.update({
    where: {
      id: notificationId,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

// Mark all notifications as read for a user.
export async function markAllNotificationsAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

// Delete one notification belonging to a user.
export async function deleteNotification(
  notificationId: string,
  userId: string
) {
  const notification = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
  });

  if (!notification) {
    throw new Error("Notification not found.");
  }

  return prisma.notification.delete({
    where: {
      id: notificationId,
    },
  });
}
