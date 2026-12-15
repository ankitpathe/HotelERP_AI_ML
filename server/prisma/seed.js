import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from '../src/config/db.js';
import { seedStarterPropertyDataTx } from '../src/utils/seedPropertyDefaults.js';

async function seed() {
  const property = await prisma.property.upsert({
    where: { code: 'HOTEL-ABC' },
    update: {},
    create: {
      code: 'HOTEL-ABC',
      name: 'ABC Grand Hotel',
      propertyType: 'Luxury Hotel',
      cityLocation: 'Chhindwara, MP',
      phone: '+91 7162 245890',
      email: 'desk@abcgrand.com',
      gstin: '23AAACA1234D1Z8',
      currency: '₹',
      roomCount: 84,
      plan: 'Enterprise PRO',
      status: 'ACTIVE',
    },
  });

  await prisma.$transaction(async (tx) => {
    await seedStarterPropertyDataTx(tx, property, { roomCount: 18 });
  });

  // Update sample room statuses for realistic initial room rack
  const sampleRoomUpdates = [
    { roomNumber: '101', status: 'Occupied', housekeepingStatus: 'Clean', currentGuestName: 'Vikramaditya Roy', currentGuestPhone: '+91 98231 44510' },
    { roomNumber: '102', status: 'Occupied', housekeepingStatus: 'Clean', currentGuestName: 'Amit Verma', currentGuestPhone: '+91 98201 22340' },
    { roomNumber: '104', status: 'Reserved', housekeepingStatus: 'Clean', currentGuestName: 'Vikramaditya Roy', currentGuestPhone: '+91 98231 44510' },
    { roomNumber: '106', status: 'Dirty', housekeepingStatus: 'Dirty' },
    { roomNumber: '204', status: 'Dirty', housekeepingStatus: 'Dirty' },
  ];
  for (const upd of sampleRoomUpdates) {
    await prisma.room.updateMany({
      where: { propertyId: property.id, roomNumber: upd.roomNumber },
      data: upd,
    });
  }

  // Users (Owner, Manager, Staff, Super Admin)
  const users = [
    {
      empCode: 'EMP-1042',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@abcgrand.com',
      phone: '+91 98260 11001',
      password: 'Password@123',
      pin: '8899',
      role: 'OWNER',
      customRoleName: 'Admin',
      department: 'Management',
    },
    {
      empCode: 'EMP-1043',
      name: 'Priya Nair',
      email: 'manager@abcgrand.com',
      phone: '+91 98260 11002',
      password: 'Password@123',
      pin: '2026',
      role: 'MANAGER',
      customRoleName: 'Front Office',
      department: 'Front Office',
    },
    {
      empCode: 'EMP-1044',
      name: 'Ramesh Verma',
      email: 'operator@hotel.com',
      phone: '+91 98260 11003',
      password: 'Password@123',
      pin: '1111',
      role: 'STAFF',
      customRoleName: 'Front Office',
      department: 'Front Office',
    },
    {
      empCode: 'EMP-0001',
      name: 'Pench Platform Ops',
      email: 'superadmin@pench.com',
      phone: '+91 99999 00001',
      password: 'SuperAdmin@2026',
      pin: '9999',
      role: 'SUPER_ADMIN',
      customRoleName: 'Admin',
      department: 'Platform Ops',
    },
  ];

  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    const pinHash = await bcrypt.hash(u.pin, 10);
    await prisma.user.upsert({
      where: { propertyId_email: { propertyId: property.id, email: u.email } },
      update: {},
      create: {
        propertyId: property.id,
        empCode: u.empCode,
        name: u.name,
        email: u.email,
        phone: u.phone,
        passwordHash,
        pinHash,
        role: u.role,
        customRoleName: u.customRoleName,
        department: u.department,
      },
    });
  }

  // Seed Inventory Items & Recipes so POS/KOT auto-deduction works out of the box
  const inventorySeeds = [
    { sku: 'DAI001', name: 'Paneer Fresh Block', category: 'Dairy', department: 'Kitchen & F&B', unit: 'kg', currentStock: 18, reorderLevel: 5, costPerUnit: 360, location: 'Cold Storage / Deep Freezer' },
    { sku: 'DAI003', name: 'Amul Butter', category: 'Dairy', department: 'Kitchen & F&B', unit: 'kg', currentStock: 12, reorderLevel: 3, costPerUnit: 520, location: 'Cold Storage / Deep Freezer' },
    { sku: 'DAI004', name: 'Fresh Dairy Cream', category: 'Dairy', department: 'Kitchen & F&B', unit: 'l', currentStock: 10, reorderLevel: 3, costPerUnit: 220, location: 'Cold Storage / Deep Freezer' },
    { sku: 'VEG001', name: 'Tomato Hybrid Fresh', category: 'Vegetables', department: 'Kitchen & F&B', unit: 'kg', currentStock: 25, reorderLevel: 8, costPerUnit: 40, location: 'Vegetable Bin' },
    { sku: 'GRA001', name: 'Basmati Rice Aged', category: 'Grains & Pulses', department: 'Kitchen & F&B', unit: 'kg', currentStock: 60, reorderLevel: 15, costPerUnit: 110, location: 'Dry Pantry Shelf' },
    { sku: 'STK-01', name: 'Luxury Toiletries Kit (5-in-1)', category: 'Guest Toiletries', department: 'Housekeeping & Laundry', unit: 'Boxes', currentStock: 14, reorderLevel: 50, costPerUnit: 180, location: 'Linen Room Rack', supplierName: 'Kavita Hospitality Supplies' },
  ];

  for (const inv of inventorySeeds) {
    await prisma.inventoryItem.upsert({
      where: { propertyId_sku: { propertyId: property.id, sku: inv.sku } },
      update: {},
      create: { propertyId: property.id, ...inv },
    });
  }

  const existingRecipe = await prisma.recipe.findFirst({ where: { propertyId: property.id } });
  if (!existingRecipe) {
    await prisma.recipe.create({
      data: {
        propertyId: property.id,
        dishName: 'Paneer Butter Masala',
        linkedMenuItemCode: '101',
        category: 'Main Course',
        yieldQty: 1,
        yieldUnit: 'Portion',
        costPerPortion: 92,
        ingredientsJson: JSON.stringify([
          { sku: 'DAI001', name: 'Paneer Fresh Block', qty: 180, unit: 'g' },
          { sku: 'DAI003', name: 'Amul Butter', qty: 25, unit: 'g' },
          { sku: 'DAI004', name: 'Fresh Dairy Cream', qty: 30, unit: 'ml' },
          { sku: 'VEG001', name: 'Tomato Hybrid Fresh', qty: 120, unit: 'g' },
        ]),
        aliasesJson: JSON.stringify(['Paneer Makhani']),
      },
    });
  }

  // Seed sample bookings
  const bookings = [
    {
      bookingCode: 'BK-9024',
      roomNumber: '101',
      roomType: 'Deluxe King',
      guestName: 'Vikramaditya Roy',
      phone: '+91 98231 44510',
      checkInDate: '2026-11-29',
      checkOutDate: '2026-12-01',
      channel: 'MakeMyTrip',
      status: 'Checked-In',
      ratePerNight: 3200,
      totalAmount: 6400,
      paidAmount: 4000,
      balanceAmount: 2400,
      paymentStatus: 'Partial',
      vip: true,
    },
    {
      bookingCode: 'BK-9025',
      roomNumber: '202',
      roomType: 'Deluxe King',
      guestName: 'Dr. Sunita Deshmukh',
      phone: '+91 94220 88712',
      checkInDate: '2026-11-30',
      checkOutDate: '2026-12-02',
      channel: 'Direct Call',
      status: 'Confirmed',
      ratePerNight: 3500,
      totalAmount: 7000,
      paidAmount: 0,
      balanceAmount: 7000,
      paymentStatus: 'Due on Desk',
    },
  ];
  for (const bk of bookings) {
    const room = await prisma.room.findFirst({ where: { propertyId: property.id, roomNumber: bk.roomNumber } });
    await prisma.booking.upsert({
      where: { propertyId_bookingCode: { propertyId: property.id, bookingCode: bk.bookingCode } },
      update: {},
      create: {
        propertyId: property.id,
        roomId: room?.id || null,
        ...bk,
      },
    });
  }

  // Seed Suppliers, Housekeeping, Maintenance, Cash & Expenses
  const existingSupplier = await prisma.supplier.findFirst({ where: { propertyId: property.id } });
  if (!existingSupplier) {
    await prisma.supplier.createMany({
      data: [
        { propertyId: property.id, name: 'Kavita Hospitality Supplies', phone: '+91 98261 44110', department: 'Housekeeping & Laundry', state: 'Madhya Pradesh', balanceDue: 18500 },
        { propertyId: property.id, name: 'Chhindwara Sabzi Mandi', phone: '+91 98261 45890', department: 'Kitchen & F&B', state: 'Madhya Pradesh', balanceDue: 0 },
      ],
    });
  }

  await prisma.housekeepingTask.upsert({
    where: { propertyId_roomNumber: { propertyId: property.id, roomNumber: '106' } },
    update: {},
    create: {
      propertyId: property.id,
      roomNumber: '106',
      roomType: 'Standard Twin',
      floor: 'Ground Floor',
      status: 'Dirty',
      priority: 'Urgent Checkout',
      assignedTo: 'Sunita Devi',
    },
  });

  await prisma.maintenanceRequest.upsert({
    where: { propertyId_code: { propertyId: property.id, code: 'MR-2026-001' } },
    update: {},
    create: {
      propertyId: property.id,
      code: 'MR-2026-001',
      area: 'Guest Rooms',
      roomNumber: '101',
      assetType: 'AC / Cooling',
      brand: 'Daikin',
      title: 'AC not cooling properly',
      description: 'Room 101 guest reported AC blowing warm air.',
      priority: 'High',
      status: 'Pending',
      assignedTo: 'Amit Kumar',
    },
  });

  await prisma.cashTransaction.upsert({
    where: { propertyId_receiptNo: { propertyId: property.id, receiptNo: 'REC-2026-8801' } },
    update: {},
    create: {
      propertyId: property.id,
      receiptNo: 'REC-2026-8801',
      mode: 'CASH',
      type: 'FLOAT',
      amount: 5000,
      guestName: 'Shift Handover',
      roomOrTable: 'Cash Drawer',
      source: 'Opening Cash Float Drawer',
      shiftDate: '2026-11-30',
      createdBy: 'Rahul Sharma',
    },
  });

  await prisma.expense.upsert({
    where: { propertyId_voucherNo: { propertyId: property.id, voucherNo: 'VCH-2026-101' } },
    update: {},
    create: {
      propertyId: property.id,
      voucherNo: 'VCH-2026-101',
      date: '2026-11-30',
      category: 'Kitchen & Groceries',
      subCategory: 'Dairy & Fresh Vegetables',
      payee: 'Chhindwara Sabzi Mandi',
      description: 'Fresh dairy & vegetables for breakfast buffet',
      baseAmount: 1850,
      gstRate: '0%',
      gstAmount: 0,
      totalAmount: 1850,
      paymentMode: 'CASH',
      department: 'Kitchen & F&B',
    },
  });

  console.log(`Seeded property ${property.code} (${property.name}) successfully.`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
