import { useMemo } from 'react';
import {
  ArrowRight, BedDouble, CalendarCheck, CalendarX2, CheckCircle2, CircleDollarSign, DoorOpen, LogIn, LogOut,
} from 'lucide-react';
import { BarChart, DonutChart } from '@/components/charts';
import { Avatar, EmptyState, ProgressBar, SectionCard, StatCard, StatusBadge, formatDate, formatMoney } from '@/components/ui';
import { guestName, roomNumber, useStore } from '@/store';

export default function Dashboard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const s = useStore();

  const stats = useMemo(() => {
    const available = s.rooms.filter((r) => r.status === 'available').length;
    const occupied = s.rooms.filter((r) => r.status === 'occupied').length;
    const todayCheckIns = s.bookings.filter((b) => b.checkIn === s.today && b.status === 'confirmed').length;
    const todayCheckOuts = s.bookings.filter((b) => b.checkOut === s.today && b.status === 'checked_in').length;
    const todayRevenue = s.payments.filter((p) => p.date === s.today && p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
    const pendingPayments = s.bookings
      .filter((b) => ['confirmed', 'checked_in'].includes(b.status) && b.totalAmount - b.paidAmount > 0)
      .reduce((sum, b) => sum + (b.totalAmount - b.paidAmount), 0);
    return { available, occupied, todayCheckIns, todayCheckOuts, todayRevenue, pendingPayments };
  }, [s.rooms, s.bookings, s.payments, s.today]);

  const occupancyRate = s.rooms.length > 0 ? Math.round((stats.occupied / s.rooms.length) * 100) : 0;

  const statusDonut = useMemo(() => [
    { label: 'Occupied', value: stats.occupied, color: '#225470' },
    { label: 'Available', value: stats.available, color: '#34d399' },
    { label: 'Reserved', value: s.rooms.filter((r) => r.status === 'reserved').length, color: '#fbbf24' },
    { label: 'Cleaning', value: s.rooms.filter((r) => r.status === 'cleaning').length, color: '#38bdf8' },
    { label: 'Maintenance', value: s.rooms.filter((r) => r.status === 'maintenance').length, color: '#94a3b8' },
  ], [s.rooms, stats.occupied, stats.available]);

  const revenueWeek = useMemo(() => {
    const days = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    return days.map((label, i) => ({
      label,
      value: s.payments
        .filter((p) => p.status === 'paid' && p.date === `2026-11-${22 + i}`)
        .reduce((sum, p) => sum + p.amount, 0),
    }));
  }, [s.payments]);

  const recentBookings = useMemo(
    () => [...s.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    [s.bookings],
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-6">
        <StatCard label="Total Rooms" value={String(s.rooms.length)} icon={<BedDouble size={20} />} trend={0} />
        <StatCard label="Available" value={String(stats.available)} icon={<CheckCircle2 size={20} />} accent="bg-emerald-50 text-emerald-600" sub={`${s.rooms.length ? Math.round((stats.available / s.rooms.length) * 100) : 0}% of inventory`} />
        <StatCard label="Occupied" value={String(stats.occupied)} icon={<DoorOpen size={20} />} accent="bg-rose-50 text-rose-600" sub={`${occupancyRate}% occupancy`} />
        <StatCard label="Today's Check-ins" value={String(stats.todayCheckIns)} icon={<LogIn size={20} />} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Today's Check-outs" value={String(stats.todayCheckOuts)} icon={<LogOut size={20} />} accent="bg-sky-50 text-sky-600" />
        <StatCard label="Today's Revenue" value={formatMoney(stats.todayRevenue)} icon={<CircleDollarSign size={20} />} accent="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          title="Room Occupancy Overview"
          className="lg:col-span-2"
          action={
            <button onClick={() => onNavigate('rooms')} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 transition hover:gap-1.5">
              View rooms <ArrowRight size={13} />
            </button>
          }
        >
          <div className="p-4 sm:p-5">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Current occupancy</p>
                <p className="text-3xl font-bold text-slate-800">{occupancyRate}%</p>
              </div>
              <p className="text-xs text-slate-400">{stats.occupied} of {s.rooms.length} rooms occupied</p>
            </div>
            <ProgressBar value={occupancyRate} className="mb-6 h-3" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {statusDonut.map((d) => (
                <div key={d.label} className="rounded-lg bg-slate-50 px-3 py-2.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.label}
                  </span>
                  <p className="mt-0.5 text-lg font-bold text-slate-800">{d.value}</p>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Pending Payments" action={<span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600">{formatMoney(stats.pendingPayments)}</span>}>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-bold text-slate-800">{formatMoney(stats.pendingPayments)}</p>
            <p className="mb-4 text-xs text-slate-400">outstanding across all active bookings</p>
            <ul className="space-y-3">
              {s.bookings
                .filter((b) => ['confirmed', 'checked_in'].includes(b.status) && b.totalAmount - b.paidAmount > 0)
                .slice(0, 4)
                .map((b) => {
                  const due = b.totalAmount - b.paidAmount;
                  return (
                    <li key={b.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-700">{guestName(s.guests, b.guestId)}</p>
                        <p className="text-[11px] text-slate-400">Room {roomNumber(s.rooms, b.roomId)}</p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-rose-600">{formatMoney(due)}</span>
                    </li>
                  );
                })}
            </ul>
            <button
              onClick={() => onNavigate('payments')}
              className="mt-4 w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
            >
              Go to Payments
            </button>
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Revenue — Last 7 Days">
          <div className="p-4 pt-5 sm:p-5">
            <BarChart data={revenueWeek} format={(v) => formatMoney(v)} />
          </div>
        </SectionCard>
        <SectionCard title="Rooms by Status">
          <div className="p-4 sm:p-5">
            <DonutChart data={statusDonut} size={150} thickness={22} centerLabel="Rooms" />
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Bookings"
          action={
            <button onClick={() => onNavigate('bookings')} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 transition hover:gap-1.5">
              View all <ArrowRight size={13} />
            </button>
          }
        >
          <ul className="divide-y divide-slate-100">
            {recentBookings.map((b) => (
              <li key={b.id} className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
                <Avatar name={guestName(s.guests, b.guestId)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-700">{guestName(s.guests, b.guestId)}</p>
                  <p className="text-[11px] text-slate-400">
                    Rm {roomNumber(s.rooms, b.roomId)} · {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </li>
            ))}
            {recentBookings.length === 0 && <EmptyState icon={<CalendarX2 size={20} />} title="No bookings yet" />}
          </ul>
        </SectionCard>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => onNavigate('checkin')}
          className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-card transition hover:border-primary-300 hover:shadow-pop"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarCheck size={22} /></span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-slate-800">Today's Arrivals</span>
            <span className="block text-xs text-slate-400">{stats.todayCheckIns} guest{stats.todayCheckIns === 1 ? '' : 's'} arriving today</span>
          </span>
          <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-primary-600" />
        </button>
        <button
          onClick={() => onNavigate('checkin')}
          className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-card transition hover:border-primary-300 hover:shadow-pop"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-50 text-sky-600"><CalendarCheck size={22} /></span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-slate-800">Today's Departures</span>
            <span className="block text-xs text-slate-400">{stats.todayCheckOuts} guest{stats.todayCheckOuts === 1 ? '' : 's'} checking out</span>
          </span>
          <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-primary-600" />
        </button>
      </div>
    </div>
  );
}
