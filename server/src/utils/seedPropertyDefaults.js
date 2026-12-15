import bcrypt from 'bcryptjs';

const DEFAULT_ROLES = [
  { name: 'Admin', color: 'rose', description: 'Full system access. All modules and settings' },
  { name: 'Front Office', color: 'blue', description: 'Front desk operations, reservations, check-in/check-out and guest management' },
  { name: 'Restaurant', color: 'amber', description: 'POS, KOT and restaurant management' },
  { name: 'Kitchen', color: 'amber', description: 'KOT management. Food preparation view' },
  { name: 'Housekeeping', color: 'emerald', description: 'Room status and cleaning. Housekeeping tasks' },
  { name: 'Accounts', color: 'purple', description: 'Billing, payments and reports. Financial management' },
];

const DEFAULT_ROOM_TYPES = [
  { name: 'Standard Twin', baseRate: 2800, otaRate: 3000, maxGuests: 2, bedType: '2 Single Beds', amenities: ['WiFi', 'AC', 'TV'] },
  { name: 'Deluxe King', baseRate: 3200, otaRate: 3400, maxGuests: 2, bedType: '1 King Bed', amenities: ['WiFi', 'AC', 'TV', 'Breakfast'] },
  { name: 'Executive Suite', baseRate: 5500, otaRate: 5900, maxGuests: 4, bedType: '1 King + Living Area', amenities: ['WiFi', 'AC', 'TV', 'Mini Bar', 'Breakfast'] },
  { name: 'Presidential Suite', baseRate: 9800, otaRate: 10500, maxGuests: 4, bedType: 'Master King + Lounge', amenities: ['All Inclusive', 'Butler', 'Airport Pickup'] },
];

const DEFAULT_POS_TABLES = [
  { tableCode: 'T1', name: 'Table T-01', section: 'Ground', capacity: 4 },
  { tableCode: 'T2', name: 'Table T-02', section: 'Ground', capacity: 4 },
  { tableCode: 'T3', name: 'Table T-03', section: 'Ground', capacity: 2 },
  { tableCode: 'T4', name: 'Table T-04', section: 'AC Hall', capacity: 4 },
  { tableCode: 'T6', name: 'Table T-06', section: 'Ground', capacity: 6 },
  { tableCode: 'T7', name: 'Table T-07', section: 'AC Hall', capacity: 4 },
  { tableCode: 'T9', name: 'Table T-09', section: 'AC Hall', capacity: 4 },
  { tableCode: 'T11', name: 'Table T-11', section: 'AC Hall', capacity: 6 },
  { tableCode: 'T13', name: 'Table T-13', section: 'Terrace', capacity: 4 },
  { tableCode: 'T15', name: 'Table T-15', section: 'Terrace', capacity: 4 },
  { tableCode: 'T16', name: 'Table T-16', section: 'Terrace', capacity: 6 },
];

const DEFAULT_MENU_ITEMS = [
  { code: '001', name: 'Masala Dosa', category: 'Breakfast', isVeg: true, hasPortions: false, halfRate: 0, rate: 120, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '002', name: 'Idli Sambar', category: 'Breakfast', isVeg: true, hasPortions: false, halfRate: 0, rate: 90, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '005', name: 'Masala Tea', category: 'Beverages', isVeg: true, hasPortions: false, halfRate: 0, rate: 30, taxRate: 5, station: 'Bakery & Pantry' },
  { code: '006', name: 'Cold Coffee with Ice Cream', category: 'Beverages', isVeg: true, hasPortions: false, halfRate: 0, rate: 140, taxRate: 5, station: 'Bakery & Pantry' },
  { code: '101', name: 'Paneer Butter Masala', category: 'Main Course', isVeg: true, hasPortions: true, halfRate: 150, rate: 260, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '102', name: 'Dal Makhani', category: 'Main Course', isVeg: true, hasPortions: true, halfRate: 130, rate: 220, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '103', name: 'Butter Chicken Grand Heritage', category: 'Main Course', isVeg: false, hasPortions: true, halfRate: 210, rate: 340, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '107', name: 'Butter Garlic Naan', category: 'Breads', isVeg: true, hasPortions: false, halfRate: 0, rate: 65, taxRate: 5, station: 'Tandoor & Breads' },
  { code: '201', name: 'Subz Dum Biryani Handi', category: 'Rice & Biryani', isVeg: true, hasPortions: true, halfRate: 150, rate: 240, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '202', name: 'Hyderabadi Dum Biryani (Chicken)', category: 'Rice & Biryani', isVeg: false, hasPortions: true, halfRate: 210, rate: 320, taxRate: 5, station: 'Main Hot Kitchen' },
  { code: '301', name: 'Gulab Jamun with Rabdi', category: 'Desserts', isVeg: true, hasPortions: false, halfRate: 0, rate: 110, taxRate: 5, station: 'Bakery & Pantry' },
];

/**
 * Seeds starter roles, room types, rooms, tables, menu items and property settings inside a Prisma transaction.
 */
export async function seedStarterPropertyDataTx(tx, property, { roomCount = 12 } = {}) {
  for (const r of DEFAULT_ROLES) {
    await tx.role.upsert({
      where: { propertyId_name: { propertyId: property.id, name: r.name } },
      update: {},
      create: {
        propertyId: property.id,
        name: r.name,
        color: r.color,
        description: r.description,
        permissionsJson: JSON.stringify({}),
      },
    });
  }

  for (const rt of DEFAULT_ROOM_TYPES) {
    await tx.roomType.upsert({
      where: { propertyId_name: { propertyId: property.id, name: rt.name } },
      update: {},
      create: {
        propertyId: property.id,
        name: rt.name,
        baseRate: rt.baseRate,
        otaRate: rt.otaRate,
        maxGuests: rt.maxGuests,
        bedType: rt.bedType,
        amenitiesJson: JSON.stringify(rt.amenities),
      },
    });
  }

  const existingRoomCount = await tx.room.count({ where: { propertyId: property.id } });
  if (existingRoomCount === 0) {
    const countToCreate = Math.min(Math.max(Number(roomCount) || 12, 4), 24);
    for (let i = 0; i < countToCreate; i += 1) {
      const floorNum = Math.floor(i / 6) + 1;
      const roomNum = `${floorNum}0${(i % 6) + 1}`;
      const type = DEFAULT_ROOM_TYPES[i % DEFAULT_ROOM_TYPES.length];
      await tx.room.create({
        data: {
          propertyId: property.id,
          roomNumber: roomNum,
          floor: floorNum === 1 ? 'Ground Floor' : `${floorNum} Floor`,
          type: type.name,
          status: 'Available',
          housekeepingStatus: 'Clean',
          rate: type.baseRate,
          basePrice: type.baseRate,
          maxGuests: type.maxGuests,
          bed: type.bedType,
          otaDynamicRate: type.otaRate,
        },
      });
    }
  }

  for (const t of DEFAULT_POS_TABLES) {
    await tx.posTable.upsert({
      where: { propertyId_tableCode: { propertyId: property.id, tableCode: t.tableCode } },
      update: {},
      create: { propertyId: property.id, ...t, status: 'Vacant' },
    });
  }

  for (const item of DEFAULT_MENU_ITEMS) {
    await tx.menuItem.upsert({
      where: { propertyId_code: { propertyId: property.id, code: item.code } },
      update: {},
      create: { propertyId: property.id, ...item },
    });
  }

  await tx.propertySetting.upsert({
    where: { propertyId_section: { propertyId: property.id, section: 'hotel-property' } },
    update: {},
    create: {
      propertyId: property.id,
      section: 'hotel-property',
      dataJson: JSON.stringify({
        hotelName: property.name,
        code: property.code,
        cityLocation: property.cityLocation,
        phone: property.phone,
        email: property.email,
        gstin: property.gstin,
        currency: property.currency,
        checkInTime: '12:00 PM',
        checkOutTime: '11:00 AM',
      }),
    },
  });
}

export async function hashSecret(value) {
  return bcrypt.hash(String(value), 10);
}
