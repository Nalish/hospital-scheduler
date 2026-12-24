
import type { Request, Response } from "express";

import {
  createInvoice,
  getAllInvoices,
  getPatientInvoices,
  getInvoiceById,
  getPatientInvoiceById,
  recordPayment,
  getPatientPaymentHistory,
  cancelInvoice,
} from "../services/billing.service.js";

// ADMIN: Create invoice.
export async function createInvoiceController(
  req: Request,
  res: Response
) {
  try {
    const {
      patientId,
      appointmentId,
      dueDate,
      notes,
      items,
    } = req.body;

    if (!patientId || !Array.isArray(items)) {
      return res.status(400).json({
        message: "Patient ID and invoice items are required.",
      });
    }

    const invoice = await createInvoice({
      patientId,
      appointmentId,
      dueDate,
      notes,
      items,
    });

    return res.status(201).json({
      message: "Invoice created successfully.",
      data: invoice,
    });
  } catch (error) {
    return res.status(400).json({
      message:
        error instanceof Error ? error.message : "Failed to create invoice.",
    });
  }
}

// ADMIN: View all invoices.
export async function getAllInvoicesController(
  _req: Request,
  res: Response
) {
  try {
    const invoices = await getAllInvoices();

    return res.status(200).json({
      message: "Invoices retrieved successfully.",
      data: invoices,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to retrieve invoices.",
    });
  }
}

// PATIENT: View own invoices.
export async function getPatientInvoicesController(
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

    const invoices = await getPatientInvoices(userId);

    return res.status(200).json({
      message: "Your invoices were retrieved successfully.",
      data: invoices,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error ? error.message : "Failed to retrieve invoices.",
    });
  }
}

// ADMIN: View one invoice.
export async function getInvoiceByIdController(
  req: Request,
  res: Response
) {
  try {
    const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    message: "Invalid invoice ID.",
  });
}

const userId = req.user?.userId;

if (!userId) {
  return res.status(401).json({
    message: "Authentication required.",
  });
}
const invoice = await getPatientInvoiceById(id, userId);

    return res.status(200).json({
      message: "Invoice retrieved successfully.",
      data: invoice,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve invoice.";

    return res.status(message === "Invoice not found." ? 404 : 500).json({
      message,
    });
  }
}

// PATIENT: View one of their own invoices.

export async function getPatientInvoiceByIdController(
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
        message: "Invalid invoice ID.",
      });
    }

    const invoice = await getPatientInvoiceById(id, userId);

    return res.status(200).json({
      message: "Invoice retrieved successfully.",
      data: invoice,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve invoice.";

    return res.status(message === "Invoice not found." ? 404 : 500).json({
      message,
    });
  }
}


// ADMIN: Record a payment.
export async function recordPaymentController(
  req: Request,
  res: Response
) {
  try {
    const receivedById = req.user?.userId;

    if (!receivedById) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

   const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    message: "Invalid invoice ID.",
  });
}
    const {
      amount,
      method,
      referenceNumber,
      notes,
    } = req.body;

    const allowedMethods = ["CASH", "MPESA", "BANK_TRANSFER"];

    if (
      amount === undefined ||
      !allowedMethods.includes(method)
    ) {
      return res.status(400).json({
        message: "A valid payment amount and payment method are required.",
      });
    }

    const result = await recordPayment(id, receivedById, {
      amount,
      method,
      referenceNumber,
      notes,
    });

    return res.status(201).json({
      message: "Payment recorded successfully.",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to record payment.";

    const clientErrors = [
      "Invoice not found.",
      "Cannot record payment for a cancelled invoice.",
      "This invoice has already been fully paid.",
      "Payment amount cannot exceed the outstanding balance.",
      "Amount must be a valid number greater than zero.",
    ];

    return res
      .status(clientErrors.includes(message) ? 400 : 500)
      .json({ message });
  }
}

// PATIENT: View own payment history.
export async function getPatientPaymentHistoryController(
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

    const payments = await getPatientPaymentHistory(userId);

    return res.status(200).json({
      message: "Payment history retrieved successfully.",
      data: payments,
    });
  } catch (error) {
    return res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve payment history.",
    });
  }
}

// ADMIN: Cancel an unpaid invoice.
export async function cancelInvoiceController(
  req: Request,
  res: Response
) {
  try {
const id = req.params.id;

if (typeof id !== "string") {
  return res.status(400).json({
    message: "Invalid invoice ID.",
  });
}


const userId = req.user?.userId;

if (!userId) {
  return res.status(401).json({
    message: "Authentication required.",
  });
}
const invoice = await getPatientInvoiceById(id, userId);

    return res.status(200).json({
      message: "Invoice cancelled successfully.",
      data: invoice,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to cancel invoice.";

    const clientErrors = [
      "Invoice not found.",
      "Invoice is already cancelled.",
      "An invoice with recorded payments cannot be cancelled.",
    ];

    return res
      .status(clientErrors.includes(message) ? 400 : 500)
      .json({ message });
  }
}
