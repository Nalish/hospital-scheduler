
import type { Request, Response } from "express";

import {
  bookAppointment,
  getPatientAppointments,
  getDoctorAppointments,
  getAllAppointments,
  updateAppointmentStatus
} from "../services/appointment.service.js";

// Patient books an appointment
export async function createAppointment(req: Request, res: Response) {
  try {
    const { doctorId, startAt, reason } = req.body;

    if (!doctorId || !startAt) {
      return res.status(400).json({
        message: "Doctor ID and appointment date are required"
      });
    }

    if (typeof doctorId !== "string" || typeof startAt !== "string") {
      return res.status(400).json({
        message: "Invalid appointment details"
      });
    }

    if (reason !== undefined && typeof reason !== "string") {
      return res.status(400).json({
        message: "Reason must be text"
      });
    }
const patientUserId = req.user?.id;

    if (!patientUserId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const appointment = await bookAppointment({
      patientUserId,
      doctorId,
      startAt,
      reason
    });

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to book appointment";

    const clientErrors = [
      "Invalid appointment date",
      "Appointment must be scheduled in the future",
      "Patient profile not found",
      "Doctor not found or inactive",
      "Doctor is currently unavailable",
      "Doctor is not available at the requested time",
      "Appointment time must be on a whole minute",
      "This appointment slot is already booked"
    ];

    if (clientErrors.includes(message)) {
      return res.status(400).json({ message });
    }

    console.error("Create appointment error:", error);

    return res.status(500).json({
      message: "Failed to book appointment"
    });
  }
}

// Patient views their appointments
export async function getMyAppointments(req: Request, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const appointments = await getPatientAppointments(userId);

    return res.status(200).json({
      count: appointments.length,
      appointments
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve appointments";

    if (message === "Patient profile not found") {
      return res.status(404).json({ message });
    }

    console.error("Get patient appointments error:", error);

    return res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
}

// Doctor views appointments assigned to them
export async function getMyDoctorAppointments(req: Request, res: Response) {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const appointments = await getDoctorAppointments(userId);

    return res.status(200).json({
      count: appointments.length,
      appointments
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve appointments";

    if (message === "Doctor profile not found") {
      return res.status(404).json({ message });
    }

    console.error("Get doctor appointments error:", error);

    return res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
}

// Admin views all appointments
export async function getAppointments(req: Request, res: Response) {
  try {
    const appointments = await getAllAppointments();

    return res.status(200).json({
      count: appointments.length,
      appointments
    });
  } catch (error) {
    console.error("Get all appointments error:", error);

    return res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
}

// Update appointment status
export async function changeAppointmentStatus(req: Request, res: Response) {
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid appointment ID"
      });
    }

    const allowedStatuses = [
      "CONFIRMED",
      "REJECTED",
      "CANCELLED",
      "COMPLETED"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid appointment status"
      });
    }

    const reviewerId = req.user?.userId;

    if (!reviewerId) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const appointment = await updateAppointmentStatus(
      id,
      status,
      reviewerId
    );

    return res.status(200).json({
      message: "Appointment status updated successfully",
      appointment
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update appointment";

    if (message === "Appointment not found") {
      return res.status(404).json({ message });
    }

    if (message === "This appointment can no longer be updated") {
      return res.status(400).json({ message });
    }

    console.error("Update appointment error:", error);

    return res.status(500).json({
      message: "Failed to update appointment"
    });
  }
}
