
import type { Request, Response } from "express";

import {
  createAvailability,
  getDoctorAvailability,
  updateAvailability,
  updateAvailabilityStatus,
  deleteAvailability
} from "../services/availability.service.js";

// Create a doctor's working schedule
export async function addAvailability(req: Request, res: Response) {
  try {
    const {
      doctorId,
      dayOfWeek,
      startTime,
      endTime,
      slotDurationMinutes
    } = req.body;

    if (
      !doctorId ||
      dayOfWeek === undefined ||
      !startTime ||
      !endTime
    ) {
      return res.status(400).json({
        message: "Please provide doctorId, dayOfWeek, startTime and endTime"
      });
    }

    if (
      !Number.isInteger(dayOfWeek) ||
      dayOfWeek < 0 ||
      dayOfWeek > 6
    ) {
      return res.status(400).json({
        message: "dayOfWeek must be a number between 0 and 6"
      });
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
      return res.status(400).json({
        message: "Time must use the HH:mm format"
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be later than start time"
      });
    }

    if (
      slotDurationMinutes !== undefined &&
      (!Number.isInteger(slotDurationMinutes) || slotDurationMinutes <= 0)
    ) {
      return res.status(400).json({
        message: "slotDurationMinutes must be a positive integer"
      });
    }

    const availability = await createAvailability({
      doctorId,
      dayOfWeek,
      startTime,
      endTime,
      slotDurationMinutes
    });

    return res.status(201).json({
      message: "Doctor availability created successfully",
      availability
    });
  } catch (error) {
    const message =
        error instanceof Error
            ? error.message
            : "Failed to create availability";

    console.error("Create availability error:", error);

    if (message === "Doctor not found") {
        return res.status(404).json({ message });
    }

    if (message.includes("overlapping availability")) {
        return res.status(409).json({ message });
    }

    return res.status(500).json({ message });
}
}

// Get a doctor's working schedule
export async function getAvailability(req: Request, res: Response) {
  try {
    const doctorId = req.params.doctorId;

    if (typeof doctorId !== "string") {
      return res.status(400).json({
        message: "Invalid doctor ID"
      });
    }

    const availability = await getDoctorAvailability(doctorId);

    return res.status(200).json({
      count: availability.length,
      availability
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve availability";

    if (message === "Doctor not found") {
      return res.status(404).json({ message });
    }

    console.error("Get availability error:", error);

    return res.status(500).json({
      message: "Failed to retrieve doctor availability"
    });
  }
}

// Update a working schedule
export async function editAvailability(req: Request, res: Response) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid availability ID"
      });
    }

    const { dayOfWeek, startTime, endTime, slotDurationMinutes } = req.body;

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        message: "Provide at least one field to update"
      });
    }

    if (
      dayOfWeek !== undefined &&
      (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6)
    ) {
      return res.status(400).json({
        message: "dayOfWeek must be a number between 0 and 6"
      });
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      (startTime !== undefined && !timePattern.test(startTime)) ||
      (endTime !== undefined && !timePattern.test(endTime))
    ) {
      return res.status(400).json({
        message: "Time must use the HH:mm format"
      });
    }

    if (
      slotDurationMinutes !== undefined &&
      (!Number.isInteger(slotDurationMinutes) || slotDurationMinutes <= 0)
    ) {
      return res.status(400).json({
        message: "slotDurationMinutes must be a positive integer"
      });
    }

    if (startTime !== undefined || endTime !== undefined) {
      // The service will retrieve the existing schedule.
      // We validate the complete range below using the database record.
    }

    const availability = await updateAvailability(id, {
      dayOfWeek,
      startTime,
      endTime,
      slotDurationMinutes
    });

    return res.status(200).json({
      message: "Availability updated successfully",
      availability
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update availability";

    if (message === "Availability schedule not found") {
      return res.status(404).json({ message });
    }

    console.error("Update availability error:", error);

    return res.status(500).json({
      message: "Failed to update availability"
    });
  }
}

// Activate or deactivate a schedule
export async function changeAvailabilityStatus(req: Request, res: Response) {
  try {
    const id = req.params.id;
    const { isActive } = req.body;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid availability ID"
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false"
      });
    }

    const availability = await updateAvailabilityStatus(id, isActive);

    return res.status(200).json({
      message: `Availability ${isActive ? "activated" : "deactivated"} successfully`,
      availability
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update availability";

    if (message === "Availability schedule not found") {
      return res.status(404).json({ message });
    }

    console.error("Update availability status error:", error);

    return res.status(500).json({
      message: "Failed to update availability status"
    });
  }
}

export async function removeAvailability(
  req: Request,
  res: Response
) {
  try {
    const { id } = req.params;
    
      if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid availability ID"
      });
    }

    await deleteAvailability(id);

    return res.status(200).json({
      message: "Doctor availability deleted successfully"
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete availability";

    if (message === "Availability schedule not found") {
      return res.status(404).json({ message });
    }

    console.error("Delete availability error:", error);

    return res.status(500).json({
      message: "Failed to delete doctor availability"
    });
  }
}
