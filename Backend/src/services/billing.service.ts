
import { randomUUID } from "node:crypto";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../config/database.js";

type InvoiceItemInput = {
  description: string;
  quantity: number;
  unitPrice: number | string;
};

type CreateInvoiceInput = {
  patientId: string;
  appointmentId?: string;
  dueDate?: string;
  notes?: string;
  items: InvoiceItemInput[];
};

type RecordPaymentInput = {
  amount: number | string;
  method: "CASH" | "MPESA" | "BANK_TRANSFER";
  referenceNumber?: string;
  notes?: string;
};

function createInvoiceNumber(): string {
  return `INV-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function toDecimal(value: number | string): Prisma.Decimal {
  const amount = new Prisma.Decimal(value);

  if (!amount.isFinite() || amount.lte(0)) {
    throw new Error("Amount must be a valid number greater than zero.");
  }

  return amount;
}

// ADMIN: Create an invoice for a patient.
export async function createInvoice(data: CreateInvoiceInput) {
  if (!data.patientId) {
    throw new Error("Patient ID is required.");
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new Error("An invoice must contain at least one item.");
  }

  const patient = await prisma.patient.findUnique({
    where: { id: data.patientId },
  });

  if (!patient) {
    throw new Error("Patient not found.");
  }

  if (data.appointmentId) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: data.appointmentId },
    });

    if (!appointment) {
      throw new Error("Appointment not found.");
    }

    if (appointment.patientId !== data.patientId) {
      throw new Error("The appointment does not belong to this patient.");
    }

    const existingInvoice = await prisma.invoice.findUnique({
      where: { appointmentId: data.appointmentId },
    });

    if (existingInvoice) {
      throw new Error("An invoice already exists for this appointment.");
    }
  }

  const invoiceItems = data.items.map((item) => {
    if (!item.description?.trim()) {
      throw new Error("Each invoice item must have a description.");
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error("Item quantity must be a positive whole number.");
    }

    const unitPrice = toDecimal(item.unitPrice);
    const total = unitPrice.mul(item.quantity);

    return {
      description: item.description.trim(),
      quantity: item.quantity,
      unitPrice,
      total,
    };
  });

  const totalAmount = invoiceItems.reduce(
    (total, item) => total.plus(item.total),
    new Prisma.Decimal(0)
  );

  if (data.dueDate && Number.isNaN(Date.parse(data.dueDate))) {
    throw new Error("Invalid invoice due date.");
  }

  return prisma.invoice.create({
    data: {
      invoiceNumber: createInvoiceNumber(),
      patientId: data.patientId,
      appointmentId: data.appointmentId || null,
      totalAmount,
      amountPaid: new Prisma.Decimal(0),
      balance: totalAmount,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      notes: data.notes?.trim() || null,
      items: {
        create: invoiceItems,
      },
    },
    include: {
      patient: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
      items: true,
      payments: true,
    },
  });
}

// ADMIN: View all invoices.
export async function getAllInvoices() {
  return prisma.invoice.findMany({
    include: {
      patient: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
      items: true,
      payments: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// PATIENT: View invoices belonging to the logged-in patient.
export async function getPatientInvoices(userId: string) {
  return prisma.invoice.findMany({
    where: {
      patient: {
        userId,
      },
    },
    include: {
      items: true,
      payments: true,
      appointment: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// ADMIN: View one invoice.
export async function getInvoiceById(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      patient: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
      items: true,
      payments: {
        include: {
          receivedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      appointment: true,
    },
  });

  if (!invoice) {
    throw new Error("Invoice not found.");
  }

  return invoice;
}

// PATIENT: View one of their own invoices.
export async function getPatientInvoiceById(
  invoiceId: string,
  userId: string
) {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      patient: {
        userId,
      },
    },
    include: {
      items: true,
      payments: true,
      appointment: true,
    },
  });

  if (!invoice) {
    throw new Error("Invoice not found.");
  }

  return invoice;
}

// ADMIN: Record a manual payment against an invoice.
export async function recordPayment(
  invoiceId: string,
  receivedById: string,
  data: RecordPaymentInput
) {
  const amount = toDecimal(data.amount);

  return prisma.$transaction(async (tx) => {
    const invoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    if (invoice.status === "CANCELLED") {
      throw new Error("Cannot record payment for a cancelled invoice.");
    }

    if (invoice.balance.lte(0)) {
      throw new Error("This invoice has already been fully paid.");
    }

    if (amount.gt(invoice.balance)) {
      throw new Error("Payment amount cannot exceed the outstanding balance.");
    }

    const newAmountPaid = invoice.amountPaid.plus(amount);
    const newBalance = invoice.totalAmount.minus(newAmountPaid);

    const newStatus =
      newBalance.isZero() || newBalance.equals(0)
        ? "PAID"
        : "PARTIALLY_PAID";

    const payment = await tx.payment.create({
      data: {
        invoiceId,
        amount,
        method: data.method,
        referenceNumber: data.referenceNumber?.trim() || null,
        receivedById,
        notes: data.notes?.trim() || null,
      },
    });

    const updatedInvoice = await tx.invoice.update({
      where: { id: invoiceId },
      data: {
        amountPaid: newAmountPaid,
        balance: newBalance,
        status: newStatus,
      },
      include: {
        items: true,
        payments: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    return {
      payment,
      invoice: updatedInvoice,
    };
  });
}

// PATIENT: View payment history for their invoices.
export async function getPatientPaymentHistory(userId: string) {
  return prisma.payment.findMany({
    where: {
      invoice: {
        patient: {
          userId,
        },
      },
    },
    include: {
      invoice: {
        select: {
          id: true,
          invoiceNumber: true,
          totalAmount: true,
          balance: true,
          status: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// ADMIN: Cancel an invoice that has not received any payments.
export async function cancelInvoice(invoiceId: string) {
  return prisma.$transaction(async (tx) => {
    const invoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        payments: true,
      },
    });

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    if (invoice.status === "CANCELLED") {
      throw new Error("Invoice is already cancelled.");
    }

    if (invoice.amountPaid.gt(0) || invoice.payments.length > 0) {
      throw new Error("An invoice with recorded payments cannot be cancelled.");
    }

    return tx.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "CANCELLED",
      },
    });
  });
}
