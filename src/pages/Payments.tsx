import { useMemo, useState } from 'react';
import { Banknote, CheckCheck, CircleDollarSign, Download, Plus, Search, Wallet } from 'lucide-react';
import Modal from '@/components/Modal';
import { EmptyState, SectionCard, StatCard, StatusBadge, downloadCsv, formatDate, formatMoney } from '@/components/ui';
import { guestName, roomNumber, useStore } from '@/store';

export default function Payments() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ bookingId: '', amount: 0, method: 'Cash', status: 'paid', date: s.today });

  const methods = ['Cash', 'Credit Card', 'Bank Transfer', 'Mobile Money'] as const;

  const filtered = useMemo(() => s.payments.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = p.guestName.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q) || roomNumber(s.rooms, s.bookings.find((b) => b.id === p.bookingId)?.roomId ?? '').includes(q);
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchMethod = methodFilter === 'all' || p.method === methodFilter;
    return matchSearch && matchStatus && matchMethod;
  }), [s.payments, s.bookings, s.rooms, search, statusFilter, methodFilter]);

  const totals = useMemo(() => ({
    received: s.payments.filter((p) => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0),
    pending: s.payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0),
    partial: s.payments.filter((p) => p.status === 'partial').reduce((sum, p) => sum + p.amount, 0),
    todayCount: s.payments.filter((p) => p.date === s.today).length,
  }), [s.payments, s.today]);

  const openBalances = useMemo(() => s.bookings
    .filter((b) => ['confirmed', 'checked_in'].includes(b.status) && b.totalAmount - b.paidAmount > 0)
    .map((b) => ({ id: b.id, label: `${guestName(s.guests, b.guestId)} — Rm ${roomNumber(s.rooms, b.roomId)} (due ${formatMoney(b.totalAmount - b.paidAmount)})`, due: b.totalAmount - b.paidAmount })),
  [s.bookings, s.guests, s.rooms]);

  const openAdd = () => {
    const first = openBalances[0];
    setForm({ bookingId: first?.id ?? '', amount: first?.due ?? 0, method: 'Cash', status: 'paid', date: s.today });
    setModalOpen(true);
  };

  const save = () => {
    const booking = s.bookings.find((b) => b.id === form.bookingId);
    if (!booking || form.amount <= 0) return;
    s.addPayment({
      bookingId: form.bookingId, guestName: guestName(s.guests, booking.guestId),
      amount: Number(form.amount), method: form.method as never, status: form.status as never, date: form.date,
    });
    s.updateBooking(form.bookingId, { paidAmount: booking.paidAmount + Number(form.amount) });
    setModalOpen(false);
  };

  const exportCsv = () => {
    downloadCsv('payments.csv', ['Reference', 'Guest', 'Room', 'Amount', 'Method', 'Status', 'Date'],
      filtered.map((p) => [p.reference, p.guestName, roomNumber(s.rooms, s.bookings.find((b) => b.id === p.bookingId)?.roomId ?? ''), p.amount, p.method, p.status, p.date]));
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total Received" value={formatMoney(totals.received)} icon={<CircleDollarSign size={20} />} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Pending" value={formatMoney(totals.pending)} icon={<Wallet size={20} />} accent="bg-amber-50 text-amber-600" sub={`${totals.todayCount} transactions today`} />
        <StatCard label="Partial Payments" value={formatMoney(totals.partial)} icon={<Banknote size={20} />} accent="bg-sky-50 text-sky-600" />
        <StatCard label="Open Balances" value={String(openBalances.length)} icon={<Wallet size={20} />} accent="bg-rose-50 text-rose-600" sub="bookings with money due" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search guest or reference..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {['paid', 'pending', 'partial', 'refunded'].map((st) => <option key={st} value={st}>{st[0].toUpperCase() + st.slice(1)}</option>)}
          </select>
          <select className="input sm:w-40" value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
            <option value="all">All methods</option>
            {methods.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-300 hover:text-primary-700">
            <Download size={15} /> Export
          </button>
          <button onClick={openAdd} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
            <Plus size={16} /> Record Payment
          </button>
        </div>
      </div>

      <SectionCard>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className="th">Reference</th>
                <th className="th">Guest</th>
                <th className="th">Room</th>
                <th className="th">Amount</th>
                <th className="th">Method</th>
                <th className="th">Status</th>
                <th className="th">Date</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="transition hover:bg-slate-50/70">
                  <td className="td font-mono text-xs font-semibold text-primary-700">{p.reference}</td>
                  <td className="td font-semibold text-slate-800">{p.guestName}</td>
                  <td className="td">Room {roomNumber(s.rooms, s.bookings.find((b) => b.id === p.bookingId)?.roomId ?? '')}</td>
                  <td className="td font-bold">{formatMoney(p.amount)}</td>
                  <td className="td">{p.method}</td>
                  <td className="td"><StatusBadge status={p.status} /></td>
                  <td className="td">{formatDate(p.date)}</td>
                  <td className="td text-right">
                    {p.status !== 'paid' && (
                      <button
                        onClick={() => s.updatePaymentStatus(p.id, 'paid')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        <CheckCheck size={13} /> Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={<CircleDollarSign size={20} />} title="No payments found" hint="Adjust filters or record a new payment." />}
        </div>
      </SectionCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment">
        <div className="space-y-4">
          <div>
            <label className="label">Booking</label>
            <select
              className="input"
              value={form.bookingId}
              onChange={(e) => {
                const b = openBalances.find((x) => x.id === e.target.value);
                setForm({ ...form, bookingId: e.target.value, amount: b?.due ?? form.amount });
              }}
            >
              {openBalances.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              {openBalances.length === 0 && <option value="">No bookings with balance due</option>}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount ($)</label>
              <input className="input" type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Payment Method</label>
            <div className="flex flex-wrap gap-2">
              {methods.map((m) => (
                <button
                  key={m}
                  onClick={() => setForm({ ...form, method: m })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${form.method === m ? 'bg-primary-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} disabled={!form.bookingId || form.amount <= 0} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:opacity-40">Save Payment</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
