import { useMemo, useState } from 'react';
import { CalendarPlus, Download, Eye, Search, XCircle } from 'lucide-react';
import Modal from '@/components/Modal';
import { Avatar, EmptyState, SectionCard, StatusBadge, downloadCsv, formatDate, formatMoney, nightsBetween } from '@/components/ui';
import { guestName, roomNumber, useStore } from '@/store';
import type { BookingStatus } from '@/types';

const STATUSES: BookingStatus[] = ['confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'];

interface FormState {
  guestId: string; roomId: string; checkIn: string; checkOut: string;
  adults: number; children: number; source: string; notes: string;
}

export default function Bookings() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>({
    guestId: '', roomId: '', checkIn: s.today, checkOut: '', adults: 2, children: 0, source: 'Direct', notes: '',
  });
  const perPage = 8;

  const sources = useMemo(() => [...new Set(s.bookings.map((b) => b.source))], [s.bookings]);

  const filtered = useMemo(() => s.bookings.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch = guestName(s.guests, b.guestId).toLowerCase().includes(q) || roomNumber(s.rooms, b.roomId).includes(q);
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    const matchSource = sourceFilter === 'all' || b.source === sourceFilter;
    return matchSearch && matchStatus && matchSource;
  }), [s.bookings, s.guests, s.rooms, search, statusFilter, sourceFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const detail = s.bookings.find((b) => b.id === detailId) ?? null;

  const openAdd = () => {
    setForm({ guestId: s.guests[0]?.id ?? '', roomId: s.rooms.find((r) => r.status === 'available')?.id ?? s.rooms[0]?.id ?? '', checkIn: s.today, checkOut: '', adults: 2, children: 0, source: 'Direct', notes: '' });
    setModalOpen(true);
  };

  const estimatedTotal = useMemo(() => {
    if (!form.checkIn || !form.checkOut || !form.roomId) return 0;
    const cat = s.categories.find((c) => c.id === s.rooms.find((r) => r.id === form.roomId)?.categoryId);
    return (cat?.basePrice ?? 0) * nightsBetween(form.checkIn, form.checkOut);
  }, [form.checkIn, form.checkOut, form.roomId, s.categories, s.rooms]);

  const save = () => {
    if (!form.guestId || !form.roomId || !form.checkIn || !form.checkOut) return;
    s.addBooking({
      guestId: form.guestId, roomId: form.roomId, checkIn: form.checkIn, checkOut: form.checkOut,
      adults: Number(form.adults), children: Number(form.children), status: 'confirmed',
      totalAmount: estimatedTotal, source: form.source as never, notes: form.notes || undefined,
    });
    setModalOpen(false);
  };

  const exportCsv = () => {
    downloadCsv('bookings.csv', ['ID', 'Guest', 'Room', 'Check-in', 'Check-out', 'Nights', 'Status', 'Total', 'Paid', 'Source'],
      filtered.map((b) => [b.id, guestName(s.guests, b.guestId), roomNumber(s.rooms, b.roomId), b.checkIn, b.checkOut, nightsBetween(b.checkIn, b.checkOut), b.status, b.totalAmount, b.paidAmount, b.source]));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search guest or room..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="input sm:w-40" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">All statuses</option>
            {STATUSES.map((st) => <option key={st} value={st}>{st.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
          </select>
          <select className="input sm:w-40" value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}>
            <option value="all">All sources</option>
            {sources.map((src) => <option key={src} value={src}>{src}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-300 hover:text-primary-700">
            <Download size={15} /> Export
          </button>
          <button onClick={openAdd} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
            <CalendarPlus size={16} /> New Booking
          </button>
        </div>
      </div>

      <SectionCard>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className="th">Guest</th>
                <th className="th">Room</th>
                <th className="th">Check-in</th>
                <th className="th">Check-out</th>
                <th className="th">Nights</th>
                <th className="th">Status</th>
                <th className="th">Total</th>
                <th className="th">Balance</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((b) => {
                const balance = b.totalAmount - b.paidAmount;
                return (
                  <tr key={b.id} className="transition hover:bg-slate-50/70">
                    <td className="td">
                      <span className="flex items-center gap-2.5">
                        <Avatar name={guestName(s.guests, b.guestId)} />
                        <span>
                          <span className="block font-semibold text-slate-800">{guestName(s.guests, b.guestId)}</span>
                          <span className="block text-[11px] text-slate-400">{b.source}</span>
                        </span>
                      </span>
                    </td>
                    <td className="td font-medium">Room {roomNumber(s.rooms, b.roomId)}</td>
                    <td className="td">{formatDate(b.checkIn)}</td>
                    <td className="td">{formatDate(b.checkOut)}</td>
                    <td className="td">{nightsBetween(b.checkIn, b.checkOut)}</td>
                    <td className="td"><StatusBadge status={b.status} /></td>
                    <td className="td font-semibold">{formatMoney(b.totalAmount)}</td>
                    <td className={`td font-semibold ${balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{balance > 0 ? formatMoney(balance) : 'Settled'}</td>
                    <td className="td text-right">
                      <span className="inline-flex gap-1">
                        <button onClick={() => setDetailId(b.id)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-primary-50 hover:text-primary-700" aria-label="View booking"><Eye size={15} /></button>
                        {['confirmed', 'checked_in'].includes(b.status) && (
                          <button onClick={() => window.confirm('Cancel this booking?') && s.cancelBooking(b.id)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label="Cancel booking"><XCircle size={15} /></button>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {paged.length === 0 && <EmptyState icon={<CalendarPlus size={20} />} title="No bookings found" hint="Try changing the filters or create a new booking." />}
        </div>
        {filtered.length > perPage && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>Showing {(safePage - 1) * perPage + 1}–{Math.min(safePage * perPage, filtered.length)} of {filtered.length}</span>
            <div className="flex gap-1">
              <button onClick={() => setPage(safePage - 1)} disabled={safePage === 1} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium transition hover:bg-slate-50 disabled:opacity-40">Previous</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={`rounded-lg px-3 py-1.5 font-medium transition ${p === safePage ? 'bg-primary-700 text-white' : 'border border-slate-200 hover:bg-slate-50'}`}>{p}</button>
              ))}
              <button onClick={() => setPage(safePage + 1)} disabled={safePage === totalPages} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium transition hover:bg-slate-50 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </SectionCard>

      <Modal open={!!detail} onClose={() => setDetailId(null)} title="Booking Details" wide>
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={guestName(s.guests, detail.guestId)} className="h-11 w-11 text-sm" />
                <div>
                  <p className="text-sm font-bold text-slate-800">{guestName(s.guests, detail.guestId)}</p>
                  <p className="text-xs text-slate-400">{s.guests.find((g) => g.id === detail.guestId)?.email}</p>
                </div>
              </div>
              <StatusBadge status={detail.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
              {[
                ['Room', `Room ${roomNumber(s.rooms, detail.roomId)}`],
                ['Nights', String(nightsBetween(detail.checkIn, detail.checkOut))],
                ['Guests', `${detail.adults} adult${detail.adults === 1 ? '' : 's'}${detail.children ? `, ${detail.children} child${detail.children === 1 ? '' : 'ren'}` : ''}`],
                ['Check-in', formatDate(detail.checkIn)],
                ['Check-out', formatDate(detail.checkOut)],
                ['Source', detail.source],
                ['Total', formatMoney(detail.totalAmount)],
                ['Paid', formatMoney(detail.paidAmount)],
                ['Balance', formatMoney(Math.max(0, detail.totalAmount - detail.paidAmount))],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{k}</p>
                  <p className="mt-0.5 font-semibold text-slate-700">{v}</p>
                </div>
              ))}
            </div>
            {detail.notes && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Note: {detail.notes}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              {detail.status === 'confirmed' && (
                <button onClick={() => { s.checkIn(detail.id); setDetailId(null); }} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700">Check In</button>
              )}
              {detail.status === 'checked_in' && (
                <button onClick={() => { s.checkOut(detail.id); setDetailId(null); }} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700">Check Out</button>
              )}
              <button onClick={() => setDetailId(null)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Close</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Booking" wide>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Guest</label>
              <select className="input" value={form.guestId} onChange={(e) => setForm({ ...form, guestId: e.target.value })}>
                {s.guests.map((g) => <option key={g.id} value={g.id}>{g.name}{g.vip ? ' (VIP)' : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Room</label>
              <select className="input" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
                {s.rooms.filter((r) => ['available', 'reserved'].includes(r.status)).map((r) => (
                  <option key={r.id} value={r.id}>Room {r.number} — {s.categories.find((c) => c.id === r.categoryId)?.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Check-in Date</label>
              <input className="input" type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} />
            </div>
            <div>
              <label className="label">Check-out Date</label>
              <input className="input" type="date" value={form.checkOut} min={form.checkIn} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />
            </div>
            <div>
              <label className="label">Adults</label>
              <input className="input" type="number" min={1} value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Children</label>
              <input className="input" type="number" min={0} value={form.children} onChange={(e) => setForm({ ...form, children: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Booking Source</label>
              <select className="input" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                {['Direct', 'Walk-in', 'Booking.com', 'Airbnb', 'Phone', 'Expedia'].map((src) => <option key={src}>{src}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Estimated Total</label>
              <div className="rounded-lg bg-primary-50 px-3 py-2 text-sm font-bold text-primary-800">{formatMoney(estimatedTotal)}</div>
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Special requests, arrival time..." />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} disabled={!form.checkOut} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:opacity-40">Create Booking</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
