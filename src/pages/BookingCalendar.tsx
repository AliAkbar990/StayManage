import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Avatar, SectionCard, StatusBadge, formatDate, formatMoney } from '@/components/ui';
import { guestName, useStore } from '@/store';

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface CalendarBooking {
  id: string;
  guestId: string;
  roomId: string;
  date: string;
  type: 'arrival' | 'departure' | 'in_house';
}

export default function BookingCalendar() {
  const s = useStore();
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>(s.today);

  const viewDate = useMemo(() => {
    const d = new Date('2026-11-01T00:00:00');
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const startPad = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list: (string | null)[] = Array(startPad).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      list.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [year, month]);

  const bookingsByDate = useMemo(() => {
    const map: Record<string, CalendarBooking[]> = {};
    for (const b of s.bookings) {
      if (['cancelled', 'no_show'].includes(b.status)) continue;
      const push = (date: string, type: CalendarBooking['type']) => {
        (map[date] ??= []).push({ id: b.id, guestId: b.guestId, roomId: b.roomId, date, type });
      };
      push(b.checkIn, 'arrival');
      push(b.checkOut, 'departure');
      let cur = new Date(b.checkIn + 'T00:00:00');
      const end = new Date(b.checkOut + 'T00:00:00');
      cur.setDate(cur.getDate() + 1);
      while (cur < end) {
        push(cur.toISOString().slice(0, 10), 'in_house');
        cur.setDate(cur.getDate() + 1);
      }
    }
    return map;
  }, [s.bookings]);

  const monthBookings = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return Object.entries(bookingsByDate)
      .filter(([date]) => date.startsWith(prefix))
      .flatMap(([, items]) => items)
      .filter((b, i, arr) => arr.findIndex((x) => x.id === b.id && x.type === b.type) === i);
  }, [bookingsByDate, year, month]);

  const selectedItems = selectedDay ? bookingsByDate[selectedDay] ?? [] : [];

  const dotStyle: Record<CalendarBooking['type'], string> = {
    arrival: 'bg-emerald-500',
    departure: 'bg-rose-500',
    in_house: 'bg-primary-500',
  };

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <SectionCard className="xl:col-span-2">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <CalendarDays size={16} className="text-primary-600" /> {monthLabel}
          </h3>
          <div className="flex items-center gap-1">
            <button onClick={() => setMonthOffset(monthOffset - 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50" aria-label="Previous month"><ChevronLeft size={15} /></button>
            <button onClick={() => setMonthOffset(0)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-50">Today</button>
            <button onClick={() => setMonthOffset(monthOffset + 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50" aria-label="Next month"><ChevronRight size={15} /></button>
          </div>
        </div>
        <div className="p-3 sm:p-4">
          <div className="mb-1 grid grid-cols-7 gap-1 text-center">
            {DAY_NAMES.map((d) => <span key={d} className="py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((date, i) => {
              if (!date) return <div key={`pad-${i}`} className="min-h-[64px] rounded-lg bg-slate-50/40 sm:min-h-[84px]" />;
              const items = bookingsByDate[date] ?? [];
              const arrivals = items.filter((x) => x.type === 'arrival');
              const departures = items.filter((x) => x.type === 'departure');
              const isToday = date === s.today;
              const isSelected = date === selectedDay;
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDay(date)}
                  className={`flex min-h-[64px] flex-col gap-1 rounded-lg border p-1.5 text-left transition sm:min-h-[84px] ${
                    isSelected ? 'border-primary-600 ring-2 ring-primary-600/20' : 'border-slate-200 hover:border-primary-300'
                  }`}
                >
                  <span className={`text-[11px] font-bold ${isToday ? 'flex h-5 w-5 items-center justify-center rounded-full bg-primary-700 text-white' : 'text-slate-600'}`}>
                    {Number(date.slice(-2))}
                  </span>
                  <span className="flex flex-wrap gap-1">
                    {arrivals.length > 0 && (
                      <span className="rounded bg-emerald-50 px-1 text-[9px] font-bold text-emerald-600">+{arrivals.length} in</span>
                    )}
                    {departures.length > 0 && (
                      <span className="rounded bg-rose-50 px-1 text-[9px] font-bold text-rose-600">{departures.length} out</span>
                    )}
                  </span>
                  <span className="mt-auto flex gap-0.5">
                    {items.filter((x) => x.type === 'in_house').length > 0 && (
                      <span className="rounded bg-primary-50 px-1 text-[9px] font-bold text-primary-700">{items.filter((x) => x.type === 'in_house').length} stay</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 border-t border-slate-100 px-4 py-3 text-[11px] font-medium text-slate-500 sm:px-5">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Arrivals</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> Departures</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary-500" /> In-house stays</span>
        </div>
      </SectionCard>

      <SectionCard
        title={selectedDay ? `Day Details — ${formatDate(selectedDay)}` : 'Day Details'}
        action={selectedDay && <button onClick={() => setSelectedDay(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label="Clear selection"><X size={14} /></button>}
      >
        <div className="p-4 sm:p-5">
          {!selectedDay && <p className="py-8 text-center text-xs text-slate-400">Select a day on the calendar to see arrivals, departures and in-house guests.</p>}
          {selectedDay && selectedItems.length === 0 && <p className="py-8 text-center text-xs text-slate-400">No activity on this day.</p>}
          <ul className="space-y-3">
            {selectedItems.map((item) => {
              const booking = s.bookings.find((b) => b.id === item.id);
              if (!booking) return null;
              return (
                <li key={`${item.id}-${item.type}`} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-primary-200">
                  <Avatar name={guestName(s.guests, item.guestId)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-700">{guestName(s.guests, item.guestId)}</p>
                    <p className="text-[11px] text-slate-400">
                      Room {s.rooms.find((r) => r.id === item.roomId)?.number} · {formatMoney(booking.totalAmount)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.type === 'arrival' ? 'bg-emerald-50 text-emerald-600' : item.type === 'departure' ? 'bg-rose-50 text-rose-600' : 'bg-primary-50 text-primary-700'}`}>
                    {item.type === 'arrival' ? 'Arrival' : item.type === 'departure' ? 'Departure' : 'In-house'}
                  </span>
                </li>
              );
            })}
          </ul>
          {monthBookings.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">This month: {monthBookings.length} events</p>
              <div className="flex flex-wrap gap-1.5">
                {monthBookings.slice(0, 8).map((m) => (
                  <span key={`${m.id}-${m.type}`} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {s.rooms.find((r) => r.id === m.roomId)?.number} · {guestName(s.guests, m.guestId).split(' ')[0]}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
