import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth, requireRoles, USER_ROLES } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { parseJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const cashTxnSchema = z.object({
  mode: z.enum(['CASH', 'UPI', 'CARD', 'BANK']).default('CASH'),
  type: z.enum(['IN', 'OUT', 'FLOAT']).default('IN'),
  amount: z.coerce.number().positive(),
  guestName: z.string().trim().optional().default('Walk-in Guest'),
  roomOrTable: z.string().trim().optional().default(''),
  source: z.string().trim().optional().default('Front Desk Counter'),
  referenceNote: z.string().optional().default(''),
  shiftDate: z.string().trim().optional(),
});

const payoutSchema = z.object({
  amount: z.coerce.number().positive(),
  paidTo: z.string().trim().min(1),
  category: z.string().trim().optional().default('Office Petty Cash'),
  notes: z.string().optional().default(''),
});

const expenseSchema = z.object({
  date: z.string().trim().optional(),
  category: z.string().trim().min(1),
  subCategory: z.string().trim().optional().default(''),
  payee: z.string().trim().min(1),
  payeePhone: z.string().trim().optional().default(''),
  payeeGstin: z.string().trim().optional().default(''),
  billNo: z.string().trim().optional().default(''),
  description: z.string().optional().default(''),
  baseAmount: z.coerce.number().nonnegative(),
  gstRate: z.string().trim().optional().default('0%'),
  gstAmount: z.coerce.number().nonnegative().optional().default(0),
  totalAmount: z.coerce.number().nonnegative().optional(),
  paymentMode: z.string().trim().optional().default('CASH'),
  department: z.string().trim().optional().default('Operations'),
});

// Cash Register
router.get(
  '/cash-register/transactions',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  asyncHandler(async (req, res) => {
    const [transactions, payouts] = await Promise.all([
      prisma.cashTransaction.findMany({ where: { propertyId: req.propertyId }, orderBy: { createdAt: 'desc' } }),
      prisma.cashPayout.findMany({ where: { propertyId: req.propertyId }, orderBy: { createdAt: 'desc' } }),
    ]);
    res.json({ success: true, items: transactions, payouts });
  })
);

router.post(
  '/cash-register/transactions',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  validateBody(cashTxnSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const item = await prisma.cashTransaction.create({
      data: {
        propertyId: req.propertyId,
        receiptNo: `REC-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`,
        ...data,
        shiftDate: data.shiftDate || new Date().toISOString().slice(0, 10),
        createdBy: req.user.name,
      },
    });
    res.status(201).json({ success: true, item });
  })
);

router.post(
  '/cash-register/payouts',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  validateBody(payoutSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const payout = await prisma.$transaction(async (tx) => {
      const created = await tx.cashPayout.create({
        data: {
          propertyId: req.propertyId,
          voucherNo: `VCH-${Date.now().toString().slice(-5)}`,
          ...data,
          authorizedBy: req.user.name,
        },
      });
      await tx.cashTransaction.create({
        data: {
          propertyId: req.propertyId,
          receiptNo: `REC-OUT-${Date.now().toString().slice(-6)}`,
          mode: 'CASH',
          type: 'OUT',
          amount: data.amount,
          guestName: data.paidTo,
          roomOrTable: 'Petty Cash',
          source: data.category,
          referenceNote: data.notes,
          createdBy: req.user.name,
        },
      });
      return created;
    });
    res.status(201).json({ success: true, item: payout });
  })
);

router.post(
  '/cash-register/day-close',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  validateBody(
    z.object({
      businessDate: z.string().trim().optional(),
      cashCounted: z.coerce.number().nonnegative(),
      notes: z.string().optional().default(''),
    })
  ),
  asyncHandler(async (req, res) => {
    const businessDate = req.validatedBody.businessDate || new Date().toISOString().slice(0, 10);

    const [invoices, expenses, cashTxns] = await Promise.all([
      prisma.salesInvoice.findMany({ where: { propertyId: req.propertyId } }),
      prisma.expense.findMany({ where: { propertyId: req.propertyId } }),
      prisma.cashTransaction.findMany({ where: { propertyId: req.propertyId, mode: 'CASH' } }),
    ]);

    const roomRevenue = invoices.filter((i) => i.sourceType === 'Room Booking').reduce((s, i) => s + i.totalAmount, 0);
    const posRevenue = invoices.filter((i) => i.sourceType === 'Restaurant POS').reduce((s, i) => s + i.totalAmount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.totalAmount, 0);
    const cashExpected = cashTxns.reduce((s, t) => s + (t.type === 'OUT' ? -t.amount : t.amount), 0);
    const variance = Math.round((req.validatedBody.cashCounted - cashExpected) * 100) / 100;

    const audit = await prisma.dayCloseAudit.upsert({
      where: { propertyId_businessDate: { propertyId: req.propertyId, businessDate } },
      update: {
        roomRevenue,
        posRevenue,
        totalExpenses,
        cashExpected,
        cashCounted: req.validatedBody.cashCounted,
        variance,
        notes: req.validatedBody.notes,
        closedBy: req.user.name,
      },
      create: {
        propertyId: req.propertyId,
        businessDate,
        roomRevenue,
        posRevenue,
        totalExpenses,
        cashExpected,
        cashCounted: req.validatedBody.cashCounted,
        variance,
        notes: req.validatedBody.notes,
        closedBy: req.user.name,
      },
    });

    res.status(201).json({ success: true, item: audit });
  })
);

// Daily Expenses
router.get(
  '/expenses',
  asyncHandler(async (req, res) => {
    const items = await prisma.expense.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items });
  })
);

router.post(
  '/expenses',
  validateBody(expenseSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const totalAmount = data.totalAmount ?? data.baseAmount + data.gstAmount;
    const item = await prisma.expense.create({
      data: {
        propertyId: req.propertyId,
        voucherNo: `VCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-3)}`,
        date: data.date || new Date().toISOString().slice(0, 10),
        ...data,
        totalAmount,
      },
    });
    res.status(201).json({ success: true, item });
  })
);

// Invoices
router.get(
  '/invoices',
  requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER),
  asyncHandler(async (req, res) => {
    const items = await prisma.salesInvoice.findMany({
      where: { propertyId: req.propertyId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({
      success: true,
      items: items.map((inv) => ({ ...inv, items: parseJson(inv.itemsJson, []) })),
    });
  })
);

// Dashboard & Reports Aggregation
router.get(
  '/reports/dashboard',
  asyncHandler(async (req, res) => {
    const [rooms, bookings, invoices, expenses, inventoryItems, kotTickets] = await Promise.all([
      prisma.room.findMany({ where: { propertyId: req.propertyId } }),
      prisma.booking.findMany({ where: { propertyId: req.propertyId }, orderBy: { createdAt: 'desc' }, take: 25 }),
      prisma.salesInvoice.findMany({ where: { propertyId: req.propertyId } }),
      prisma.expense.findMany({ where: { propertyId: req.propertyId } }),
      prisma.inventoryItem.findMany({ where: { propertyId: req.propertyId } }),
      prisma.kotTicket.findMany({ where: { propertyId: req.propertyId, status: { in: ['New', 'Preparing', 'Ready'] } } }),
    ]);

    const totalRooms = rooms.length;
    const countByStatus = (st) => rooms.filter((r) => r.status === st).length;
    const pct = (c) => (totalRooms > 0 ? Math.round((c / totalRooms) * 100) : 0);

    const occupiedCount = countByStatus('Occupied');
    const availableCount = countByStatus('Available');
    const reservedCount = countByStatus('Reserved');
    const dirtyCount = countByStatus('Dirty');
    const maintenanceCount = countByStatus('Maintenance');

    const roomRevenue = invoices.filter((i) => i.sourceType === 'Room Booking').reduce((s, i) => s + i.totalAmount, 0);
    const posRevenue = invoices.filter((i) => i.sourceType === 'Restaurant POS').reduce((s, i) => s + i.totalAmount, 0);
    const totalGst = invoices.reduce((s, i) => s + i.gst, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.totalAmount, 0);
    const pendingPayments = bookings
      .filter((b) => b.status === 'Checked-In' || b.status === 'Confirmed')
      .reduce((s, b) => s + b.balanceAmount, 0);

    const lowStockAlerts = inventoryItems.filter((i) => i.currentStock <= i.reorderLevel);

    res.json({
      success: true,
      roomMetrics: {
        total: totalRooms,
        available: { count: availableCount, percentage: pct(availableCount) },
        occupied: { count: occupiedCount, percentage: pct(occupiedCount) },
        reserved: { count: reservedCount, percentage: pct(reservedCount) },
        dirty: { count: dirtyCount, percentage: pct(dirtyCount) },
        maintenance: { count: maintenanceCount, percentage: pct(maintenanceCount) },
      },
      financials: {
        roomRevenue,
        restaurantRevenue: posRevenue,
        totalBilling: roomRevenue + posRevenue,
        totalGst,
        totalExpenses,
        netOperatingMargin: roomRevenue + posRevenue - totalExpenses,
        pendingPayments,
        adr: occupiedCount > 0 ? Math.round(roomRevenue / occupiedCount) : 0,
        revPAR: totalRooms > 0 ? Math.round(roomRevenue / totalRooms) : 0,
      },
      activeKotCount: kotTickets.length,
      lowStockAlerts,
      recentBookings: bookings.slice(0, 10),
    });
  })
);

export default router;
