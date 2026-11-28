import { useMemo, useState } from 'react';
import { CheckCircle2, Download, FileText, Plus, Printer, Search, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { EmptyState, SectionCard, StatCard, StatusBadge, downloadCsv, formatDate, formatMoney } from '@/components/ui';
import { useStore } from '@/store';
import type { Invoice } from '@/types';

export default function Invoices() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detail, setDetail] = useState<Invoice | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ bookingId: '', issueDate: s.today, dueDate: '', status: 'pending' as Invoice['status'] });

  const filtered = useMemo(() => s.invoices.filter((i) => {
    const q = search.toLowerCase();
    const matchSearch = i.guestName.toLowerCase().includes(q) || i.number.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || i.status === statusFilter;
    return matchSearch && matchStatus;
  }), [s.invoices, search, statusFilter]);

  const totals = useMemo(() => ({
    outstanding: s.invoices.filter((i) => ['pending', 'overdue'].includes(i.status)).reduce((sum, i) => sum + i.amount, 0),
    paid: s.invoices.filter((i) => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0),
    overdue: s.invoices.filter((i) => i.status === 'overdue').length,
  }), [s.invoices]);

  const openAdd = () => {
    const unpaid = s.bookings.find((b) => ['confirmed', 'checked_in'].includes(b.status));
    setForm({ bookingId: unpaid?.id ?? '', issueDate: s.today, dueDate: unpaid?.checkOut ?? '', status: 'pending' });
    setModalOpen(true);
  };

  const save = () => {
    const booking = s.bookings.find((b) => b.id === form.bookingId);
    if (!booking) return;
    const guest = s.guests.find((g) => g.id === booking.guestId);
    s.addInvoice({
      number: `INV-2026-${String(42 + s.invoices.length).padStart(3, '0')}`,
      bookingId: booking.id, guestName: guest?.name ?? 'Guest',
      issueDate: form.issueDate, dueDate: form.dueDate || booking.checkOut,
      amount: booking.totalAmount, status: form.status,
      items: [{ description: `Room ${s.rooms.find((r) => r.id === booking.roomId)?.number} stay`, qty: 1, unitPrice: booking.totalAmount }],
    });
    setModalOpen(false);
  };

  const exportCsv = () => {
    downloadCsv('invoices.csv', ['Number', 'Guest', 'Issue Date', 'Due Date', 'Amount', 'Status'],
      filtered.map((i) => [i.number, i.guestName, i.issueDate, i.dueDate, i.amount, i.status]));
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Outstanding" value={formatMoney(totals.outstanding)} icon={<FileText size={20} />} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Collected" value={formatMoney(totals.paid)} icon={<CheckCircle2 size={20} />} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Overdue Invoices" value={String(totals.overdue)} icon={<FileText size={20} />} accent="bg-rose-50 text-rose-600" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search invoice or guest..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {['paid', 'pending', 'overdue', 'draft'].map((st) => <option key={st} value={st}>{st[0].toUpperCase() + st.slice(1)}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-300 hover:text-primary-700">
            <Download size={15} /> Export
          </button>
          <button onClick={openAdd} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
            <Plus size={16} /> New Invoice
          </button>
        </div>
      </div>

      <SectionCard>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className="th">Invoice</th>
                <th className="th">Guest</th>
                <th className="th">Issue Date</th>
                <th className="th">Due Date</th>
                <th className="th">Amount</th>
                <th className="th">Status</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="cursor-pointer transition hover:bg-slate-50/70" onClick={() => setDetail(inv)}>
                  <td className="td font-mono text-xs font-semibold text-primary-700">{inv.number}</td>
                  <td className="td font-semibold text-slate-800">{inv.guestName}</td>
                  <td className="td">{formatDate(inv.issueDate)}</td>
                  <td className="td">{formatDate(inv.dueDate)}</td>
                  <td className="td font-bold">{formatMoney(inv.amount)}</td>
                  <td className="td"><StatusBadge status={inv.status} /></td>
                  <td className="td text-right" onClick={(e) => e.stopPropagation()}>
                    <span className="inline-flex gap-1">
                      {inv.status !== 'paid' && (
                        <button onClick={() => s.updateInvoiceStatus(inv.id, 'paid')} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100">Mark Paid</button>
                      )}
                      <button onClick={() => window.confirm(`Delete invoice ${inv.number}?`) && s.deleteInvoice(inv.id)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${inv.number}`}><Trash2 size={15} /></button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={<FileText size={20} />} title="No invoices found" />}
        </div>
      </SectionCard>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `Invoice ${detail.number}` : ''} wide>
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-bold text-slate-800">StayManage Hotel</p>
                <p className="text-xs text-slate-400">12 Harbor View Avenue, Seaside District</p>
              </div>
              <div className="text-right">
                <StatusBadge status={detail.status} />
                <p className="mt-1 text-[11px] text-slate-400">Issued {formatDate(detail.issueDate)}</p>
                <p className="text-[11px] text-slate-400">Due {formatDate(detail.dueDate)}</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Billed to</p>
              <p className="mt-0.5 font-bold text-slate-800">{detail.guestName}</p>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="th">Description</th>
                  <th className="th text-right">Qty</th>
                  <th className="th text-right">Unit Price</th>
                  <th className="th text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {detail.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="td">{item.description}</td>
                    <td className="td text-right">{item.qty}</td>
                    <td className="td text-right">{formatMoney(item.unitPrice)}</td>
                    <td className="td text-right font-semibold">{formatMoney(item.qty * item.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between rounded-xl bg-primary-50 px-4 py-3">
              <span className="text-sm font-semibold text-primary-800">Total</span>
              <span className="text-lg font-bold text-primary-800">{formatMoney(detail.amount)}</span>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"><Printer size={14} /> Print</button>
              {detail.status !== 'paid' && (
                <button onClick={() => { s.updateInvoiceStatus(detail.id, 'paid'); setDetail(null); }} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700">Mark as Paid</button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Invoice">
        <div className="space-y-4">
          <div>
            <label className="label">Booking</label>
            <select className="input" value={form.bookingId} onChange={(e) => {
              const b = s.bookings.find((x) => x.id === e.target.value);
              setForm({ ...form, bookingId: e.target.value, dueDate: b?.checkOut ?? form.dueDate });
            }}>
              {s.bookings.filter((b) => ['confirmed', 'checked_in', 'checked_out'].includes(b.status)).map((b) => (
                <option key={b.id} value={b.id}>
                  {s.guests.find((g) => g.id === b.guestId)?.name} — Rm {s.rooms.find((r) => r.id === b.roomId)?.number} ({formatMoney(b.totalAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Issue Date</label>
              <input className="input" type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Invoice['status'] })}>
              {['pending', 'paid', 'draft'].map((st) => <option key={st} value={st}>{st[0].toUpperCase() + st.slice(1)}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} disabled={!form.bookingId} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:opacity-40">Create Invoice</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
