import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, asyncHandler } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { postRoomChargeTx } from '../services/folioService.js';
import { emitPropertyEvent } from '../services/socketService.js';
import { parseJson, toJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);

const serializeBooking = (b) => ({
  ...b,
  idDocument: parseJson(b.idDocumentJson, {}),
  folioCharges: Array.isArray(b.folioCharges)
    ? b.folioCharges.map((fc) => ({ ...fc, items: parseJson(fc.itemsJson, []) }))
    : undefined,
});

const createBookingSchema = z.object({
  guestName: z.string().trim().min(1),
  phone: z.string().trim().optional().default(''),
  email: z.string().trim().optional().default(''),
  roomNumber: z.string().trim().optional().default('Unassigned'),
  roomType: z.string().trim().optional().default('Deluxe King'),
  checkInDate: z.string().trim().min(1),
  checkOutDate: z.string().trim().min(1),
  checkInTime: z.string().trim().optional().default('12:00 PM'),
  checkOutTime: z.string().trim().optional().default('11:00 AM'),
  adults: z.coerce.number().int().min(1).optional().default(1),
  children: z.coerce.number().int().min(0).optional().default(0),
  channel: z.string().trim().optional().default('Direct Walk-in'),
  bookingType: z.enum(['Standard', 'Corporate', 'Walk-in']).optional().default('Standard'),
  corporateName: z.string().trim().optional().default(''),
  ratePerNight: z.coerce.number().nonnegative().optional().default(3200),
  totalAmount: z.coerce.number().nonnegative().optional(),
  paidAmount: z.coerce.number().nonnegative().optional().default(0),
  specialRequests: z.string().optional().default(''),
  idDocument: z.record(z.any()).optional().default({}),
  vip: z.boolean().optional().default(false),
  autoCheckIn: z.boolean().optional().default(false),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, search } = req.query;
    const bookings = await prisma.booking.findMany({
      where: {
        propertyId: req.propertyId,
        ...(status ? { status: String(status) } : {}),
        ...(search
          ? {
              OR: [
                { guestName: { contains: String(search) } },
                { bookingCode: { contains: String(search) } },
                { roomNumber: { contains: String(search) } },
                { phone: { contains: String(search) } },
              ],
            }
          : {}),
      },
      include: { folioCharges: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, items: bookings.map(serializeBooking) });
  })
);

// Folio charge posting (from POS or front desk services)
router.get(
  '/folios/:target',
  asyncHandler(async (req, res) => {
    const charges = await prisma.folioCharge.findMany({
      where: {
        propertyId: req.propertyId,
        OR: [{ roomNumber: req.params.target }, { bookingId: req.params.target }],
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({
      success: true,
      items: charges.map((c) => ({ ...c, items: parseJson(c.itemsJson, []) })),
    });
  })
);

router.post(
  '/folios/charge',
  validateBody(
    z.object({
      roomNumber: z.string().trim().min(1),
      bookingId: z.string().trim().optional().nullable(),
      dept: z.string().trim().optional().default('Restaurant (POS)'),
      billNo: z.string().trim().optional().default(''),
      description: z.string().trim().optional().default(''),
      amount: z.coerce.number().positive(),
      items: z.array(z.any()).optional().default([]),
    })
  ),
  asyncHandler(async (req, res) => {
    const result = await prisma.$transaction((tx) =>
      postRoomChargeTx(tx, {
        propertyId: req.propertyId,
        ...req.validatedBody,
        postedBy: req.user.name,
      })
    );
    emitPropertyEvent(req.propertyId, 'folio:charged', result.charge);
    res.status(201).json({ success: true, item: result.charge, booking: result.booking });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const booking = await prisma.booking.findFirst({
      where: {
        propertyId: req.propertyId,
        OR: [{ id: req.params.id }, { bookingCode: req.params.id }],
      },
      include: { folioCharges: { orderBy: { createdAt: 'desc' } }, guest: true, room: true },
    });
    if (!booking) throw new AppError('Booking not found', 404);
    res.json({ success: true, item: serializeBooking(booking) });
  })
);

router.post(
  '/',
  validateBody(createBookingSchema),
  asyncHandler(async (req, res) => {
    const data = req.validatedBody;
    const bookingCode = `BK-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    const created = await prisma.$transaction(async (tx) => {
      let room = null;
      if (data.roomNumber && data.roomNumber !== 'Unassigned') {
        room = await tx.room.findFirst({
          where: { propertyId: req.propertyId, roomNumber: data.roomNumber },
        });
      }

      // Create or reuse Guest record by phone
      let guest = null;
      if (data.phone) {
        guest = await tx.guest.findFirst({ where: { propertyId: req.propertyId, phone: data.phone } });
      }
      if (!guest) {
        guest = await tx.guest.create({
          data: {
            propertyId: req.propertyId,
            name: data.guestName,
            phone: data.phone,
            email: data.email,
            companyName: data.corporateName,
            vip: data.vip,
          },
        });
      }

      const totalAmount = data.totalAmount ?? data.ratePerNight;
      const paidAmount = data.paidAmount ?? 0;
      const balanceAmount = Math.max(0, totalAmount - paidAmount);
      const paymentStatus = balanceAmount === 0 && totalAmount > 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';

      const booking = await tx.booking.create({
        data: {
          propertyId: req.propertyId,
          bookingCode,
          guestId: guest.id,
          roomId: room?.id || null,
          roomNumber: room?.roomNumber || data.roomNumber,
          roomType: room?.type || data.roomType,
          guestName: data.guestName,
          phone: data.phone,
          email: data.email,
          checkInDate: data.checkInDate,
          checkOutDate: data.checkOutDate,
          checkInTime: data.checkInTime,
          checkOutTime: data.checkOutTime,
          adults: data.adults,
          children: data.children,
          channel: data.channel,
          bookingType: data.bookingType,
          corporateName: data.corporateName,
          status: data.autoCheckIn ? 'Checked-In' : 'Confirmed',
          ratePerNight: data.ratePerNight,
          totalAmount,
          paidAmount,
          balanceAmount,
          paymentStatus,
          specialRequests: data.specialRequests,
          idDocumentJson: toJson(data.idDocument, '{}'),
          vip: data.vip,
        },
        include: { folioCharges: true },
      });

      if (room && data.autoCheckIn) {
        await tx.room.update({
          where: { id: room.id },
          data: {
            status: 'Occupied',
            currentGuestName: data.guestName,
            currentGuestPhone: data.phone,
            currentBookingId: booking.id,
          },
        });
      } else if (room && room.status === 'Available') {
        await tx.room.update({
          where: { id: room.id },
          data: {
            status: 'Reserved',
            currentGuestName: data.guestName,
            currentGuestPhone: data.phone,
            currentBookingId: booking.id,
          },
        });
      }

      if (paidAmount > 0) {
        await tx.cashTransaction.create({
          data: {
            propertyId: req.propertyId,
            receiptNo: `REC-${Date.now()}-${Math.floor(Math.random() * 900)}`,
            mode: 'CASH',
            type: 'IN',
            amount: paidAmount,
            guestName: data.guestName,
            roomOrTable: `Room ${booking.roomNumber}`,
            source: `Booking Advance (${booking.bookingCode})`,
            createdBy: req.user.name,
          },
        });
      }

      return booking;
    });

    const out = serializeBooking(created);
    emitPropertyEvent(req.propertyId, 'bookings:updated', out);
    res.status(201).json({ success: true, item: out });
  })
);

router.patch(
  '/:id',
  validateBody(createBookingSchema.partial().extend({ status: z.string().optional(), paidAmount: z.coerce.number().optional() })),
  asyncHandler(async (req, res) => {
    const existing = await prisma.booking.findFirst({
      where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { bookingCode: req.params.id }] },
    });
    if (!existing) throw new AppError('Booking not found', 404);

    const { idDocument, autoCheckIn: _auto, ...rest } = req.validatedBody;
    const total = rest.totalAmount ?? existing.totalAmount;
    const paid = rest.paidAmount ?? existing.paidAmount;
    const balance = Math.max(0, total - paid);

    const updated = await prisma.booking.update({
      where: { id: existing.id },
      data: {
        ...rest,
        balanceAmount: balance,
        paymentStatus: balance === 0 && total > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Pending',
        ...(idDocument ? { idDocumentJson: toJson(idDocument, '{}') } : {}),
      },
      include: { folioCharges: true },
    });

    const out = serializeBooking(updated);
    emitPropertyEvent(req.propertyId, 'bookings:updated', out);
    res.json({ success: true, item: out });
  })
);

router.post(
  '/:id/check-in',
  validateBody(
    z.object({
      roomNumber: z.string().trim().optional(),
      guestName: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      advancePayment: z.coerce.number().nonnegative().optional().default(0),
      paymentMode: z.string().trim().optional().default('CASH'),
    })
  ),
  asyncHandler(async (req, res) => {
    const payload = req.validatedBody;

    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { bookingCode: req.params.id }] },
      });
      if (!booking) throw new AppError('Booking not found', 404);

      const targetRoomNum = payload.roomNumber || booking.roomNumber;
      if (!targetRoomNum || targetRoomNum === 'Unassigned') {
        throw new AppError('Please assign a room number before check-in', 400);
      }

      const room = await tx.room.findFirst({
        where: { propertyId: req.propertyId, roomNumber: targetRoomNum },
      });
      if (!room) throw new AppError(`Room ${targetRoomNum} does not exist`, 404);
      if (room.status === 'Occupied' && room.currentBookingId !== booking.id) {
        throw new AppError(`Room ${targetRoomNum} is currently occupied`, 409);
      }

      const paidAmount = booking.paidAmount + payload.advancePayment;
      const balanceAmount = Math.max(0, booking.totalAmount - paidAmount);

      const nextBooking = await tx.booking.update({
        where: { id: booking.id },
        data: {
          roomId: room.id,
          roomNumber: room.roomNumber,
          roomType: room.type,
          guestName: payload.guestName || booking.guestName,
          phone: payload.phone || booking.phone,
          status: 'Checked-In',
          paidAmount,
          balanceAmount,
          paymentStatus: balanceAmount === 0 && booking.totalAmount > 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending',
        },
        include: { folioCharges: true },
      });

      await tx.room.update({
        where: { id: room.id },
        data: {
          status: 'Occupied',
          currentGuestName: nextBooking.guestName,
          currentGuestPhone: nextBooking.phone,
          currentBookingId: nextBooking.id,
          notes: `Checked in (${nextBooking.bookingCode})`,
        },
      });

      if (payload.advancePayment > 0) {
        await tx.cashTransaction.create({
          data: {
            propertyId: req.propertyId,
            receiptNo: `REC-${Date.now()}-${Math.floor(Math.random() * 900)}`,
            mode: payload.paymentMode.toUpperCase(),
            type: 'IN',
            amount: payload.advancePayment,
            guestName: nextBooking.guestName,
            roomOrTable: `Room ${room.roomNumber}`,
            source: `Check-In Payment (${nextBooking.bookingCode})`,
            createdBy: req.user.name,
          },
        });
      }

      return nextBooking;
    });

    const out = serializeBooking(updated);
    emitPropertyEvent(req.propertyId, 'rooms:updated', { roomNumber: out.roomNumber, status: 'Occupied' });
    emitPropertyEvent(req.propertyId, 'bookings:updated', out);
    res.json({ success: true, item: out });
  })
);

router.post(
  '/:id/check-out',
  validateBody(
    z.object({
      settlementAmount: z.coerce.number().nonnegative().optional().default(0),
      paymentMode: z.string().trim().optional().default('UPI'),
    })
  ),
  asyncHandler(async (req, res) => {
    const { settlementAmount, paymentMode } = req.validatedBody;

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: { propertyId: req.propertyId, OR: [{ id: req.params.id }, { bookingCode: req.params.id }] },
        include: { folioCharges: true },
      });
      if (!booking) throw new AppError('Booking not found', 404);

      const paidAmount = booking.paidAmount + settlementAmount;
      const balanceAmount = Math.max(0, booking.totalAmount - paidAmount);

      const nextBooking = await tx.booking.update({
        where: { id: booking.id },
        data: {
          status: 'Checked-Out',
          paidAmount,
          balanceAmount,
          paymentStatus: balanceAmount === 0 ? 'Paid' : 'Partial',
        },
        include: { folioCharges: true },
      });

      if (booking.roomId || (booking.roomNumber && booking.roomNumber !== 'Unassigned')) {
        await tx.room.updateMany({
          where: { propertyId: req.propertyId, roomNumber: booking.roomNumber },
          data: {
            status: 'Dirty',
            housekeepingStatus: 'Dirty',
            currentGuestName: null,
            currentGuestPhone: null,
            currentBookingId: null,
            notes: 'Checkout complete. Housekeeping turnover needed.',
          },
        });

        await tx.housekeepingTask.upsert({
          where: { propertyId_roomNumber: { propertyId: req.propertyId, roomNumber: booking.roomNumber } },
          update: { status: 'Dirty', priority: 'Urgent Checkout', notes: `Checkout from ${booking.bookingCode}` },
          create: {
            propertyId: req.propertyId,
            roomNumber: booking.roomNumber,
            roomType: booking.roomType,
            status: 'Dirty',
            priority: 'Urgent Checkout',
            notes: `Checkout from ${booking.bookingCode}`,
          },
        });
      }

      if (settlementAmount > 0) {
        await tx.cashTransaction.create({
          data: {
            propertyId: req.propertyId,
            receiptNo: `REC-${Date.now()}-${Math.floor(Math.random() * 900)}`,
            mode: paymentMode.toUpperCase(),
            type: 'IN',
            amount: settlementAmount,
            guestName: booking.guestName,
            roomOrTable: `Room ${booking.roomNumber}`,
            source: `Checkout Settlement (${booking.bookingCode})`,
            createdBy: req.user.name,
          },
        });
      }

      const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
      const baseAmount = Math.round((booking.totalAmount / 1.12) * 100) / 100;
      const gst = Math.round((booking.totalAmount - baseAmount) * 100) / 100;

      const invoice = await tx.salesInvoice.create({
        data: {
          propertyId: req.propertyId,
          invoiceNo,
          guestName: booking.guestName,
          source: `Room ${booking.roomNumber} (${booking.roomType})`,
          sourceType: 'Room Booking',
          baseAmount,
          gst,
          totalAmount: booking.totalAmount,
          paymentMode,
          status: balanceAmount === 0 ? 'Paid' : 'Partial',
          itemsJson: JSON.stringify([{ name: `${booking.roomType} (${booking.bookingCode})`, qty: 1, amount: baseAmount }]),
        },
      });

      return { booking: serializeBooking(nextBooking), invoice };
    });

    emitPropertyEvent(req.propertyId, 'rooms:updated', { roomNumber: result.booking.roomNumber, status: 'Dirty' });
    emitPropertyEvent(req.propertyId, 'bookings:updated', result.booking);
    res.json({ success: true, item: result.booking, invoice: result.invoice });
  })
);

export default router;
