import { useMemo, useState } from 'react';
import { CheckCheck, Download, Plus, Receipt, Search, Trash2, XCircle } from 'lucide-react';
import Modal from '@/components/Modal';
import { EmptyState, SectionCard, StatCard, StatusBadge, downloadCsv, formatDate, formatMoney } from '@/components/ui';
import { useStore } from '@/store';
import type { ExpenseCategory } from '@/types';

const CATEGORIES: ExpenseCategory[] = ['Utilities', 'Maintenance', 'Supplies', 'Salaries', 'Marketing', 'Other'];

export default function Expenses() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ date: s.today, category: 'Supplies' as ExpenseCategory, description: '', amount: 0, paidBy: '' });

  const filtered = useMemo(() => s.expenses.filter((e) => {
    const q = search.toLowerCase();
    const matchSearch = e.description.toLowerCase().includes(q) || e.paidBy.toLowerCase().includes(q);
    const matchCategory = categoryFilter === 'all' || e.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchSearch && matchCategory && matchStatus;
  }), [s.expenses, search, categoryFilter, statusFilter]);

  const totals = useMemo(() => {
    const approved = s.expenses.filter((e) => e.status === 'approved');
    const thisMonth = approved.filter((e) => e.date.startsWith('2026-11'));
    const byCategory = CATEGORIES.map((c) => ({
      category: c,
      total: approved.filter((e) => e.category === c).reduce((sum, e) => sum + e.amount, 0),
    })).filter((c) => c.total > 0).sort((a, b) => b.total - a.total);
    return {
      total: approved.reduce((sum, e) => sum + e.amount, 0),
      month: thisMonth.reduce((sum, e) => sum + e.amount, 0),
      pending: s.expenses.filter((e) => e.status === 'pending').length,
      byCategory,
    };
  }, [s.expenses]);

  const save = () => {
    if (!form.description.trim() || form.amount <= 0) return;
    s.addExpense({ ...form, description: form.description.trim(), amount: Number(form.amount), paidBy: form.paidBy.trim() || 'Hotel Account', status: 'pending' });
    setModalOpen(false);
  };

  const exportCsv = () => {
    downloadCsv('expenses.csv', ['Date', 'Category', 'Description', 'Amount', 'Paid By', 'Status'],
      filtered.map((e) => [e.date, e.category, e.description, e.amount, e.paidBy, e.status]));
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Total Approved Expenses" value={formatMoney(totals.total)} icon={<Receipt size={20} />} accent="bg-rose-50 text-rose-600" />
        <StatCard label="This Month (Nov)" value={formatMoney(totals.month)} icon={<Receipt size={20} />} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Awaiting Approval" value={String(totals.pending)} icon={<Receipt size={20} />} accent="bg-sky-50 text-sky-600" sub="pending requests" />
      </div>

      {totals.byCategory.length > 0 && (
        <SectionCard title="Approved Spend by Category">
          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
            {totals.byCategory.map((c) => {
              const pct = totals.total > 0 ? Math.round((c.total / totals.total) * 100) : 0;
              return (
                <div key={c.category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">{c.category}</span>
                    <span className="text-slate-400">{formatMoney(c.total)} · {pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-primary-600 transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search description or payer..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-40" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input sm:w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            {['approved', 'pending', 'rejected'].map((st) => <option key={st} value={st}>{st[0].toUpperCase() + st.slice(1)}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary-300 hover:text-primary-700">
            <Download size={15} /> Export
          </button>
          <button onClick={() => setModalOpen(true)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
            <Plus size={16} /> Record Expense
          </button>
        </div>
      </div>

      <SectionCard>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className="th">Date</th>
                <th className="th">Category</th>
                <th className="th">Description</th>
                <th className="th">Amount</th>
                <th className="th">Paid By</th>
                <th className="th">Status</th>
                <th className="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((e) => (
                <tr key={e.id} className="transition hover:bg-slate-50/70">
                  <td className="td">{formatDate(e.date)}</td>
                  <td className="td"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{e.category}</span></td>
                  <td className="td font-semibold text-slate-800">{e.description}</td>
                  <td className="td font-bold">{formatMoney(e.amount)}</td>
                  <td className="td">{e.paidBy}</td>
                  <td className="td"><StatusBadge status={e.status} /></td>
                  <td className="td text-right">
                    {e.status === 'pending' ? (
                      <span className="inline-flex gap-1">
                        <button onClick={() => s.updateExpenseStatus(e.id, 'approved')} className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 transition hover:bg-emerald-100" aria-label="Approve"><CheckCheck size={15} /></button>
                        <button onClick={() => s.updateExpenseStatus(e.id, 'rejected')} className="rounded-lg bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100" aria-label="Reject"><XCircle size={15} /></button>
                      </span>
                    ) : (
                      <button onClick={() => window.confirm('Delete this expense record?') && s.deleteExpense(e.id)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={15} /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState icon={<Receipt size={20} />} title="No expenses found" />}
        </div>
      </SectionCard>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Expense">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What was purchased?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Amount ($)</label>
              <input className="input" type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Paid By</label>
              <input className="input" value={form.paidBy} onChange={(e) => setForm({ ...form, paidBy: e.target.value })} placeholder="Staff name or account" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800">Submit for Approval</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
