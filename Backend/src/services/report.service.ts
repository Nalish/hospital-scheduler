
import { prisma } from "../config/database.js";

type DateRange = {
  from?: Date;
  to?: Date;
};

function buildDateFilter(range: DateRange) {
  if (!range.from && !range.to) {
    return {};
  }

  return {
    createdAt: {
      ...(range.from ? { gte: range.from } : {}),
      ...(range.to ? { lte: range.to } : {}),
    },
  };
}

// ADMIN: Hospital-wide overview.
export async function getHospitalOverview() {
  const [
    totalPatients,
    totalDoctors,
    totalAppointments,
    totalPrescriptions,
    totalInvoices,
    totalPayments,
    outstandingInvoices,
    pendingAppointments,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.doctor.count(),
    prisma.appointment.count(),
    prisma.prescription.count(),
    prisma.invoice.count(),
    prisma.payment.aggregate({
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: {
        status: { not: "CANCELLED" },
      },
      _sum: { balance: true },
    }),
    prisma.appointment.count({
      where: { status: "PENDING" },
    }),
  ]);

  return {
    totalPatients,
    totalDoctors,
    totalAppointments,
    totalPrescriptions,
    totalInvoices,
    pendingAppointments,
    totalRevenue: Number(totalPayments._sum.amount ?? 0),
    outstandingBalance: Number(outstandingInvoices._sum.balance ?? 0),
  };
}

// ADMIN: Appointments grouped by status for a date range.
export async function getAppointmentReport(range: DateRange = {}) {
  const where = {
    ...(range.from || range.to
      ? {
          startAt: {
            ...(range.from ? { gte: range.from } : {}),
            ...(range.to ? { lte: range.to } : {}),
          },
        }
      : {}),
  };

  const [appointmentsByStatus, totalAppointments] = await Promise.all([
    prisma.appointment.groupBy({
      by: ["status"],
      where,
      _count: {
        _all: true,
      },
    }),
    prisma.appointment.count({ where }),
  ]);

  return {
    totalAppointments,
    breakdown: appointmentsByStatus.map((item) => ({
      status: item.status,
      count: item._count._all,
    })),
  };
}

// ADMIN: Revenue and outstanding balance report.
export async function getRevenueReport(range: DateRange = {}) {
  const dateFilter = buildDateFilter(range);

  const [paymentSummary, invoiceSummary, payments] = await Promise.all([
    prisma.payment.aggregate({
      where: dateFilter,
      _sum: { amount: true },
      _count: { _all: true },
    }),
    prisma.invoice.aggregate({
      where: {
        status: { not: "CANCELLED" },
      },
      _sum: { balance: true },
    }),
    prisma.payment.findMany({
      where: dateFilter,
      select: {
        amount: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    }),
  ]);

  // Group payments by calendar month.
  const monthlyRevenue = new Map<string, number>();

  for (const payment of payments) {
    const month = payment.createdAt.toISOString().slice(0, 7);
    const amount = Number(payment.amount);

    monthlyRevenue.set(
      month,
      (monthlyRevenue.get(month) ?? 0) + amount
    );
  }

  return {
    totalRevenue: Number(paymentSummary._sum.amount ?? 0),
    paymentCount: paymentSummary._count._all,
    outstandingBalance: Number(invoiceSummary._sum.balance ?? 0),
    monthlyRevenue: Array.from(monthlyRevenue.entries()).map(
      ([month, amount]) => ({
        month,
        amount: Number(amount.toFixed(2)),
      })
    ),
  };
}

// ADMIN: Patient registration report.
export async function getPatientReport(range: DateRange = {}) {
  const where = buildDateFilter(range);

  const [totalPatients, newPatients, patients] = await Promise.all([
    prisma.patient.count(),
    prisma.patient.count({ where }),
    prisma.patient.findMany({
      where,
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    }),
  ]);

  // Group new patient registrations by calendar month.
  const monthlyRegistrations = new Map<string, number>();

  for (const patient of patients) {
    const month = patient.createdAt.toISOString().slice(0, 7);

    monthlyRegistrations.set(
      month,
      (monthlyRegistrations.get(month) ?? 0) + 1
    );
  }

  return {
    totalPatients,
    newPatients,
    monthlyRegistrations: Array.from(monthlyRegistrations.entries()).map(
      ([month, count]) => ({
        month,
        count,
      })
    ),
  };
}
