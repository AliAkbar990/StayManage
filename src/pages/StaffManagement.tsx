import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, UserCog, Users } from 'lucide-react';
import Modal from '@/components/Modal';
import { Avatar, EmptyState, SectionCard, StatCard, StatusBadge } from '@/components/ui';
import { useStore } from '@/store';
import type { Staff, StaffRole } from '@/types';

const ROLES: StaffRole[] = ['Manager', 'Receptionist', 'Housekeeper', 'Maintenance', 'Accountant'];
const SHIFTS: Staff['shift'][] = ['Morning', 'Evening', 'Night', 'Flexible'];

export default function StaffManagement() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', role: 'Receptionist' as StaffRole, email: '', phone: '', shift: 'Morning' as Staff['shift'], status: 'active' as Staff['status'] });

  const filtered = useMemo(() => s.staff.filter((m) => {
    const q = search.toLowerCase();
    const matchSearch = m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.phone.includes(q);
    const matchRole = roleFilter === 'all' || m.role === roleFilter;
    return matchSearch && matchRole;
  }), [s.staff, search, roleFilter]);

  const counts = useMemo(() => ({
    total: s.staff.length,
    active: s.staff.filter((m) => m.status === 'active').length,
    onLeave: s.staff.filter((m) => m.status === 'on_leave').length,
    housekeeping: s.staff.filter((m) => m.role === 'Housekeeper').length,
  }), [s.staff]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', role: 'Receptionist', email: '', phone: '', shift: 'Morning', status: 'active' });
    setModalOpen(true);
  };

  const openEdit = (m: Staff) => {
    setEditingId(m.id);
    setForm({ name: m.name, role: m.role, email: m.email, phone: m.phone, shift: m.shift, status: m.status });
    setModalOpen(true);
  };

  const save = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    const payload = { ...form, name: form.name.trim(), email: form.email.trim() };
    if (editingId) s.updateStaff(editingId, payload);
    else s.addStaff({ ...payload, joined: '2026-11-28' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total Staff" value={String(counts.total)} icon={<Users size={20} />} />
        <StatCard label="Active" value={String(counts.active)} icon={<UserCog size={20} />} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="On Leave" value={String(counts.onLeave)} icon={<UserCog size={20} />} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Housekeeping" value={String(counts.housekeeping)} icon={<Users size={20} />} accent="bg-sky-50 text-sky-600" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search staff..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-44" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <button onClick={openAdd} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800">
          <Plus size={16} /> Add Staff
        </button>
      </div>

      {filtered.length === 0 ? (
        <SectionCard><EmptyState icon={<Users size={20} />} title="No staff found" /></SectionCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => (
            <div key={m.id} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-card transition hover:shadow-pop">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} className="h-11 w-11 text-sm" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">{m.name}</p>
                    <p className="text-[11px] font-semibold text-primary-700">{m.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <button onClick={() => openEdit(m)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-primary-700" aria-label={`Edit ${m.name}`}><Pencil size={14} /></button>
                  <button onClick={() => window.confirm(`Remove ${m.name} from staff?`) && s.deleteStaff(m.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Remove ${m.name}`}><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="mt-4 space-y-1 text-xs text-slate-500">
                <p className="truncate">{m.email}</p>
                <p>{m.phone}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{m.shift} Shift</span>
                <StatusBadge status={m.status} />
              </div>
              <p className="mt-2 text-[11px] text-slate-400">Joined {m.joined}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Staff Member' : 'Add Staff Member'} wide>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Jane Doe" />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@staymanage.io" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 000 0000" />
            </div>
            <div>
              <label className="label">Shift</label>
              <select className="input" value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value as Staff['shift'] })}>
                {SHIFTS.map((sh) => <option key={sh} value={sh}>{sh}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Staff['status'] })}>
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100">Cancel</button>
            <button onClick={save} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-800">{editingId ? 'Save Changes' : 'Add Staff'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
