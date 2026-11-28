import { useMemo, useState } from 'react';
import {
  BedDouble, Bell, Building2, CalendarCheck2, CalendarDays, CalendarPlus, ChartNoAxesCombined, CircleDollarSign,
  ClipboardList, CreditCard, FileText, LayoutDashboard, LogOut, Menu, Receipt, Search, Settings, Sparkles, Users, X,
} from 'lucide-react';
import { StoreProvider, useStore } from '@/store';
import { Avatar, formatMoney } from '@/components/ui';
import Dashboard from '@/pages/Dashboard';
import RoomManagement from '@/pages/RoomManagement';
import RoomCategories from '@/pages/RoomCategories';
import Bookings from '@/pages/Bookings';
import BookingCalendar from '@/pages/BookingCalendar';
import Guests from '@/pages/Guests';
import CheckInOut from '@/pages/CheckInOut';
import Payments from '@/pages/Payments';
import Invoices from '@/pages/Invoices';
import Expenses from '@/pages/Expenses';
import Housekeeping from '@/pages/Housekeeping';
import StaffManagement from '@/pages/StaffManagement';
import Reports from '@/pages/Reports';
import SettingsPage from '@/pages/Settings';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  group: string;
}

const MENU: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, group: 'Operations' },
  { id: 'calendar', label: 'Booking Calendar', icon: <CalendarDays size={18} />, group: 'Operations' },
  { id: 'checkin', label: 'Check-in / Check-out', icon: <CalendarCheck2 size={18} />, group: 'Operations' },
  { id: 'bookings', label: 'Bookings', icon: <CalendarPlus size={18} />, group: 'Reservations' },
  { id: 'rooms', label: 'Room Management', icon: <BedDouble size={18} />, group: 'Reservations' },
  { id: 'categories', label: 'Room Categories', icon: <Sparkles size={18} />, group: 'Reservations' },
  { id: 'guests', label: 'Guests', icon: <Users size={18} />, group: 'Reservations' },
  { id: 'payments', label: 'Payments', icon: <CreditCard size={18} />, group: 'Finance' },
  { id: 'invoices', label: 'Invoices', icon: <FileText size={18} />, group: 'Finance' },
  { id: 'expenses', label: 'Expenses', icon: <Receipt size={18} />, group: 'Finance' },
  { id: 'housekeeping', label: 'Housekeeping', icon: <ClipboardList size={18} />, group: 'Property' },
  { id: 'staff', label: 'Staff Management', icon: <Building2 size={18} />, group: 'Property' },
  { id: 'reports', label: 'Reports', icon: <ChartNoAxesCombined size={18} />, group: 'Insights' },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} />, group: 'Insights' },
];

const GROUPS = ['Operations', 'Reservations', 'Finance', 'Property', 'Insights'];

const PAGE_TITLES: Record<string, { title: string; sub: string }> = {
  dashboard: { title: 'Dashboard', sub: "Here's what's happening at your property today" },
  rooms: { title: 'Room Management', sub: 'Track status and details of every room' },
  categories: { title: 'Room Categories', sub: 'Room types, pricing and amenities' },
  bookings: { title: 'Bookings', sub: 'All reservations across every channel' },
  calendar: { title: 'Booking Calendar', sub: 'Visual overview of arrivals, departures and stays' },
  guests: { title: 'Guests', sub: 'Your guest directory and contact records' },
  checkin: { title: 'Check-in / Check-out', sub: 'Front desk arrivals and departures for today' },
  payments: { title: 'Payments', sub: 'Transactions, deposits and outstanding balances' },
  invoices: { title: 'Invoices', sub: 'Billing documents and collection status' },
  expenses: { title: 'Expenses', sub: 'Operational costs and approval requests' },
  housekeeping: { title: 'Housekeeping', sub: 'Cleaning tasks and room readiness' },
  staff: { title: 'Staff Management', sub: 'Team directory, roles and shifts' },
  reports: { title: 'Reports', sub: 'Revenue, occupancy and performance analytics' },
  settings: { title: 'Settings', sub: 'Property configuration and preferences' },
};

function Shell() {
  const s = useStore();
  const [active, setActive] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = (id: string) => {
    setActive(id);
    setSidebarOpen(false);
  };

  const pendingBalance = useMemo(
    () => s.bookings.filter((b) => ['confirmed', 'checked_in'].includes(b.status)).reduce((sum, b) => sum + Math.max(0, b.totalAmount - b.paidAmount), 0),
    [s.bookings],
  );

  const arrivalsToday = s.bookings.filter((b) => b.checkIn === s.today && b.status === 'confirmed').length;
  const tasksPending = s.tasks.filter((t) => t.status === 'pending').length;

  const groups = useMemo(() => GROUPS.map((g) => ({ group: g, items: MENU.filter((m) => m.group === g) })), []);

  let page;
  switch (active) {
    case 'rooms': page = <RoomManagement />; break;
    case 'categories': page = <RoomCategories />; break;
    case 'bookings': page = <Bookings />; break;
    case 'calendar': page = <BookingCalendar />; break;
    case 'guests': page = <Guests />; break;
    case 'checkin': page = <CheckInOut />; break;
    case 'payments': page = <Payments />; break;
    case 'invoices': page = <Invoices />; break;
    case 'expenses': page = <Expenses />; break;
    case 'housekeeping': page = <Housekeeping />; break;
    case 'staff': page = <StaffManagement />; break;
    case 'reports': page = <Reports />; break;
    case 'settings': page = <SettingsPage />; break;
    default: page = <Dashboard onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden animate-fade-in" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-primary-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">
              <Building2 size={19} />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight">StayManage</p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-primary-300">Hotel Suite</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1 text-primary-300 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
          {groups.map(({ group, items }) => (
            <div key={group}>
              <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-primary-400/80">{group}</p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                        isActive
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'text-primary-100/80 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className={isActive ? 'text-white' : 'text-primary-300'}>{item.icon}</span>
                      {item.label}
                      {item.id === 'checkin' && arrivalsToday > 0 && (
                        <span className="ml-auto rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">{arrivalsToday}</span>
                      )}
                      {item.id === 'housekeeping' && tasksPending > 0 && (
                        <span className="ml-auto rounded-full bg-sky-400 px-1.5 py-0.5 text-[10px] font-bold text-sky-950">{tasksPending}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-lg bg-white/5 p-2.5">
            <Avatar name="Grace Mensah" className="h-9 w-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">Grace Mensah</p>
              <p className="text-[10px] text-primary-300">Front Office Manager</p>
            </div>
            <button className="rounded-lg p-1.5 text-primary-300 transition hover:bg-white/10 hover:text-white" aria-label="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-bold text-slate-800 sm:text-lg">{PAGE_TITLES[active]?.title}</h1>
            <p className="hidden truncate text-xs text-slate-400 sm:block">{PAGE_TITLES[active]?.sub}</p>
          </div>
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 md:flex">
            <Search size={15} className="text-slate-400" />
            <input placeholder="Quick search..." className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400" />
            <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 text-[10px] font-semibold text-slate-400">⌘K</kbd>
          </div>
          <button className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50" aria-label="Notifications">
            <Bell size={17} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
          </button>
          <div className="hidden items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 lg:flex">
            <CircleDollarSign size={15} />
            {formatMoney(pendingBalance)} pending
          </div>
        </header>

        <main key={active} className="mx-auto max-w-[1400px] p-4 sm:p-6 animate-slide-up">
          {page}
          <footer className="mt-8 pb-2 text-center text-[11px] text-slate-400">
            StayManage Hotel & Guest House Management System · Front desk date: {s.today}
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
