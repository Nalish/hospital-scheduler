
import type { Request, Response } from "express";

import {
  getHospitalOverview,
  getAppointmentReport,
  getRevenueReport,
  getPatientReport,
} from "../services/report.service.js";

function getDateRange(req: Request) {
  const from = req.query.from;
  const to = req.query.to;

  if (
    (from !== undefined && typeof from !== "string") ||
    (to !== undefined && typeof to !== "string")
  ) {
    throw new Error("Invalid date parameters.");
  }

  const fromDate = from ? new Date(from) : undefined;
  const toDate = to ? new Date(to) : undefined;

  if (
    (fromDate && Number.isNaN(fromDate.getTime())) ||
    (toDate && Number.isNaN(toDate.getTime()))
  ) {
    throw new Error("Invalid date format. Use ISO date format.");
  }

  if (fromDate && toDate && fromDate > toDate) {
    throw new Error("The start date cannot be after the end date.");
  }

  return {
    from: fromDate,
    to: toDate,
  };
}

// Get hospital overview.
export async function getHospitalOverviewController(
  _req: Request,
  res: Response
) {
  try {
    const report = await getHospitalOverview();

    return res.status(200).json({
      message: "Hospital overview retrieved successfully.",
      data: report,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve hospital overview.",
    });
  }
}

// Get appointment report.
export async function getAppointmentReportController(
  req: Request,
  res: Response
) {
  try {
    const range = getDateRange(req);
    const report = await getAppointmentReport(range);

    return res.status(200).json({
      message: "Appointment report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve report.";

    return res.status(
      message.startsWith("Invalid") || message.startsWith("The start date")
        ? 400
        : 500
    ).json({ message });
  }
}

// Get revenue report.
export async function getRevenueReportController(
  req: Request,
  res: Response
) {
  try {
    const range = getDateRange(req);
    const report = await getRevenueReport(range);

    return res.status(200).json({
      message: "Revenue report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve report.";

    return res.status(
      message.startsWith("Invalid") || message.startsWith("The start date")
        ? 400
        : 500
    ).json({ message });
  }
}

// Get patient registration report.
export async function getPatientReportController(
  req: Request,
  res: Response
) {
  try {
    const range = getDateRange(req);
    const report = await getPatientReport(range);

    return res.status(200).json({
      message: "Patient report retrieved successfully.",
      data: report,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve report.";

    return res.status(
      message.startsWith("Invalid") || message.startsWith("The start date")
        ? 400
        : 500
    ).json({ message });
  }
}
