/**
 * Room Folio & Booking Balance Synchronization Service
 */
export async function postRoomChargeTx(
  tx,
  { propertyId, roomNumber, bookingId = null, dept = 'Restaurant (POS)', billNo = '', description = '', amount, items = [], postedBy = 'System' }
) {
  const numericAmount = Number(amount) || 0;

  // Find active checked-in booking for room if bookingId not supplied
  let targetBooking = null;
  if (bookingId) {
    targetBooking = await tx.booking.findFirst({ where: { id: bookingId, propertyId } });
  } else if (roomNumber) {
    targetBooking = await tx.booking.findFirst({
      where: { propertyId, roomNumber: String(roomNumber), status: 'Checked-In' },
      orderBy: { updatedAt: 'desc' },
    });
  }

  const charge = await tx.folioCharge.create({
    data: {
      propertyId,
      bookingId: targetBooking?.id || null,
      roomNumber: String(roomNumber || targetBooking?.roomNumber || ''),
      dept,
      billNo: billNo || `CHG-${Date.now()}`,
      description: description || `${dept} Charge`,
      amount: numericAmount,
      itemsJson: JSON.stringify(items || []),
      postedBy,
    },
  });

  if (targetBooking) {
    const nextTotal = targetBooking.totalAmount + numericAmount;
    const nextBalance = Math.max(0, nextTotal - targetBooking.paidAmount);
    await tx.booking.update({
      where: { id: targetBooking.id },
      data: {
        totalAmount: nextTotal,
        balanceAmount: nextBalance,
        paymentStatus: nextBalance === 0 ? 'Paid' : targetBooking.paidAmount > 0 ? 'Partial' : 'Pending',
      },
    });
  }

  return { charge, booking: targetBooking };
}
