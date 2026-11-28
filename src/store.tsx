import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type {
  Booking, Expense, Guest, HousekeepingTask, Invoice, Payment, Room, RoomCategory, Staff,
} from './types';
import * as seed from './data/sampleData';

const today = '2026-11-28';

interface StoreShape {
  today: string;
  rooms: Room[];
  categories: RoomCategory[];
  guests: Guest[];
  bookings: Booking[];
  payments: Payment[];
  invoices: Invoice[];
  expenses: Expense[];
  tasks: HousekeepingTask[];
  staff: Staff[];
  addBooking: (b: Omit<Booking, 'id' | 'createdAt' | 'paidAmount'>) => Booking;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  checkIn: (bookingId: string) => void;
  checkOut: (bookingId: string) => void;
  cancelBooking: (bookingId: string) => void;
  addGuest: (g: Omit<Guest, 'id' | 'createdAt'>) => void;
  updateGuest: (id: string, patch: Partial<Guest>) => void;
  deleteGuest: (id: string) => void;
  addRoom: (r: Omit<Room, 'id'>) => void;
  updateRoom: (id: string, patch: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  addCategory: (c: Omit<RoomCategory, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<RoomCategory>) => void;
  deleteCategory: (id: string) => void;
  addPayment: (p: Omit<Payment, 'id' | 'reference'>) => void;
  updatePaymentStatus: (id: string, status: Payment['status']) => void;
  addInvoice: (i: Omit<Invoice, 'id'>) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status']) => void;
  deleteInvoice: (id: string) => void;
  addExpense: (e: Omit<Expense, 'id'>) => void;
  updateExpenseStatus: (id: string, status: Expense['status']) => void;
  deleteExpense: (id: string) => void;
  addTask: (t: Omit<HousekeepingTask, 'id'>) => void;
  updateTask: (id: string, patch: Partial<HousekeepingTask>) => void;
  deleteTask: (id: string) => void;
  addStaff: (s: Omit<Staff, 'id'>) => void;
  updateStaff: (id: string, patch: Partial<Staff>) => void;
  deleteStaff: (id: string) => void;
}

const StoreContext = createContext<StoreShape | null>(null);

let counter = 100;
const nextId = (prefix: string) => `${prefix}${++counter}`;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>(seed.rooms);
  const [categories, setCategories] = useState<RoomCategory[]>(seed.roomCategories);
  const [guests, setGuests] = useState<Guest[]>(seed.guests);
  const [bookings, setBookings] = useState<Booking[]>(seed.bookings);
  const [payments, setPayments] = useState<Payment[]>(seed.payments);
  const [invoices, setInvoices] = useState<Invoice[]>(seed.invoices);
  const [expenses, setExpenses] = useState<Expense[]>(seed.expenses);
  const [tasks, setTasks] = useState<HousekeepingTask[]>(seed.housekeepingTasks);
  const [staff, setStaff] = useState<Staff[]>(seed.staff);

  const addBooking: StoreShape['addBooking'] = useCallback((b) => {
    const booking: Booking = { ...b, id: nextId('b'), paidAmount: 0, createdAt: today };
    setBookings((prev) => [booking, ...prev]);
    return booking;
  }, []);

  const updateBooking: StoreShape['updateBooking'] = useCallback((id, patch) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }, []);

  const checkIn: StoreShape['checkIn'] = useCallback((bookingId) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'checked_in' } : b)));
    const booking = bookings.find((b) => b.id === bookingId);
    if (booking) setRooms((prev) => prev.map((r) => (r.id === booking.roomId ? { ...r, status: 'occupied' } : r)));
  }, [bookings]);

  const checkOut: StoreShape['checkOut'] = useCallback((bookingId) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'checked_out' } : b)));
    const booking = bookings.find((b) => b.id === bookingId);
    if (booking) setRooms((prev) => prev.map((r) => (r.id === booking.roomId ? { ...r, status: 'cleaning' } : r)));
  }, [bookings]);

  const cancelBooking: StoreShape['cancelBooking'] = useCallback((bookingId) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)));
    const booking = bookings.find((b) => b.id === bookingId);
    if (booking) setRooms((prev) => prev.map((r) => (r.id === booking.roomId && r.status === 'reserved' ? { ...r, status: 'available' } : r)));
  }, [bookings]);

  const addGuest: StoreShape['addGuest'] = useCallback((g) => {
    setGuests((prev) => [{ ...g, id: nextId('g'), createdAt: today }, ...prev]);
  }, []);

  const updateGuest: StoreShape['updateGuest'] = useCallback((id, patch) => {
    setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);

  const deleteGuest: StoreShape['deleteGuest'] = useCallback((id) => {
    setGuests((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const addRoom: StoreShape['addRoom'] = useCallback((r) => {
    setRooms((prev) => [...prev, { ...r, id: nextId('r') }]);
  }, []);

  const updateRoom: StoreShape['updateRoom'] = useCallback((id, patch) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const deleteRoom: StoreShape['deleteRoom'] = useCallback((id) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const addCategory: StoreShape['addCategory'] = useCallback((c) => {
    setCategories((prev) => [...prev, { ...c, id: nextId('c') }]);
  }, []);

  const updateCategory: StoreShape['updateCategory'] = useCallback((id, patch) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteCategory: StoreShape['deleteCategory'] = useCallback((id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addPayment: StoreShape['addPayment'] = useCallback((p) => {
    setPayments((prev) => [{ ...p, id: nextId('p'), reference: `TXN-${Math.floor(90000 + Math.random() * 9999)}` }, ...prev]);
  }, []);

  const updatePaymentStatus: StoreShape['updatePaymentStatus'] = useCallback((id, status) => {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }, []);

  const addInvoice: StoreShape['addInvoice'] = useCallback((i) => {
    setInvoices((prev) => [{ ...i, id: nextId('i') }, ...prev]);
  }, []);

  const updateInvoiceStatus: StoreShape['updateInvoiceStatus'] = useCallback((id, status) => {
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  }, []);

  const deleteInvoice: StoreShape['deleteInvoice'] = useCallback((id) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addExpense: StoreShape['addExpense'] = useCallback((e) => {
    setExpenses((prev) => [{ ...e, id: nextId('e') }, ...prev]);
  }, []);

  const updateExpenseStatus: StoreShape['updateExpenseStatus'] = useCallback((id, status) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  }, []);

  const deleteExpense: StoreShape['deleteExpense'] = useCallback((id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addTask: StoreShape['addTask'] = useCallback((t) => {
    setTasks((prev) => [{ ...t, id: nextId('h') }, ...prev]);
  }, []);

  const updateTask: StoreShape['updateTask'] = useCallback((id, patch) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const deleteTask: StoreShape['deleteTask'] = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addStaff: StoreShape['addStaff'] = useCallback((s) => {
    setStaff((prev) => [...prev, { ...s, id: nextId('s') }]);
  }, []);

  const updateStaff: StoreShape['updateStaff'] = useCallback((id, patch) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const deleteStaff: StoreShape['deleteStaff'] = useCallback((id) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const value = useMemo<StoreShape>(() => ({
    today, rooms, categories, guests, bookings, payments, invoices, expenses, tasks, staff,
    addBooking, updateBooking, checkIn, checkOut, cancelBooking,
    addGuest, updateGuest, deleteGuest,
    addRoom, updateRoom, deleteRoom,
    addCategory, updateCategory, deleteCategory,
    addPayment, updatePaymentStatus,
    addInvoice, updateInvoiceStatus, deleteInvoice,
    addExpense, updateExpenseStatus, deleteExpense,
    addTask, updateTask, deleteTask,
    addStaff, updateStaff, deleteStaff,
  }), [rooms, categories, guests, bookings, payments, invoices, expenses, tasks, staff,
    addBooking, updateBooking, checkIn, checkOut, cancelBooking,
    addGuest, updateGuest, deleteGuest, addRoom, updateRoom, deleteRoom,
    addCategory, updateCategory, deleteCategory, addPayment, updatePaymentStatus,
    addInvoice, updateInvoiceStatus, deleteInvoice, addExpense, updateExpenseStatus, deleteExpense,
    addTask, updateTask, deleteTask, addStaff, updateStaff, deleteStaff]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreShape {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function guestName(guests: Guest[], guestId: string): string {
  return guests.find((g) => g.id === guestId)?.name ?? 'Unknown guest';
}

export function roomNumber(rooms: Room[], roomId: string): string {
  return rooms.find((r) => r.id === roomId)?.number ?? '—';
}

export function categoryName(categories: RoomCategory[], categoryId: string): string {
  return categories.find((c) => c.id === categoryId)?.name ?? '—';
}
