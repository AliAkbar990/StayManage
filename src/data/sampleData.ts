import type {
  Booking, Expense, Guest, HousekeepingTask, Invoice, Payment, Room, RoomCategory, Staff,
} from '../types';

export const roomCategories: RoomCategory[] = [
  { id: 'c1', name: 'Standard Room', basePrice: 90, capacity: 2, amenities: ['Wi-Fi', 'TV', 'AC', 'En-suite Bath'], description: 'Cozy room with all essential comforts for short stays.' },
  { id: 'c2', name: 'Deluxe Room', basePrice: 140, capacity: 3, amenities: ['Wi-Fi', 'Smart TV', 'AC', 'Mini Bar', 'Work Desk'], description: 'Spacious room with premium bedding and city view.' },
  { id: 'c3', name: 'Executive Suite', basePrice: 220, capacity: 4, amenities: ['Wi-Fi', 'Smart TV', 'AC', 'Mini Bar', 'Living Area', 'Bathtub'], description: 'Separate living area, ideal for business guests.' },
  { id: 'c4', name: 'Family Room', basePrice: 180, capacity: 5, amenities: ['Wi-Fi', 'Smart TV', 'AC', 'Kitchenette', 'Sofa Bed'], description: 'Two connected bedrooms, perfect for families.' },
  { id: 'c5', name: 'Single Room', basePrice: 65, capacity: 1, amenities: ['Wi-Fi', 'TV', 'Fan', 'Shared Bath'], description: 'Budget-friendly room for solo travelers.' },
];

export const rooms: Room[] = [
  { id: 'r101', number: '101', floor: 1, categoryId: 'c1', status: 'available' },
  { id: 'r102', number: '102', floor: 1, categoryId: 'c1', status: 'occupied' },
  { id: 'r103', number: '103', floor: 1, categoryId: 'c1', status: 'cleaning' },
  { id: 'r104', number: '104', floor: 1, categoryId: 'c1', status: 'available' },
  { id: 'r105', number: '105', floor: 1, categoryId: 'c5', status: 'occupied' },
  { id: 'r106', number: '106', floor: 1, categoryId: 'c5', status: 'maintenance' },
  { id: 'r201', number: '201', floor: 2, categoryId: 'c2', status: 'occupied' },
  { id: 'r202', number: '202', floor: 2, categoryId: 'c2', status: 'available' },
  { id: 'r203', number: '203', floor: 2, categoryId: 'c2', status: 'reserved' },
  { id: 'r204', number: '204', floor: 2, categoryId: 'c2', status: 'occupied' },
  { id: 'r205', number: '205', floor: 2, categoryId: 'c2', status: 'available' },
  { id: 'r301', number: '301', floor: 3, categoryId: 'c3', status: 'occupied' },
  { id: 'r302', number: '302', floor: 3, categoryId: 'c3', status: 'available' },
  { id: 'r303', number: '303', floor: 3, categoryId: 'c3', status: 'cleaning' },
  { id: 'r401', number: '401', floor: 4, categoryId: 'c4', status: 'occupied' },
  { id: 'r402', number: '402', floor: 4, categoryId: 'c4', status: 'available' },
  { id: 'r403', number: '403', floor: 4, categoryId: 'c4', status: 'reserved' },
  { id: 'r404', number: '404', floor: 4, categoryId: 'c4', status: 'available' },
];

export const guests: Guest[] = [
  { id: 'g1', name: 'Amara Okafor', email: 'amara.okafor@example.com', phone: '+234 802 551 0192', nationality: 'Nigerian', idNumber: 'NIN-4482-1190', address: '12 Adeola Odeku St, Lagos', vip: true, createdAt: '2025-02-14' },
  { id: 'g2', name: 'James Whitfield', email: 'j.whitfield@example.com', phone: '+44 7700 900431', nationality: 'British', idNumber: 'PPT-883920', address: '22 Baker Street, London', vip: false, createdAt: '2025-03-02' },
  { id: 'g3', name: 'Sofia Marchetti', email: 'sofia.m@example.it', phone: '+39 340 118 7742', nationality: 'Italian', idNumber: 'IT-772194', address: 'Via Roma 14, Milan', vip: false, createdAt: '2025-03-19' },
  { id: 'g4', name: 'David Chen', email: 'dchen@example.com', phone: '+65 8112 4477', nationality: 'Singaporean', idNumber: 'SG-551203', address: '8 Marina Blvd, Singapore', vip: true, createdAt: '2025-04-05' },
  { id: 'g5', name: 'Fatima Al-Hassan', email: 'fatima.ah@example.com', phone: '+971 50 224 8890', nationality: 'Emirati', idNumber: 'AE-330122', address: 'Al Wasl Rd, Dubai', vip: false, createdAt: '2025-04-22' },
  { id: 'g6', name: 'Lucas Oliveira', email: 'lucas.ol@example.com.br', phone: '+55 11 94422 3311', nationality: 'Brazilian', idNumber: 'BR-99110', address: 'Av. Paulista 900, São Paulo', vip: false, createdAt: '2025-05-11' },
  { id: 'g7', name: 'Emma Müller', email: 'emma.mueller@example.de', phone: '+49 151 2233 4455', nationality: 'German', idNumber: 'DE-442290', address: 'Hauptstraße 5, Berlin', vip: false, createdAt: '2025-05-30' },
  { id: 'g8', name: 'Raj Patel', email: 'raj.patel@example.in', phone: '+91 98200 12345', nationality: 'Indian', idNumber: 'IN-778901', address: 'MG Road, Bengaluru', vip: true, createdAt: '2025-06-08' },
  { id: 'g9', name: 'Chloé Laurent', email: 'chloe.l@example.fr', phone: '+33 6 12 44 87 90', nationality: 'French', idNumber: 'FR-221100', address: 'Rue Lafayette 30, Paris', vip: false, createdAt: '2025-06-25' },
  { id: 'g10', name: 'Michael Osei', email: 'm.osei@example.com', phone: '+233 24 887 2210', nationality: 'Ghanaian', idNumber: 'GH-110293', address: 'Oxford St, Accra', vip: false, createdAt: '2025-07-12' },
];

export const bookings: Booking[] = [
  { id: 'b1', guestId: 'g1', roomId: 'r102', checkIn: '2026-11-26', checkOut: '2026-11-30', adults: 2, children: 0, status: 'checked_in', totalAmount: 360, paidAmount: 360, source: 'Direct', createdAt: '2026-11-20' },
  { id: 'b2', guestId: 'g4', roomId: 'r301', checkIn: '2026-11-27', checkOut: '2026-12-01', adults: 2, children: 1, status: 'checked_in', totalAmount: 880, paidAmount: 500, source: 'Booking.com', createdAt: '2026-11-18' },
  { id: 'b3', guestId: 'g8', roomId: 'r401', checkIn: '2026-11-27', checkOut: '2026-11-29', adults: 3, children: 2, status: 'checked_in', totalAmount: 360, paidAmount: 360, source: 'Direct', createdAt: '2026-11-22' },
  { id: 'b4', guestId: 'g2', roomId: 'r105', checkIn: '2026-11-28', checkOut: '2026-12-02', adults: 1, children: 0, status: 'checked_in', totalAmount: 260, paidAmount: 100, source: 'Expedia', createdAt: '2026-11-24' },
  { id: 'b5', guestId: 'g5', roomId: 'r204', checkIn: '2026-11-28', checkOut: '2026-11-30', adults: 2, children: 0, status: 'checked_in', totalAmount: 280, paidAmount: 280, source: 'Phone', createdAt: '2026-11-23' },
  { id: 'b6', guestId: 'g3', roomId: 'r203', checkIn: '2026-11-29', checkOut: '2026-12-03', adults: 2, children: 0, status: 'confirmed', totalAmount: 560, paidAmount: 0, source: 'Airbnb', createdAt: '2026-11-21' },
  { id: 'b7', guestId: 'g9', roomId: 'r403', checkIn: '2026-11-30', checkOut: '2026-12-04', adults: 2, children: 1, status: 'confirmed', totalAmount: 720, paidAmount: 300, source: 'Booking.com', createdAt: '2026-11-19' },
  { id: 'b8', guestId: 'g7', roomId: 'r202', checkIn: '2026-12-02', checkOut: '2026-12-05', adults: 2, children: 0, status: 'confirmed', totalAmount: 420, paidAmount: 420, source: 'Direct', createdAt: '2026-11-15' },
  { id: 'b9', guestId: 'g6', roomId: 'r101', checkIn: '2026-12-05', checkOut: '2026-12-08', adults: 2, children: 0, status: 'confirmed', totalAmount: 270, paidAmount: 0, source: 'Direct', createdAt: '2026-11-25' },
  { id: 'b10', guestId: 'g10', roomId: 'r205', checkIn: '2026-11-24', checkOut: '2026-11-28', adults: 1, children: 0, status: 'checked_out', totalAmount: 560, paidAmount: 560, source: 'Walk-in', createdAt: '2026-11-23' },
  { id: 'b11', guestId: 'g2', roomId: 'r103', checkIn: '2026-11-20', checkOut: '2026-11-24', adults: 2, children: 0, status: 'checked_out', totalAmount: 360, paidAmount: 360, source: 'Direct', createdAt: '2026-11-12' },
  { id: 'b12', guestId: 'g5', roomId: 'r302', checkIn: '2026-11-18', checkOut: '2026-11-22', adults: 2, children: 0, status: 'checked_out', totalAmount: 880, paidAmount: 880, source: 'Phone', createdAt: '2026-11-10' },
  { id: 'b13', guestId: 'g6', roomId: 'r104', checkIn: '2026-11-28', checkOut: '2026-11-30', adults: 2, children: 0, status: 'confirmed', totalAmount: 180, paidAmount: 90, source: 'Walk-in', createdAt: '2026-11-27' },
  { id: 'b14', guestId: 'g3', roomId: 'r402', checkIn: '2026-12-08', checkOut: '2026-12-12', adults: 2, children: 3, status: 'confirmed', totalAmount: 720, paidAmount: 0, source: 'Airbnb', createdAt: '2026-11-26' },
  { id: 'b15', guestId: 'g1', roomId: 'r303', checkIn: '2026-12-10', checkOut: '2026-12-13', adults: 2, children: 0, status: 'confirmed', totalAmount: 660, paidAmount: 200, source: 'Direct', createdAt: '2026-11-26' },
];

export const payments: Payment[] = [
  { id: 'p1', bookingId: 'b1', guestName: 'Amara Okafor', amount: 360, method: 'Credit Card', status: 'paid', date: '2026-11-26', reference: 'TXN-90111' },
  { id: 'p2', bookingId: 'b2', guestName: 'David Chen', amount: 500, method: 'Bank Transfer', status: 'paid', date: '2026-11-26', reference: 'TXN-90112' },
  { id: 'p3', bookingId: 'b3', guestName: 'Raj Patel', amount: 360, method: 'Cash', status: 'paid', date: '2026-11-27', reference: 'TXN-90113' },
  { id: 'p4', bookingId: 'b4', guestName: 'James Whitfield', amount: 100, method: 'Mobile Money', status: 'paid', date: '2026-11-27', reference: 'TXN-90114' },
  { id: 'p5', bookingId: 'b5', guestName: 'Fatima Al-Hassan', amount: 280, method: 'Credit Card', status: 'paid', date: '2026-11-27', reference: 'TXN-90115' },
  { id: 'p6', bookingId: 'b7', guestName: 'Chloé Laurent', amount: 300, method: 'Credit Card', status: 'pending', date: '2026-11-27', reference: 'TXN-90116' },
  { id: 'p7', bookingId: 'b13', guestName: 'Lucas Oliveira', amount: 90, method: 'Cash', status: 'pending', date: '2026-11-28', reference: 'TXN-90117' },
  { id: 'p8', bookingId: 'b8', guestName: 'Emma Müller', amount: 420, method: 'Bank Transfer', status: 'paid', date: '2026-11-25', reference: 'TXN-90118' },
  { id: 'p9', bookingId: 'b10', guestName: 'Michael Osei', amount: 560, method: 'Credit Card', status: 'paid', date: '2026-11-24', reference: 'TXN-90119' },
  { id: 'p10', bookingId: 'b15', guestName: 'Amara Okafor', amount: 200, method: 'Mobile Money', status: 'partial', date: '2026-11-27', reference: 'TXN-90120' },
];

export const invoices: Invoice[] = [
  { id: 'i1', number: 'INV-2026-041', bookingId: 'b2', guestName: 'David Chen', issueDate: '2026-11-27', dueDate: '2026-12-01', amount: 880, status: 'pending', items: [{ description: 'Executive Suite x 4 nights', qty: 4, unitPrice: 220 }] },
  { id: 'i2', number: 'INV-2026-040', bookingId: 'b1', guestName: 'Amara Okafor', issueDate: '2026-11-26', dueDate: '2026-11-30', amount: 360, status: 'paid', items: [{ description: 'Standard Room x 4 nights', qty: 4, unitPrice: 90 }] },
  { id: 'i3', number: 'INV-2026-039', bookingId: 'b4', guestName: 'James Whitfield', issueDate: '2026-11-28', dueDate: '2026-12-02', amount: 260, status: 'overdue', items: [{ description: 'Single Room x 4 nights', qty: 4, unitPrice: 65 }] },
  { id: 'i4', number: 'INV-2026-038', bookingId: 'b7', guestName: 'Chloé Laurent', issueDate: '2026-11-28', dueDate: '2026-12-04', amount: 720, status: 'pending', items: [{ description: 'Family Room x 4 nights', qty: 4, unitPrice: 180 }] },
  { id: 'i5', number: 'INV-2026-037', bookingId: 'b10', guestName: 'Michael Osei', issueDate: '2026-11-24', dueDate: '2026-11-28', amount: 560, status: 'paid', items: [{ description: 'Deluxe Room x 4 nights', qty: 4, unitPrice: 140 }, { description: 'Airport transfer', qty: 1, unitPrice: 40 }] },
  { id: 'i6', number: 'INV-2026-036', bookingId: 'b12', guestName: 'Fatima Al-Hassan', issueDate: '2026-11-22', dueDate: '2026-11-22', amount: 880, status: 'paid', items: [{ description: 'Executive Suite x 4 nights', qty: 4, unitPrice: 220 }] },
  { id: 'i7', number: 'INV-2026-035', bookingId: 'b13', guestName: 'Lucas Oliveira', issueDate: '2026-11-28', dueDate: '2026-11-30', amount: 180, status: 'pending', items: [{ description: 'Standard Room x 2 nights', qty: 2, unitPrice: 90 }] },
];

export const expenses: Expense[] = [
  { id: 'e1', date: '2026-11-26', category: 'Utilities', description: 'November electricity bill', amount: 640, paidBy: 'Hotel Account', status: 'approved' },
  { id: 'e2', date: '2026-11-25', category: 'Supplies', description: 'Toiletries and amenity restock', amount: 310, paidBy: 'Marta Reyes', status: 'approved' },
  { id: 'e3', date: '2026-11-24', category: 'Maintenance', description: 'AC repair — Room 106', amount: 180, paidBy: 'Tomás Rivera', status: 'approved' },
  { id: 'e4', date: '2026-11-23', category: 'Marketing', description: 'Social media campaign boost', amount: 250, paidBy: 'Hotel Account', status: 'pending' },
  { id: 'e5', date: '2026-11-22', category: 'Salaries', description: 'Housekeeping weekly payroll', amount: 1450, paidBy: 'Hotel Account', status: 'approved' },
  { id: 'e6', date: '2026-11-21', category: 'Supplies', description: 'Linen replacement (12 sets)', amount: 420, paidBy: 'Marta Reyes', status: 'approved' },
  { id: 'e7', date: '2026-11-20', category: 'Other', description: 'Guest shuttle fuel', amount: 95, paidBy: 'Tomás Rivera', status: 'rejected' },
  { id: 'e8', date: '2026-11-19', category: 'Utilities', description: 'Water supply quarterly fee', amount: 275, paidBy: 'Hotel Account', status: 'approved' },
];

export const housekeepingTasks: HousekeepingTask[] = [
  { id: 'h1', roomId: 'r103', taskType: 'Cleaning', assignee: 'Marta Reyes', priority: 'high', status: 'pending', notes: 'Guest departing at 11:00', scheduled: '2026-11-28' },
  { id: 'h2', roomId: 'r303', taskType: 'Cleaning', assignee: 'Ana Duarte', priority: 'high', status: 'in_progress', notes: 'Deep clean after checkout', scheduled: '2026-11-28' },
  { id: 'h3', roomId: 'r106', taskType: 'Maintenance', assignee: 'Tomás Rivera', priority: 'high', status: 'in_progress', notes: 'Replace AC compressor', scheduled: '2026-11-28' },
  { id: 'h4', roomId: 'r102', taskType: 'Turndown', assignee: 'Ana Duarte', priority: 'normal', status: 'pending', scheduled: '2026-11-28' },
  { id: 'h5', roomId: 'r301', taskType: 'Inspection', assignee: 'Marta Reyes', priority: 'normal', status: 'pending', notes: 'Minibar restock check', scheduled: '2026-11-29' },
  { id: 'h6', roomId: 'r104', taskType: 'Cleaning', assignee: 'Ana Duarte', priority: 'low', status: 'completed', scheduled: '2026-11-27' },
  { id: 'h7', roomId: 'r302', taskType: 'Cleaning', assignee: 'Marta Reyes', priority: 'normal', status: 'completed', scheduled: '2026-11-26' },
  { id: 'h8', roomId: 'r205', taskType: 'Inspection', assignee: 'Tomás Rivera', priority: 'low', status: 'completed', scheduled: '2026-11-26' },
];

export const staff: Staff[] = [
  { id: 's1', name: 'Grace Mensah', role: 'Manager', email: 'grace.m@staymanage.io', phone: '+233 20 111 2233', shift: 'Morning', status: 'active', joined: '2023-01-09' },
  { id: 's2', name: 'Marta Reyes', role: 'Housekeeper', email: 'marta.r@staymanage.io', phone: '+34 611 220 118', shift: 'Morning', status: 'active', joined: '2023-03-14' },
  { id: 's3', name: 'Tomás Rivera', role: 'Maintenance', email: 'tomas.r@staymanage.io', phone: '+34 622 847 905', shift: 'Flexible', status: 'active', joined: '2023-06-02' },
  { id: 's4', name: 'Nadia Hassan', role: 'Receptionist', email: 'nadia.h@staymanage.io', phone: '+971 55 909 1122', shift: 'Evening', status: 'active', joined: '2024-02-18' },
  { id: 's5', name: 'Peter Osei', role: 'Receptionist', email: 'peter.o@staymanage.io', phone: '+233 24 555 8080', shift: 'Night', status: 'on_leave', joined: '2024-05-27' },
  { id: 's6', name: 'Ana Duarte', role: 'Housekeeper', email: 'ana.d@staymanage.io', phone: '+351 912 445 220', shift: 'Morning', status: 'active', joined: '2024-08-11' },
  { id: 's7', name: 'Kevin Otieno', role: 'Accountant', email: 'kevin.o@staymanage.io', phone: '+254 722 330 119', shift: 'Flexible', status: 'active', joined: '2024-01-15' },
];
