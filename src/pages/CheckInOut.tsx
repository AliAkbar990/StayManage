import { useMemo, useState } from 'react';
import { CalendarClock, LogIn, LogOut, Search } from 'lucide-react';
import { Avatar, EmptyState, SectionCard, StatusBadge, formatDate, formatMoney, nightsBetween } from '@/components/ui';
import { guestName, roomNumber, useStore } from '@/store';

export default function CheckInOut() {
  const s = useStore();
  const [tab, setTab] = useState<'arrivals' | 'departures' | 'inhouse'>('arrivals');
  const [search, setSearch] = useState('');

  const arrivals = useMemo(() => s.bookings.filter((b) => b.status === 'confirmed' && b.checkIn <= s.today), [s.bookings, s.today]);
  const departures = useMemo(() => s.bookings.filter((b) => b.status === 'checked_in' && b.checkOut <= s.today), [s.bookings, s.today]);
  const inHouse = useMemo(() => s.bookings.filter((b) => b.status === 'checked_in'), [s.bookings]);

  const lists = { arrivals, departures, inhouse: inHouse };
  const list = useMemo(() => {
    const q = search.toLowerCase();
    return lists[tab].filter((b) => guestName(s.guests, b.guestId).toLowerCase().includes(q) || roomNumber(s.rooms, b.roomId).includes(q));
  }, [lists, tab, search, s.guests, s.rooms]);

  const tabs = [
    { id: 'arrivals' as const, label: "Today's Arrivals", count: arrivals.length, icon: <LogIn size={15} /> },
    { id: 'departures' as const, label: "Today's Departures", count: departures.length, icon: <LogOut size={15} /> },
    { id: 'inhouse' as const, label: 'In-House Guests', count: inHouse.length, icon: <CalendarClock size={15} /> },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
              tab === t.id ? 'border-primary-600 bg-primary-50/60 ring-2 ring-primary-600/15' : 'border-slate-200 bg-white shadow-card hover:border-primary-300'
            }`}
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tab === t.id ? 'bg-primary-700 text-white' : 'bg-slate-100 text-slate-500'}`}>{t.icon}</span>
            <span>
              <span className="block text-xs font-semibold text-slate-500">{t.label}</span>
              <span className="block text-xl font-bold text-slate-800">{t.count}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search guest or room..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <p className="text-xs text-slate-400">Front desk date: <span className="font-semibold text-slate-600">{formatDate(s.today)}</span></p>
      </div>

      <SectionCard>
        <ul className="divide-y divide-slate-100">
          {list.map((b) => {
            const balance = b.totalAmount - b.paidAmount;
            return (
              <li key={b.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <Avatar name={guestName(s.guests, b.guestId)} className="h-10 w-10" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    {guestName(s.guests, b.guestId)}
                    <StatusBadge status={b.status} />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Room {roomNumber(s.rooms, b.roomId)} · {formatDate(b.checkIn)} → {formatDate(b.checkOut)} · {nightsBetween(b.checkIn, b.checkOut)} night{nightsBetween(b.checkIn, b.checkOut) === 1 ? '' : 's'} · {b.adults + b.children} guest{b.adults + b.children === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  {balance > 0 ? (
                    <p className="text-xs font-bold text-rose-600">{formatMoney(balance)} due</p>
                  ) : (
                    <p className="text-xs font-bold text-emerald-600">Fully paid</p>
                  )}
                  <p className="text-[11px] text-slate-400">{formatMoney(b.totalAmount)} total</p>
                </div>
                <div className="flex gap-2 sm:ml-4">
                  {tab === 'arrivals' && (
                    <button
                      onClick={() => s.checkIn(b.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <LogIn size={14} /> Check In
                    </button>
                  )}
                  {tab === 'departures' && (
                    <button
                      onClick={() => {
                        if (balance > 0 && !window.confirm(`This guest still owes ${formatMoney(balance)}. Check out anyway?`)) return;
                        s.checkOut(b.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
                    >
                      <LogOut size={14} /> Check Out
                    </button>
                  )}
                  {tab === 'inhouse' && (
                    <button
                      onClick={() => {
                        if (b.checkOut > s.today && !window.confirm('Guest is scheduled for a later date. Check out early?')) return;
                        if (balance > 0 && !window.confirm(`This guest still owes ${formatMoney(balance)}. Check out anyway?`)) return;
                        s.checkOut(b.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-400 hover:text-sky-700"
                    >
                      <LogOut size={14} /> Early Check Out
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {list.length === 0 && (
          <EmptyState
            icon={<CalendarClock size={20} />}
            title={tab === 'arrivals' ? 'No pending arrivals' : tab === 'departures' ? 'No departures today' : 'No in-house guests'}
            hint="New bookings will appear here automatically."
          />
        )}
      </SectionCard>
    </div>
  );
}
