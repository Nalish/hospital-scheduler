
import { Router } from "express";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

import {
  createInvoiceController,
  getAllInvoicesController,
  getPatientInvoicesController,
  getInvoiceByIdController,
  getPatientInvoiceByIdController,
  recordPaymentController,
  getPatientPaymentHistoryController,
  cancelInvoiceController,
} from "../controllers/billing.controller.js";

const router = Router();

router.use(authenticate);

// ADMIN ROUTES

// Create an invoice.
router.post(
  "/",
  authorize("ADMIN"),
  createInvoiceController
);

// View all invoices.
router.get(
  "/admin",
  authorize("ADMIN"),
  getAllInvoicesController
);

// Record a payment against an invoice.
router.post(
  "/:id/payments",
  authorize("ADMIN"),
  recordPaymentController
);

// Cancel an unpaid invoice.
router.patch(
  "/:id/cancel",
  authorize("ADMIN"),
  cancelInvoiceController
);

// View a specific invoice.
router.get(
  "/admin/:id",
  authorize("ADMIN"),
  getInvoiceByIdController
);

// PATIENT ROUTES

// View logged-in patient's invoices.
router.get(
  "/patient",
  authorize("PATIENT"),
  getPatientInvoicesController
);

// View logged-in patient's payment history.
router.get(
  "/patient/payments",
  authorize("PATIENT"),
  getPatientPaymentHistoryController
);

// View one invoice belonging to the logged-in patient.
router.get(
  "/patient/:id",
  authorize("PATIENT"),
  getPatientInvoiceByIdController
);

export default router;
