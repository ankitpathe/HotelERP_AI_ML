import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import prisma from '../src/config/db.js';

const app = createApp();

let ownerToken = '';
let staffToken = '';

test.after(async () => {
  await prisma.$disconnect();
});

test('GET /api/health returns service status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('Auth: Staff PIN login, invalid elevation PIN rejection, and valid Owner login', async () => {
  // Staff PIN login
  const staffRes = await request(app).post('/api/auth/login').send({
    propertyCode: 'HOTEL-ABC',
    method: 'PIN',
    pin: '1111',
  });
  assert.equal(staffRes.status, 200);
  assert.equal(staffRes.body.user.role, 'STAFF');
  staffToken = staffRes.body.token;

  // Staff upward elevation without valid PIN must fail
  const badElevate = await request(app)
    .post('/api/auth/switch-role')
    .set('Authorization', `Bearer ${staffToken}`)
    .send({ targetRole: 'OWNER', pin: '0000' });
  assert.equal(badElevate.status, 403);

  // Staff blocked from owner-only endpoint (/api/staff)
  const denied = await request(app).get('/api/staff').set('Authorization', `Bearer ${staffToken}`);
  assert.equal(denied.status, 403);

  // Owner password login
  const ownerRes = await request(app).post('/api/auth/login').send({
    propertyCode: 'HOTEL-ABC',
    method: 'PASSWORD',
    email: 'rahul.sharma@abcgrand.com',
    password: 'Password@123',
  });
  assert.equal(ownerRes.status, 200);
  assert.equal(ownerRes.body.user.role, 'OWNER');
  ownerToken = ownerRes.body.token;
});

test('Rooms, Bookings, Check-In, Folio Charge, and Check-Out lifecycle', async () => {
  // Find an available room first
  const availRes = await request(app)
    .get('/api/rooms/availability')
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(availRes.status, 200);
  assert.ok(availRes.body.items.length > 0);
  const chosenRoom = availRes.body.items[0].roomNumber;

  // Create booking
  const bookRes = await request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      guestName: 'Test Guest Alpha',
      phone: '+91 90000 11111',
      roomNumber: chosenRoom,
      checkInDate: '2026-12-10',
      checkOutDate: '2026-12-12',
      ratePerNight: 3200,
      totalAmount: 6400,
      paidAmount: 2000,
    });
  assert.equal(bookRes.status, 201);
  const bookingId = bookRes.body.item.id;
  assert.equal(bookRes.body.item.balanceAmount, 4400);

  // Check-in
  const checkInRes = await request(app)
    .post(`/api/bookings/${bookingId}/check-in`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ roomNumber: chosenRoom, advancePayment: 400, paymentMode: 'UPI' });
  assert.equal(checkInRes.status, 200);
  assert.equal(checkInRes.body.item.status, 'Checked-In');
  assert.equal(checkInRes.body.item.balanceAmount, 4000);

  // Post a POS folio charge
  const chargeRes = await request(app)
    .post('/api/bookings/folios/charge')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      roomNumber: chosenRoom,
      bookingId,
      amount: 500,
      description: 'Room Service Dinner',
    });
  assert.equal(chargeRes.status, 201);

  // Check-out & verify Dirty room + invoice generation
  const checkOutRes = await request(app)
    .post(`/api/bookings/${bookingId}/check-out`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ settlementAmount: 4500, paymentMode: 'UPI' });
  assert.equal(checkOutRes.status, 200);
  assert.equal(checkOutRes.body.item.status, 'Checked-Out');
  assert.equal(checkOutRes.body.item.balanceAmount, 0);
  assert.ok(checkOutRes.body.invoice.invoiceNo);
});

test('POS Order, KOT Fire with Recipe Stock Deduction, Cancel Stock Reversal, and Public QR Menu', async () => {
  // Read initial paneer stock (DAI001)
  const invBeforeRes = await request(app).get('/api/inventory').set('Authorization', `Bearer ${ownerToken}`);
  const paneerBefore = invBeforeRes.body.items.find((i) => i.sku === 'DAI001');
  assert.ok(paneerBefore);

  // Fire KOT for 2 Paneer Butter Masala (180g each => 0.36 kg)
  const kotRes = await request(app)
    .post('/api/kot')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      destination: 'Table T-04',
      tableCode: 'T4',
      items: [{ code: '101', name: 'Paneer Butter Masala', portion: 'Full', qty: 2 }],
    });
  assert.equal(kotRes.status, 201);
  assert.ok(kotRes.body.deductedItems.some((d) => d.sku === 'DAI001'));

  const invAfterFire = await request(app).get('/api/inventory').set('Authorization', `Bearer ${ownerToken}`);
  const paneerAfterFire = invAfterFire.body.items.find((i) => i.sku === 'DAI001');
  assert.ok(paneerAfterFire.currentStock < paneerBefore.currentStock);

  // Cancel KOT and confirm stock reversal
  const cancelRes = await request(app)
    .post(`/api/kot/${kotRes.body.item.id}/cancel`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ reason: 'Guest changed order' });
  assert.equal(cancelRes.status, 200);

  const invAfterCancel = await request(app).get('/api/inventory').set('Authorization', `Bearer ${ownerToken}`);
  const paneerAfterCancel = invAfterCancel.body.items.find((i) => i.sku === 'DAI001');
  assert.equal(paneerAfterCancel.currentStock, paneerBefore.currentStock);

  // Public QR Room Menu GET & POST order (unauthenticated)
  const qrGet = await request(app).get('/api/public/room-menu/101');
  assert.equal(qrGet.status, 200);
  assert.ok(qrGet.body.menuItems.length > 0);

  const qrPost = await request(app)
    .post('/api/public/room-menu/101/orders')
    .send({
      guestName: 'QR Test Guest',
      items: [{ code: '001', name: 'Masala Dosa', rate: 120, qty: 2 }],
    });
  assert.equal(qrPost.status, 201);
  assert.ok(qrPost.body.kotNumber);
});

test('Operations, Finance, Reports, and Signup provisioning work end-to-end', async () => {
  const hkRes = await request(app)
    .post('/api/operations/housekeeping')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ roomNumber: '106', status: 'Clean', assignedTo: 'Sunita Devi' });
  assert.equal(hkRes.status, 201);

  const expRes = await request(app)
    .post('/api/finance/expenses')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ category: 'Maintenance', payee: 'Test Hardware', baseAmount: 450 });
  assert.equal(expRes.status, 201);

  const reportRes = await request(app)
    .get('/api/finance/reports/dashboard')
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(reportRes.status, 200);
  assert.ok(reportRes.body.roomMetrics.total >= 12);

  // Signup creates isolated new property
  const signupRes = await request(app)
    .post('/api/auth/signup')
    .send({
      propertyName: 'Royal Test Retreat',
      roomCount: 8,
      gmName: 'Anil Test',
      email: `owner-${Date.now()}@royaltest.com`,
      password: 'Password@123',
      pin: '5544',
    });
  assert.equal(signupRes.status, 201);
  assert.ok(signupRes.body.token);
  assert.equal(signupRes.body.user.role, 'OWNER');
});
