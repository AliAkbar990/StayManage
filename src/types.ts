export type RoomStatus = 'available' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
export type BookingStatus = 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show';
export type PaymentStatus = 'paid' | 'pending' | 'partial' | 'refunded';
export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'draft';
export type ExpenseCategory = 'Utilities' | 'Maintenance' | 'Supplies' | 'Salaries' | 'Marketing' | 'Other';
export type TaskPriority = 'low' | 'normal' | 'high';
export type StaffRole = 'Manager' | 'Receptionist' | 'Housekeeper' | 'Maintenance' | 'Accountant';

export interface RoomCategory {
  id: string;
  name: string;
  basePrice: number;
  capacity: number;
  amenities: string[];
  description: string;
}

export interface Room {
  id: string;
  number: string;
  floor: number;
  categoryId: string;
  status: RoomStatus;
  housekeepingNotes?: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  idNumber: string;
  address: string;
  vip: boolean;
  notes?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  guestId: string;
  roomId: string;
  checkIn: string; // yyyy-mm-dd
  checkOut: string;
  adults: number;
  children: number;
  status: BookingStatus;
  totalAmount: number;
  paidAmount: number;
  source: 'Direct' | 'Walk-in' | 'Booking.com' | 'Airbnb' | 'Phone' | 'Expedia';
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  guestName: string;
  amount: number;
  method: 'Cash' | 'Credit Card' | 'Bank Transfer' | 'Mobile Money';
  status: PaymentStatus;
  date: string;
  reference: string;
}

export interface Invoice {
  id: string;
  number: string;
  bookingId: string;
  guestName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
  items: { description: string; qty: number; unitPrice: number }[];
}

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paidBy: string;
  status: 'approved' | 'pending' | 'rejected';
}

export interface HousekeepingTask {
  id: string;
  roomId: string;
  taskType: 'Cleaning' | 'Inspection' | 'Maintenance' | 'Turndown';
  assignee: string;
  priority: TaskPriority;
  status: 'pending' | 'in_progress' | 'completed';
  notes?: string;
  scheduled: string;
}

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  email: string;
  phone: string;
  shift: 'Morning' | 'Evening' | 'Night' | 'Flexible';
  status: 'active' | 'on_leave' | 'inactive';
  joined: string;
}
